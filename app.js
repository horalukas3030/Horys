const STORAGE_KEY = "guangzhou-rental-offer-agent";

const vehicleRates = {
  economy: { label: "Economy sedan", daily: 230, insurance: 80, deposit: 5000 },
  compact: { label: "Compact sedan", daily: 290, insurance: 90, deposit: 6000 },
  suv: { label: "SUV", daily: 430, insurance: 120, deposit: 8000 },
  mpv: { label: "MPV / 6-7 seats", daily: 520, insurance: 140, deposit: 9000 },
  luxury: { label: "Premium / luxury", daily: 850, insurance: 180, deposit: 15000 }
};

const carCatalog = [
  { model: "Volkswagen Lavida or similar", classKey: "economy", seats: 5, bags: 2, factor: 1, depositFactor: 1, transmission: "automatic", note: "Good city sedan for 1-3 people with light luggage." },
  { model: "Toyota Corolla or similar", classKey: "economy", seats: 5, bags: 2, factor: 1.06, depositFactor: 1, transmission: "automatic", note: "Reliable economy option; ask for Apple/Android navigation support." },
  { model: "Buick Excelle GT or similar", classKey: "compact", seats: 5, bags: 3, factor: 1, depositFactor: 1, transmission: "automatic", note: "Better trunk space for airport pickup and city driving." },
  { model: "Volkswagen Sagitar or similar", classKey: "compact", seats: 5, bags: 3, factor: 1.08, depositFactor: 1.05, transmission: "automatic", note: "Comfortable sedan for Guangzhou and Foshan day trips." },
  { model: "Haval H6 or similar", classKey: "suv", seats: 5, bags: 4, factor: 1, depositFactor: 1, transmission: "automatic", note: "Useful if you want higher seating and more luggage space." },
  { model: "Toyota RAV4 or similar", classKey: "suv", seats: 5, bags: 4, factor: 1.18, depositFactor: 1.1, transmission: "automatic", note: "Good family SUV category; stock varies by branch." },
  { model: "Buick GL8 or similar", classKey: "mpv", seats: 7, bags: 4, factor: 1.14, depositFactor: 1.15, transmission: "automatic", note: "Best fit for 5-7 passengers or bulky luggage." },
  { model: "GAC Trumpchi M8 or similar", classKey: "mpv", seats: 7, bags: 4, factor: 1, depositFactor: 1.1, transmission: "automatic", note: "Common MPV style for comfortable regional driving." },
  { model: "Audi A6L or similar", classKey: "luxury", seats: 5, bags: 3, factor: 1, depositFactor: 1, transmission: "automatic", note: "Premium sedan; expect stricter deposit and card checks." },
  { model: "Mercedes-Benz E-Class or similar", classKey: "luxury", seats: 5, bags: 3, factor: 1.18, depositFactor: 1.15, transmission: "automatic", note: "Premium category for comfort, with higher deposit exposure." }
];

