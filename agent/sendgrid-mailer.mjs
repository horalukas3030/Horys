import { readFile } from "node:fs/promises";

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

    if (key && !process.env[key]) {
      process.env[key] = value;
    }
  }
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

async function readBody() {
  const [, , ...args] = process.argv;
  const htmlFileFlagAt = args.indexOf("--html-file");
  const fileFlagAt = args.indexOf("--file");

  if (htmlFileFlagAt !== -1) {
    const filePath = args[htmlFileFlagAt + 1];
    if (!filePath) throw new Error("Expected a file path after --html-file");
    return {
      html: await readFile(filePath, "utf8"),
      text: process.env.SENDGRID_FALLBACK_TEXT || "Daily briefing attached in HTML format.",
    };
  }

  if (fileFlagAt !== -1) {
    const filePath = args[fileFlagAt + 1];
    if (!filePath) throw new Error("Expected a file path after --file");
    return { text: await readFile(filePath, "utf8") };
  }

  const inlineText = args.join(" ").trim();
  if (inlineText) return { text: inlineText };

  return { text: "SendGrid connection test from the daily briefing agent." };
}

async function sendMail({ apiKey, from, to, subject, text, html }) {
  const content = [{ type: "text/plain", value: text }];
  if (html) {
    content.push({ type: "text/html", value: html });
  }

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
      content,
    }),
  });

  if (response.status !== 202) {
    const details = await response.text();
    throw new Error(`SendGrid rejected the email (${response.status}): ${details}`);
  }
}

await loadLocalEnv();

const apiKey = requireEnv("SENDGRID_API_KEY");
const from = requireEnv("SENDGRID_FROM_EMAIL");
const to = process.env.SENDGRID_TO_EMAIL || "hora.l@pg.com";
const subject = process.env.SENDGRID_SUBJECT || "Daily Weather and Portfolio Briefing";
const { text, html } = await readBody();

await sendMail({ apiKey, from, to, subject, text, html });
console.log(`Email accepted by SendGrid for ${to}`);
