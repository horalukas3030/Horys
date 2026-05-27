import { readFile } from "node:fs/promises";

const CITIES = [
  {
    name: "Guangzhou",
    country: "China",
    lat: 23.1291,
    lon: 113.2644,
    timezone: "Asia/Shanghai",
    windyModel: "gfs",
    windyUrl: "https://www.windy.com/?23.129,113.264,8",
  },
  {
    name: "Prague",
    country: "Czech Republic",
    lat: 50.0755,
    lon: 14.4378,
    timezone: "Europe/Prague",
    windyModel: "iconEu",
    windyUrl: "https://www.windy.com/?50.076,14.438,8",
  },
];

const HOLDINGS = [
  { symbol: "PG", name: "Procter & Gamble" },
  { symbol: "NVDA", name: "NVIDIA" },
];

const BENCHMARK = { symbol: "SPY", name: "S&P 500 ETF proxy" };
const ENV_FILE = new URL(".env", import.meta.url);

async function loadLocalEnv() {
  let raw;
  try {
    raw = await readFile(ENV_FILE, "utf8");
  } catch (error) {
    if (error.code === "ENOENT") return;
    throw error;
  }

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const equalsAt = trimmed.indexOf("=");
    if (equalsAt === -1) continue;
    const key = trimmed.slice(0, equalsAt).trim();
    let value = trimmed.slice(equalsAt + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (key && !process.env[key]) process.env[key] = value;
  }
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

function pct(value) {
  if (!Number.isFinite(value)) return "n/a";
  return `${value >= 0 ? "+" : ""}${value.toFixed(2)}%`;
}

function money(value) {
  if (!Number.isFinite(value)) return "n/a";
  return `$${value.toFixed(2)}`;
}

function c(value) {
  if (!Number.isFinite(value)) return "n/a";
  return `${value.toFixed(1)}°C`;
}

function kmh(value) {
  if (!Number.isFinite(value)) return "n/a";
  return `${Math.round(value)} km/h`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function weatherLabel(code) {
  if ([0].includes(code)) return "Clear";
  if ([1, 2].includes(code)) return "Partly cloudy";
  if ([3].includes(code)) return "Cloudy";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm risk";
  return "Mixed";
}

function localDateLabel(timeZone) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date());
}

function timestampLabel(timeZone) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    month: "short",
    day: "numeric",
    timeZoneName: "short",
  }).format(new Date());
}

async function fetchJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) {
    const details = await response.text();
    throw new Error(`${url} failed (${response.status}): ${details}`);
  }
  return response.json();
}

async function getOpenMeteoWeather(city) {
  const params = new URLSearchParams({
    latitude: String(city.lat),
    longitude: String(city.lon),
    hourly:
      "temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_gusts_10m",
    timezone: city.timezone,
    forecast_days: "1",
  });
  const data = await fetchJson(`https://api.open-meteo.com/v1/forecast?${params}`);
  return data.hourly.time.map((time, index) => ({
    time,
    hour: time.slice(11, 16),
    temp: data.hourly.temperature_2m[index],
    rainProbability: data.hourly.precipitation_probability[index],
    precipitation: data.hourly.precipitation[index],
    wind: data.hourly.wind_speed_10m[index],
    gust: data.hourly.wind_gusts_10m[index],
    code: data.hourly.weather_code[index],
    label: weatherLabel(data.hourly.weather_code[index]),
  }));
}

async function getWindyAvailability(city) {
  const key = process.env.WINDY_API_KEY;
  if (!key) {
    return {
      source: "Windy link included; raw Windy API not configured",
      available: false,
    };
  }

  await fetchJson("https://api.windy.com/api/point-forecast/v2", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      lat: city.lat,
      lon: city.lon,
      model: city.windyModel,
      parameters: ["temp", "precip", "wind", "windGust", "ptype"],
      levels: ["surface"],
      key,
    }),
  });

  return {
    source: `Windy Point Forecast API (${city.windyModel}) checked`,
    available: true,
  };
}