const providers = [
  {
    name: "eHi Car Services / 1hai",
    channel: "direct",
    link: "https://en.1hai.cn/",
    multiplier: 1,
    depositMultiplier: 1,
    fit: 98,
    plateScore: 2,
    permitFriendly: true,
    online: true,
    plate: "Usually branch fleet; ask for Yue A / Guangzhou local plate if entering the core during peak periods.",
    note: "Best first stop for foreign renters because it has an English site and explicit temporary-permit support.",
    contact: "Use English site or vipbooking1@1hai.com if the web flow cannot confirm your permit."
  },
  {
    name: "CAR Inc. / Shenzhou",
    channel: "direct",
    link: "https://www.zuche.com/",
    multiplier: 0.94,
    depositMultiplier: 1,
    fit: 88,
    plateScore: 2,
    permitFriendly: true,
    online: true,
    plate: "Large local fleet; confirm Guangzhou local plate and branch acceptance before payment.",
    note: "Often competitive pricing and broad branch coverage, but the booking flow is mainly Chinese.",
    contact: "Use website or app, with Chinese address and permit details ready."
  },
  {
    name: "Hertz Guangzhou",
    channel: "premium",
    link: "https://www.hertz.co.nz/p/car-rentals/china/guangzhou",
    multiplier: 1.24,
    depositMultiplier: 1.25,
    fit: 82,
    plateScore: 2,
    permitFriendly: true,
    online: true,
    plate: "Multiple Guangzhou locations listed; confirm plate and self-drive policy at the chosen branch.",
    note: "International brand with Guangzhou locations including Baiyun Airport, Tianhe, Kecun, and East Rail Station listings.",
    contact: "Open the Guangzhou page and request confirmation for self-drive with a Chinese temporary driving permit."
  },
  {
    name: "Avis Guangzhou Airport",
    channel: "premium",
    link: "https://www.avis.ca/en/locations/cn/guangzhou/can",
    multiplier: 1.35,
    depositMultiplier: 1.35,
    fit: 76,
    plateScore: 3,
    permitFriendly: true,
    online: true,
    plate: "Airport listing; self-drive requires direct email confirmation and relevant Chinese driving documents.",
    note: "Avis China page states international visitors default to chauffeur drive; self-drive rates require emailing order@avis.cn.",
    contact: "Email order@avis.cn and ask for self-drive rates for your temporary permit."
  },
  {
    name: "Trip.com / Ctrip car rental",
    channel: "aggregator",
    link: "https://www.trip.com/carhire/",
    multiplier: 1.03,
    depositMultiplier: 1.05,
    fit: 84,
    plateScore: 3,
    permitFriendly: true,
    online: true,
    plate: "Supplier-specific; confirm whether the shown car is local-plate or non-local-plate.",
    note: "Useful English marketplace path for comparing suppliers, but final rules depend on the underlying rental company.",
    contact: "Use Trip.com support chat if the supplier policy is unclear."
  },
  {
    name: "Qunar",
    channel: "aggregator",
    link: "https://www.qunar.com/",
    multiplier: 0.98,
    depositMultiplier: 1.05,
    fit: 70,
    plateScore: 3,
    permitFriendly: true,
    online: true,
    plate: "Supplier-specific; verify plate and permit acceptance in Chinese before booking.",
    note: "Good Chinese-market price comparison if you can operate Chinese-language booking screens.",
    contact: "Search 广州租车 in Qunar and screenshot terms before paying."
  },
  {
    name: "Fliggy / Feizhu",
    channel: "aggregator",
    link: "https://www.fliggy.com/",
    multiplier: 0.97,
    depositMultiplier: 1.05,
    fit: 68,
    plateScore: 3,
    permitFriendly: true,
    online: true,
    plate: "Supplier-specific; ask seller to write plate and permit acceptance in chat.",
    note: "Alibaba travel marketplace with strong local supply, best if you can use Chinese and Alipay.",
    contact: "Search 广州 自驾 租车 and keep seller chat proof."
  },
  {
    name: "Rentalcars.com Guangzhou",
    channel: "aggregator",
    link: "https://www.rentalcars.com/us/city/cn/guangzhou/",
    multiplier: 1.14,
    depositMultiplier: 1.2,
    fit: 72,
    plateScore: 4,
    permitFriendly: true,
    online: true,
    plate: "Depends on actual supplier; do not rely on marketplace page alone.",
    note: "Can surface international-brand inventory, but desk rules in China must be checked directly.",
    contact: "After quote, contact the named supplier before paying."
  },
  {
    name: "Rentcars Guangzhou Baiyun Airport",
    channel: "aggregator",
    link: "https://www.rentcars.com/en/airports/china/can-guangzhou-guangdong/",
    multiplier: 1.12,
    depositMultiplier: 1.2,
    fit: 70,
    plateScore: 4,
    permitFriendly: true,
    online: true,
    plate: "Airport supplier-specific; confirm local plate and Chinese temporary permit acceptance.",
    note: "Useful as a secondary market scan for CAN pickup.",
    contact: "Use only after checking supplier terms directly."
  },
  {
    name: "KAYAK Guangzhou Baiyun Airport",
    channel: "aggregator",
    link: "https://www.kayak.com/Guangzhou-Baiyun-Airport-Car-Rentals.CAN.cap.ksp",
    multiplier: 1.16,
    depositMultiplier: 1.2,
    fit: 66,
    plateScore: 4,
    permitFriendly: true,
    online: true,
    plate: "Comparison only; final supplier controls plate and rental rules.",
    note: "Good for a quick sanity check against marketplace prices, not enough for final legal confirmation.",
    contact: "Use the supplier name from the result to confirm terms before checkout."
  }
];

const fields = {
  pickupLocation: document.querySelector("#pickupLocation"),
  returnLocation: document.querySelector("#returnLocation"),
  pickupDate: document.querySelector("#pickupDate"),
  pickupTime: document.querySelector("#pickupTime"),
  returnDate: document.querySelector("#returnDate"),
  returnTime: document.querySelector("#returnTime"),
  vehicleClass: document.querySelector("#vehicleClass"),
  transmission: document.querySelector("#transmission"),
  permitClass: document.querySelector("#permitClass"),
  driverAge: document.querySelector("#driverAge"),
  passengers: document.querySelector("#passengers"),
  bags: document.querySelector("#bags"),
  routeNotes: document.querySelector("#routeNotes"),
  platePreference: document.querySelector("#platePreference"),
  insuranceLevel: document.querySelector("#insuranceLevel"),
  channelFilter: document.querySelector("#channelFilter"),
  sortBy: document.querySelector("#sortBy"),
  onlyTemporaryPermitFriendly: document.querySelector("#onlyTemporaryPermitFriendly"),
  onlyOnline: document.querySelector("#onlyOnline")
};

const offerCards = document.querySelector("#offerCards");
const carList = document.querySelector("#carList");
const selectedCarPanel = document.querySelector("#selectedCarPanel");
const providerRows = document.querySelector("#providerRows");
const saveStatus = document.querySelector("#saveStatus");
let selectedCarModel = "";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function rentalDays() {
  const start = new Date(`${fields.pickupDate.value}T${fields.pickupTime.value || "00:00"}:00`);
  const end = new Date(`${fields.returnDate.value}T${fields.returnTime.value || "00:00"}:00`);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) return 1;
  return Math.max(1, Math.ceil((end - start) / 86400000));
}

function currentRate() {
  return vehicleRates[fields.vehicleClass.value] || vehicleRates.economy;
}

function insuranceCost(days, rate = currentRate(), factor = 1) {
  if (fields.insuranceLevel.value === "standard") return 0;
  if (fields.insuranceLevel.value === "compare") return Math.round(rate.insurance * factor * days * 0.65);
  return Math.round(rate.insurance * factor * days);
}

function oneWayFee() {
  return fields.returnLocation.value === "Same as pickup" || fields.returnLocation.value === fields.pickupLocation.value ? 0 : 350;
}

function channelLabel(channel) {
  return {
    direct: "Direct company",
    aggregator: "Aggregator",
    premium: "Premium brand"
  }[channel];
}

function estimate(provider) {
  const days = rentalDays();
  const rate = currentRate();
  const daily = Math.round(rate.daily * provider.multiplier);
  const insurance = Math.round(insuranceCost(days, rate) * provider.multiplier);
  const total = daily * days + insurance + oneWayFee();
  const deposit = Math.round(rate.deposit * provider.depositMultiplier);
  return { days, daily, insurance, total, deposit };
}

function estimateCar(provider, car) {
  const days = rentalDays();
  const rate = vehicleRates[car.classKey];
  const daily = Math.round(rate.daily * car.factor * provider.multiplier);
  const insurance = Math.round(insuranceCost(days, rate, car.factor) * provider.multiplier);
  const total = daily * days + insurance + oneWayFee();
  const deposit = Math.round(rate.deposit * car.depositFactor * provider.depositMultiplier);
  return { days, daily, insurance, total, deposit };
}

function classRank(classKey) {
  return ["economy", "compact", "suv", "mpv", "luxury"].indexOf(classKey);
}

function matchingCars(providerList) {
  const passengers = Number(fields.passengers.value || 1);
  const bags = Number(fields.bags.value || 0);
  const selectedRank = classRank(fields.vehicleClass.value);
  const bestProvider = providerList[0] || providers[0];
  const directProvider = providerList.find((provider) => provider.channel === "direct") || bestProvider;
  const candidates = carCatalog
    .filter((car) => {
      const selectedClass = car.classKey === fields.vehicleClass.value;
      const neededUpgrade = car.seats >= passengers && car.bags >= bags && classRank(car.classKey) > selectedRank;
      return selectedClass || neededUpgrade;
    })
    .map((car) => ({
      ...car,
      price: estimateCar(bestProvider, car),
      provider: bestProvider.name,
      directPrice: estimateCar(directProvider, car),
      directProvider: directProvider.name,
      fits: car.seats >= passengers && car.bags >= bags
    }))
    .sort((a, b) => Number(b.fits) - Number(a.fits) || a.price.total - b.price.total);
  return candidates.slice(0, 6);
}

function filteredProviders() {
  return providers
    .filter((provider) => fields.channelFilter.value === "all" || provider.channel === fields.channelFilter.value)
    .filter((provider) => !fields.onlyTemporaryPermitFriendly.checked || provider.permitFriendly)
    .filter((provider) => !fields.onlyOnline.checked || provider.online);
}