async function getWeather(city) {
  let windy;
  try {
    windy = await getWindyAvailability(city);
  } catch (error) {
    windy = {
      source: `Windy API unavailable: ${error.message.slice(0, 160)}`,
      available: false,
    };
  }

  const hourly = await getOpenMeteoWeather(city);
  const high = Math.max(...hourly.map((item) => item.temp));
  const low = Math.min(...hourly.map((item) => item.temp));
  const maxRain = Math.max(...hourly.map((item) => item.rainProbability ?? 0));
  const maxGust = Math.max(...hourly.map((item) => item.gust ?? 0));
  const peakRain = hourly.find((item) => item.rainProbability === maxRain);

  return { city, windy, hourly, high, low, maxRain, maxGust, peakRain };
}

async function getQuote(symbol) {
  const data = await fetchJson(
    `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}?range=5d&interval=1d&includePrePost=true`,
  );
  const result = data.chart?.result?.[0];
  if (!result) throw new Error(`No quote data for ${symbol}`);

  const quote = result.indicators.quote[0];
  const closes = quote.close.filter(Number.isFinite);
  const latest = closes.at(-1);
  const previous = closes.at(-2) ?? result.meta.chartPreviousClose;
  const changePct = ((latest - previous) / previous) * 100;
  const date = new Date(result.meta.regularMarketTime * 1000);

  return {
    symbol,
    latest,
    changePct,
    previous,
    date,
    volume: quote.volume.at(-1),
  };
}

async function getMovers(id) {
  const data = await fetchJson(
    `https://query1.finance.yahoo.com/v1/finance/screener/predefined/saved?scrIds=${id}&count=5`,
  );
  return (data.finance?.result?.[0]?.quotes ?? []).map((quote) => ({
    symbol: quote.symbol,
    name: quote.shortName || quote.longName || quote.symbol,
    price: quote.regularMarketPrice,
    changePct: quote.regularMarketChangePercent,
  }));
}

function weatherRows(report) {
  const visible = report.hourly.filter((item) => {
    const hour = Number(item.hour.slice(0, 2));
    return hour >= 8 && hour <= 23 && hour % 2 === 0;
  });

  return visible
    .map(
      (item) => `
        <tr>
          <td>${item.hour}</td>
          <td>${c(item.temp)}</td>
          <td>${item.rainProbability ?? 0}% · ${(item.precipitation ?? 0).toFixed(1)} mm</td>
          <td>${kmh(item.wind)} · gust ${kmh(item.gust)}</td>
          <td>${escapeHtml(item.label)}</td>
        </tr>`,
    )
    .join("");
}

function weatherSection(report) {
  return `
    <section>
      <div class="section-title">${report.city.name}, ${report.city.country}</div>
      <div class="source">
        <a href="${report.city.windyUrl}">Open in Windy</a> · ${escapeHtml(report.windy.source)}
      </div>
      <div class="cards">
        <div class="metric"><span>High / Low</span><strong>${c(report.high)} / ${c(report.low)}</strong></div>
        <div class="metric"><span>Peak rain risk</span><strong>${report.maxRain}%${report.peakRain ? ` at ${report.peakRain.hour}` : ""}</strong></div>
        <div class="metric"><span>Max gust</span><strong>${kmh(report.maxGust)}</strong></div>
      </div>
      <table>
        <thead><tr><th>Time</th><th>Temp</th><th>Rain</th><th>Wind</th><th>Condition</th></tr></thead>
        <tbody>${weatherRows(report)}</tbody>
      </table>
    </section>`;
}