function sortedProviders(list) {
  return [...list].sort((a, b) => {
    if (fields.sortBy.value === "total") return estimate(a).total - estimate(b).total;
    if (fields.sortBy.value === "deposit") return estimate(a).deposit - estimate(b).deposit;
    if (fields.sortBy.value === "plate") return a.plateScore - b.plateScore || b.fit - a.fit;
    if (fields.sortBy.value === "name") return a.name.localeCompare(b.name);
    return b.fit - a.fit || estimate(a).total - estimate(b).total;
  });
}

function quoteMessage(provider) {
  const price = estimate(provider);
  const rate = currentRate();
  const cars = matchingCars(sortedProviders(filteredProviders()))
    .filter((car) => car.fits)
    .slice(0, 3)
    .map((car) => car.model)
    .join(", ");
  return [
    `Hello ${provider.name}, I would like a self-drive rental quote in Guangzhou.`,
    `Pickup: ${fields.pickupLocation.value}, ${fields.pickupDate.value} ${fields.pickupTime.value}`,
    `Return: ${fields.returnLocation.value}, ${fields.returnDate.value} ${fields.returnTime.value}`,
    `Vehicle: ${rate.label}, ${fields.transmission.value}, ${fields.passengers.value} passengers, ${fields.bags.value} bags`,
    cars ? `Preferred examples: ${cars}` : "Preferred examples: please suggest a vehicle that fits the passengers and luggage.",
    `Driver: foreign visitor, age ${fields.driverAge.value}, valid China temporary driving licence class ${fields.permitClass.value}`,
    `Route: ${fields.routeNotes.value}`,
    `Plate request: ${fields.platePreference.options[fields.platePreference.selectedIndex].text}`,
    `Insurance request: ${fields.insuranceLevel.options[fields.insuranceLevel.selectedIndex].text}`,
    `Please confirm: live total price, deposit hold, deductible, local/non-local plate, toll ETC, mileage limit, cross-city permission, pickup documents, and whether my temporary Chinese driving licence is accepted at this branch.`,
    `My planning estimate from the agent is RMB ${price.total}, deposit around RMB ${price.deposit}; please replace with your official quote.`
  ].join("\n");
}

function allQuoteMessages(list) {
  return list.map((provider) => `${provider.name}\n${quoteMessage(provider)}`).join("\n\n---\n\n");
}

function quoteMessageForCar(provider, car) {
  const price = estimateCar(provider, car);
  return [
    `Hello ${provider.name}, I would like to book or quote this Guangzhou self-drive rental.`,
    `Chosen car: ${car.model} (${vehicleRates[car.classKey].label}), ${car.transmission}`,
    `Pickup: ${fields.pickupLocation.value}, ${fields.pickupDate.value} ${fields.pickupTime.value}`,
    `Return: ${fields.returnLocation.value}, ${fields.returnDate.value} ${fields.returnTime.value}`,
    `Passengers/bags: ${fields.passengers.value} passengers, ${fields.bags.value} bags`,
    `Driver: foreign visitor, age ${fields.driverAge.value}, valid China temporary driving licence class ${fields.permitClass.value}`,
    `Route: ${fields.routeNotes.value}`,
    `Plate request: ${fields.platePreference.options[fields.platePreference.selectedIndex].text}`,
    `Insurance request: ${fields.insuranceLevel.options[fields.insuranceLevel.selectedIndex].text}`,
    `Planning estimate: RMB ${price.total}; deposit around RMB ${price.deposit}. Please confirm live total, exact car or equivalent, plate, deductible, mileage, toll device, branch acceptance of my temporary licence, and payment/deposit method.`
  ].join("\n");
}

function bookingUrl(provider, car) {
  const query = encodeURIComponent([
    "Guangzhou",
    car.model,
    fields.pickupLocation.value,
    fields.pickupDate.value,
    fields.returnDate.value
  ].join(" "));
  if (provider.name.includes("Trip.com")) return `https://www.trip.com/carhire/?search=${query}`;
  if (provider.name.includes("KAYAK")) return provider.link;
  if (provider.name.includes("Rentalcars")) return provider.link;
  if (provider.name.includes("Rentcars")) return provider.link;
  return provider.link;
}

function renderNotice(list) {
  const best = list[0] ? estimate(list[0]) : null;
  const warnings = [];
  if (fields.permitClass.value === "C2" && fields.transmission.value === "manual") {
    warnings.push("C2 permits are automatic-only, so keep the final booking to automatic vehicles.");
  }
  if (Number(fields.passengers.value) > 5 && fields.vehicleClass.value !== "mpv") {
    warnings.push("More than five passengers normally means booking an MPV / 6-7 seat vehicle.");
  }
  const warningText = warnings.length ? ` ${warnings.join(" ")}` : "";
  document.querySelector("#agentNotice").innerHTML = best
    ? `<strong>Offer pack ready:</strong> ${list.length} channels compared for ${rentalDays()} day(s). Best planning estimate is RMB ${best.total}. Confirm live price, deposit and plate before paying.${warningText}`
    : `<strong>No channels match:</strong> loosen the filters to show more providers.${warningText}`;
}

function offerCard(provider, index) {
  const price = estimate(provider);
  return `
    <article class="offer-card">
      <div class="offer-rank">${String(index + 1).padStart(2, "0")}</div>
      <div>
        <p class="section-kicker">${channelLabel(provider.channel)}</p>
        <h3>${escapeHtml(provider.name)}</h3>
      </div>
      <div class="offer-price">RMB ${price.total}</div>
      <p>${escapeHtml(provider.note)}</p>
      <div class="offer-meta">
        <span>Deposit RMB ${price.deposit}</span>
        <span>Fit ${provider.fit}/100</span>
        <span>${escapeHtml(provider.contact)}</span>
      </div>
      <div class="offer-actions">
        <a class="table-action" href="${provider.link}" target="_blank" rel="noreferrer">Open</a>
        <button class="secondary-button copy-provider" type="button" data-provider="${escapeHtml(provider.name)}">Copy request</button>
      </div>
    </article>
  `;
}

function providerRow(provider) {
  const price = estimate(provider);
  return `
    <tr>
      <td>
        <strong>${escapeHtml(provider.name)}</strong>
        <span>${escapeHtml(provider.note)}</span>
      </td>
      <td><span class="type-badge">${channelLabel(provider.channel)}</span></td>
      <td>
        <strong>RMB ${price.total}</strong>
        <span>${price.days} day(s), RMB ${price.daily}/day, insurance estimate RMB ${price.insurance}</span>
      </td>
      <td>
        <strong>RMB ${price.deposit}</strong>
        <span>Hold can remain after return; ask exact release timing.</span>
      </td>
      <td>
        <strong>${provider.plateScore <= 2 ? "Good" : "Confirm"}</strong>
        <span>${escapeHtml(provider.plate)}</span>
      </td>
      <td>
        <a class="table-action" href="${provider.link}" target="_blank" rel="noreferrer">Check</a>
        <button class="mini-button copy-provider" type="button" data-provider="${escapeHtml(provider.name)}">Copy</button>
      </td>
    </tr>
  `;
}

function carCard(car) {
  const selected = selectedCarModel === car.model;
  return `
    <article class="car-card ${car.fits ? "" : "car-card-warning"} ${selected ? "car-card-selected" : ""}">
      <div class="car-title">
        <div>
          <p class="section-kicker">${escapeHtml(vehicleRates[car.classKey].label)}</p>
          <h3>${escapeHtml(car.model)}</h3>
        </div>
        <strong>RMB ${car.price.total}</strong>
      </div>
      <div class="car-specs">
        <span>${car.seats} seats</span>
        <span>${car.bags} bags</span>
        <span>${car.transmission}</span>
        <span>${car.fits ? "Fits selected parameters" : "Upgrade needed for this passenger/luggage count"}</span>
      </div>
      <p>${escapeHtml(car.note)}</p>
      <div class="car-price-grid">
        <span><strong>Best total</strong>RMB ${car.price.total} via ${escapeHtml(car.provider)}</span>
        <span><strong>Daily</strong>RMB ${car.price.daily}/day</span>
        <span><strong>Insurance</strong>RMB ${car.price.insurance}</span>
        <span><strong>Deposit</strong>RMB ${car.price.deposit}</span>
      </div>
      <p class="car-direct">Direct company estimate: RMB ${car.directPrice.total} via ${escapeHtml(car.directProvider)}.</p>
      <div class="car-actions">
        <button class="primary-button choose-car" type="button" data-car="${escapeHtml(car.model)}">${selected ? "Selected" : "Choose car"}</button>
        <a class="table-action" href="${bookingUrl(providers.find((provider) => provider.name === car.provider) || providers[0], car)}" target="_blank" rel="noreferrer">Open best booking</a>
      </div>
    </article>
  `;
}