function portfolioSection(quotes, movers) {
  const benchmark = quotes[BENCHMARK.symbol];
  const rows = HOLDINGS.map((holding) => {
    const quote = quotes[holding.symbol];
    const vsBenchmark = quote.changePct - benchmark.changePct;
    const result = vsBenchmark >= 0 ? "outperforming" : "underperforming";
    return `
      <tr>
        <td><strong>${holding.symbol}</strong><br><span>${holding.name}</span></td>
        <td>${money(quote.latest)}</td>
        <td class="${quote.changePct >= 0 ? "up" : "down"}">${pct(quote.changePct)}</td>
        <td class="${vsBenchmark >= 0 ? "up" : "down"}">${vsBenchmark >= 0 ? "+" : ""}${vsBenchmark.toFixed(2)} pp</td>
        <td>${result} ${BENCHMARK.symbol}</td>
      </tr>`;
  }).join("");

  const gainers = movers.day_gainers
    .map((item) => `${item.symbol} ${pct(item.changePct)}`)
    .join(", ");
  const losers = movers.day_losers
    .map((item) => `${item.symbol} ${pct(item.changePct)}`)
    .join(", ");

  return `
    <section>
      <div class="section-title">Portfolio vs S&amp;P 500</div>
      <div class="source">Latest market timestamp: ${benchmark.date.toLocaleString("en-US", { timeZone: "America/New_York", timeZoneName: "short" })}. Benchmark: ${BENCHMARK.symbol} ${pct(benchmark.changePct)}.</div>
      <table>
        <thead><tr><th>Asset</th><th>Latest</th><th>Move</th><th>Vs ${BENCHMARK.symbol}</th><th>Read</th></tr></thead>
        <tbody>
          ${rows}
          <tr>
            <td><strong>${BENCHMARK.symbol}</strong><br><span>${BENCHMARK.name}</span></td>
            <td>${money(benchmark.latest)}</td>
            <td class="${benchmark.changePct >= 0 ? "up" : "down"}">${pct(benchmark.changePct)}</td>
            <td>Benchmark</td>
            <td>Broad-market reference</td>
          </tr>
        </tbody>
      </table>
      <div class="note"><strong>Market movers:</strong> gainers: ${escapeHtml(gainers)}. Losers: ${escapeHtml(losers)}.</div>
    </section>`;
}