function renderSelectedCar(cars, providerList) {
  const selectedCar = cars.find((car) => car.model === selectedCarModel) || cars.find((car) => car.fits) || cars[0];
  if (!selectedCar) {
    selectedCarPanel.innerHTML = "";
    return;
  }
  selectedCarModel = selectedCar.model;
  const recommendedProviders = providerList.slice(0, 5);
  const links = recommendedProviders.map((provider) => {
    const price = estimateCar(provider, selectedCar);
    return `
      <a class="booking-link" href="${bookingUrl(provider, selectedCar)}" target="_blank" rel="noreferrer">
        <span>${escapeHtml(provider.name)}</span>
        <strong>RMB ${price.total}</strong>
      </a>
    `;
  }).join("");
  selectedCarPanel.innerHTML = `
    <div class="panel-heading compact-heading">
      <div>
        <p class="section-kicker">Selected car</p>
        <h2>${escapeHtml(selectedCar.model)}</h2>
      </div>
      <button class="secondary-button copy-selected-car" type="button">Copy selected-car request</button>
    </div>
    <div class="selected-car-summary">
      <span>${selectedCar.seats} seats</span>
      <span>${selectedCar.bags} bags</span>
      <span>${vehicleRates[selectedCar.classKey].label}</span>
      <span>Deposit from RMB ${selectedCar.price.deposit}</span>
    </div>
    <div class="booking-links">${links}</div>
  `;
}

function render() {
  const list = sortedProviders(filteredProviders());
  const best = list[0] ? estimate(list[0]) : null;
  const cars = matchingCars(list);
  offerCards.innerHTML = list.slice(0, 3).map(offerCard).join("");
  if (selectedCarModel && !cars.some((car) => car.model === selectedCarModel)) selectedCarModel = "";
  carList.innerHTML = cars.map(carCard).join("");
  renderSelectedCar(cars, list);
  providerRows.innerHTML = list.map(providerRow).join("");
  document.querySelector("#rentalDaysMetric").textContent = `${rentalDays()} ${rentalDays() === 1 ? "day" : "days"}`;
  document.querySelector("#bestPriceMetric").textContent = best ? `RMB ${best.total}` : "No match";
  document.querySelector("#providerMetric").textContent = `${list.length} channels`;
  document.querySelector("#resultCount").textContent = `${list.length} ${list.length === 1 ? "channel" : "channels"}`;
  document.querySelector("#carCount").textContent = `${cars.length} ${cars.length === 1 ? "car" : "cars"}`;
  renderNotice(list);
}

function saveSearch() {
  const data = Object.fromEntries(Object.entries(fields).map(([key, input]) => [key, input.type === "checkbox" ? input.checked : input.value]));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  saveStatus.textContent = "Search saved in this browser.";
}

function loadSearch() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return;
  const data = JSON.parse(saved);
  Object.entries(data).forEach(([key, value]) => {
    if (!fields[key]) return;
    if (fields[key].type === "checkbox") fields[key].checked = Boolean(value);
    else fields[key].value = value;
  });
}

async function copyText(text, status) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    saveStatus.textContent = status;
    return;
  }
  window.prompt("Copy this text", text);
  saveStatus.textContent = `${status} Use the prompt text if clipboard was blocked.`;
}

document.querySelector("#copyAllBrief").addEventListener("click", () => {
  copyText(allQuoteMessages(sortedProviders(filteredProviders())), "All quote requests copied.");
});

document.querySelector("#saveSearch").addEventListener("click", saveSearch);

document.body.addEventListener("click", (event) => {
  const chooseButton = event.target.closest(".choose-car");
  if (chooseButton) {
    selectedCarModel = chooseButton.dataset.car;
    render();
    saveStatus.textContent = `${selectedCarModel} selected. Booking links are ready.`;
    return;
  }

  const selectedCopyButton = event.target.closest(".copy-selected-car");
  if (selectedCopyButton) {
    const list = sortedProviders(filteredProviders());
    const car = matchingCars(list).find((entry) => entry.model === selectedCarModel);
    if (car && list[0]) copyText(quoteMessageForCar(list[0], car), `${car.model} request copied.`);
    return;
  }

  const button = event.target.closest(".copy-provider");
  if (button) {
    const provider = providers.find((entry) => entry.name === button.dataset.provider);
    if (provider) copyText(quoteMessage(provider), `${provider.name} request copied.`);
  }
});

Object.values(fields).forEach((field) => {
  field.addEventListener("input", render);
  field.addEventListener("change", render);
});

loadSearch();
render();