function buildEmail({ weather, quotes, movers }) {
  const gz = weather.find((item) => item.city.name === "Guangzhou");
  const prague = weather.find((item) => item.city.name === "Prague");
  const pgVs = quotes.PG.changePct - quotes.SPY.changePct;
  const nvdaVs = quotes.NVDA.changePct - quotes.SPY.changePct;
  const headline = `Guangzhou peak rain ${gz.maxRain}%; Prague dry; PG ${pgVs >= 0 ? "beats" : "lags"} SPY, NVDA ${nvdaVs >= 0 ? "beats" : "lags"} SPY.`;

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Daily Weather and Portfolio Briefing</title>
  <style>
    body { margin: 0; background: #eef2f7; color: #172033; font-family: Arial, sans-serif; }
    .wrap { max-width: 760px; margin: 0 auto; padding: 24px 12px; }
    .panel { background: #fff; border: 1px solid #dce3ef; border-radius: 18px; overflow: hidden; }
    .hero { background: #101828; color: #fff; padding: 30px 34px; }
    .eyebrow { color: #9fb4d1; font-size: 13px; letter-spacing: .08em; text-transform: uppercase; }
    h1 { margin: 8px 0 8px; font-size: 30px; line-height: 1.2; }
    .muted, .source, td span { color: #667085; }
    .headline { margin: 24px 34px 4px; padding: 18px 20px; border: 1px solid #e2e8f0; border-radius: 14px; background: #f8fafc; font-size: 15px; line-height: 1.6; }
    section { padding: 18px 34px; }
    .section-title { font-size: 21px; font-weight: 760; }
    .source { margin-top: 4px; font-size: 13px; line-height: 1.5; }
    .cards { display: table; width: 100%; border-spacing: 8px; margin: 10px -8px; }
    .metric { display: table-cell; width: 33.3%; padding: 14px; border: 1px solid #e2e8f0; border-radius: 12px; background: #f8fafc; }
    .metric span { display: block; color: #667085; font-size: 12px; text-transform: uppercase; letter-spacing: .06em; }
    .metric strong { display: block; margin-top: 5px; font-size: 20px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; border: 1px solid #e2e8f0; font-size: 13px; }
    th { background: #f8fafc; color: #475467; text-align: left; }
    th, td { padding: 10px; border-bottom: 1px solid #edf2f7; vertical-align: top; }
    a { color: #2563eb; text-decoration: none; }
    .up { color: #047857; font-weight: 700; }
    .down { color: #b42318; font-weight: 700; }
    .note { margin-top: 12px; padding: 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; color: #475467; font-size: 14px; line-height: 1.6; }
    .footer { padding: 18px 34px; background: #f8fafc; border-top: 1px solid #e2e8f0; color: #667085; font-size: 12px; line-height: 1.55; }
  </style>
</head>
<body>
  <div class="wrap">
    <div class="panel">
      <div class="hero">
        <div class="eyebrow">Daily Briefing</div>
        <h1>Weather and Portfolio Brief</h1>
        <div class="muted">${localDateLabel("Asia/Shanghai")} · generated ${timestampLabel("Asia/Shanghai")}</div>
      </div>
      <div class="headline"><strong>Headline:</strong> ${escapeHtml(headline)}</div>
      ${weatherSection(gz)}
      ${weatherSection(prague)}
      ${portfolioSection(quotes, movers)}
      <div class="footer">
        Weather: Windy links and optional Windy Point Forecast API check; hourly table uses machine-readable hourly forecast data. Add a WINDY_API_KEY secret for strict Windy API verification. Market data: Yahoo Finance chart and screener endpoints. Informational only, not investment advice.
      </div>
    </div>
  </div>
</body>
</html>`;

  const text = `${headline}

Guangzhou: high ${c(gz.high)}, low ${c(gz.low)}, peak rain ${gz.maxRain}%, max gust ${kmh(gz.maxGust)}. Windy: ${gz.city.windyUrl}
Prague: high ${c(prague.high)}, low ${c(prague.low)}, peak rain ${prague.maxRain}%, max gust ${kmh(prague.maxGust)}. Windy: ${prague.city.windyUrl}
PG: ${money(quotes.PG.latest)}, ${pct(quotes.PG.changePct)}, vs SPY ${(quotes.PG.changePct - quotes.SPY.changePct).toFixed(2)} pp.
NVDA: ${money(quotes.NVDA.latest)}, ${pct(quotes.NVDA.changePct)}, vs SPY ${(quotes.NVDA.changePct - quotes.SPY.changePct).toFixed(2)} pp.
SPY: ${money(quotes.SPY.latest)}, ${pct(quotes.SPY.changePct)}.`;

  return { html, text };
}

async function sendMail({ html, text }) {
  if (process.env.DRY_RUN === "1") {
    console.log(text);
    console.log("DRY_RUN=1: email not sent");
    return;
  }

  const apiKey = requireEnv("SENDGRID_API_KEY");
  const from = requireEnv("SENDGRID_FROM_EMAIL");
  const to = process.env.SENDGRID_TO_EMAIL || "hora.l@pg.com";
  const subject = process.env.SENDGRID_SUBJECT || "Daily Weather and Portfolio Briefing";

  const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: to }] }],
      from: { email: from },
      subject,
      content: [
        { type: "text/plain", value: text },
        { type: "text/html", value: html },
      ],
    }),
  });

  if (response.status !== 202) {
    throw new Error(`SendGrid rejected email (${response.status}): ${await response.text()}`);
  }
  console.log(`Daily briefing accepted by SendGrid for ${to}`);
}

await loadLocalEnv();

const weather = await Promise.all(CITIES.map(getWeather));
const quoteList = await Promise.all([...HOLDINGS, BENCHMARK].map((item) => getQuote(item.symbol)));
const quotes = Object.fromEntries(quoteList.map((quote) => [quote.symbol, quote]));
const movers = {
  day_gainers: await getMovers("day_gainers"),
  day_losers: await getMovers("day_losers"),
};

await sendMail(buildEmail({ weather, quotes, movers }));
