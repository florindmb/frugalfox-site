/* FrugalFox DK - privacy-first expense triage copilot
 * Runs locally in browser. No data leaves the browser in demo mode.
 * LLM integration point: see suggestCategoryWithLLM() and LLM_CONFIG.
 */

const CATEGORIES = [
  "Office/Equipment",
  "Software/Subscriptions",
  "Transport",
  "Phone/Internet",
  "Marketing",
  "Meals/Representation",
  "Insurance",
  "Rent/Facilities",
  "Groceries/Personal",
  "Health",
  "Tax/Fees",
  "Income",
  "Other/Review"
];

// SKAT-friendly category metadata (Danish names + descriptions). Used by UI/reporting.
const CATEGORY_META = {
  "Office/Equipment": { dk: "Kontor", description: "Kontorartikler, udstyr, print, mindre inventar.", skatHint: "Som regel fradragsberettiget erhvervsudgift." },
  "Software/Subscriptions": { dk: "Software", description: "Software, SaaS, cloud, domæner, digitale værktøjer.", skatHint: "Typisk fradragsberettiget erhvervsudgift." },
  "Transport": { dk: "Transport", description: "Transport, kørsel, offentlig transport, parkering, brændstof.", skatHint: "Kun erhvervsmæssig del; kræver dokumentation." },
  "Phone/Internet": { dk: "Telefon/internet", description: "Mobil, bredbånd, internet og telefonabonnementer.", skatHint: "Erhvervsmæssig andel kan være fradragsberettiget." },
  "Marketing": { dk: "Markedsføring", description: "Annoncer, marketing, hjemmeside/promovering.", skatHint: "Typisk fradragsberettiget erhvervsudgift." },
  "Meals/Representation": { dk: "Repræsentation", description: "Måltider, restauranter, café, forplejning/repræsentation.", skatHint: "Repræsentation er kun delvist/fradragsbegrænset efter SKAT-regler." },
  "Insurance": { dk: "Forsikring", description: "Erhvervs- og andre forsikringer.", skatHint: "Erhvervsforsikringer er typisk fradragsberettigede." },
  "Rent/Facilities": { dk: "Lokale/husleje", description: "Husleje, kontorhotel, lokaleomkostninger.", skatHint: "Erhvervsmæssige lokaleomkostninger kan være fradragsberettigede." },
  "Groceries/Personal": { dk: "Mad/privat", description: "Dagligvarer og private køb.", skatHint: "Normalt privat; gennemgå om erhvervsmæssigt." },
  "Health": { dk: "Sundhed", description: "Apotek, læge, tandlæge og sundhed.", skatHint: "Som regel privat; kun særtilfælde fradragsberettiget." },
  "Tax/Fees": { dk: "Skat/afgifter", description: "Skat, afgifter, gebyrer.", skatHint: "Afhænger af type; verificér med revisor/SKAT." },
  "Income": { dk: "Indkomst", description: "Indbetalinger, fakturaer, løn.", skatHint: "Indkomst, ikke fradrag." },
  "Other/Review": { dk: "Diverse", description: "Ukendt eller blandet; kræver manuel gennemgang.", skatHint: "Gennemgå før bogføring/SKAT." }
};

// Finalized SKAT-friendly expense categories (DK) used for freelancer bookkeeping overview.
const SKAT_CATEGORIES = [
  { id: "Office/Equipment", dk: "Kontor", description: CATEGORY_META["Office/Equipment"].description },
  { id: "Software/Subscriptions", dk: "Software", description: CATEGORY_META["Software/Subscriptions"].description },
  { id: "Transport", dk: "Transport", description: CATEGORY_META["Transport"].description },
  { id: "Phone/Internet", dk: "Telefon/internet", description: CATEGORY_META["Phone/Internet"].description },
  { id: "Marketing", dk: "Markedsføring", description: CATEGORY_META["Marketing"].description },
  { id: "Meals/Representation", dk: "Repræsentation", description: CATEGORY_META["Meals/Representation"].description },
  { id: "Insurance", dk: "Forsikring", description: CATEGORY_META["Insurance"].description },
  { id: "Other/Review", dk: "Diverse", description: CATEGORY_META["Other/Review"].description }
];

// Rule engine: at least 40 real DK merchants/patterns mapped to categories.
const RULES = [
  // Software / subscriptions
  { pattern: /spotify/i, category: "Software/Subscriptions", note: "Subscription (Spotify)" },
  { pattern: /adobe/i, category: "Software/Subscriptions", note: "Software subscription (Adobe)" },
  { pattern: /google workspace|google cloud|gsuite/i, category: "Software/Subscriptions", note: "Software subscription (Google)" },
  { pattern: /microsoft|msft|office 365|m365/i, category: "Software/Subscriptions", note: "Software subscription (Microsoft)" },
  { pattern: /github/i, category: "Software/Subscriptions", note: "Software subscription (GitHub)" },
  { pattern: /aws|amazon web services/i, category: "Software/Subscriptions", note: "Cloud/software (AWS)" },
  { pattern: /notion/i, category: "Software/Subscriptions", note: "Software subscription (Notion)" },
  { pattern: /dropbox/i, category: "Software/Subscriptions", note: "Software subscription (Dropbox)" },
  { pattern: /zoom/i, category: "Software/Subscriptions", note: "Software subscription (Zoom)" },
  { pattern: /openai|chatgpt/i, category: "Software/Subscriptions", note: "Software subscription (OpenAI)" },
  { pattern: /slack/i, category: "Software/Subscriptions", note: "Software subscription (Slack)" },
  { pattern: /figma/i, category: "Software/Subscriptions", note: "Software subscription (Figma)" },
  { pattern: /canva/i, category: "Software/Subscriptions", note: "Software subscription (Canva)" },
  { pattern: /mailchimp/i, category: "Software/Subscriptions", note: "Software subscription (Mailchimp)" },
  { pattern: /e-conomic|economic/i, category: "Software/Subscriptions", note: "Accounting software (e-conomic)" },

  // Transport
  { pattern: /\bdsb\b|dsb\.dk/i, category: "Transport", note: "Transport (DSB)" },
  { pattern: /arriva/i, category: "Transport", note: "Transport (Arriva)" },
  { pattern: /rejsekort/i, category: "Transport", note: "Transport (Rejsekort)" },
  { pattern: /uber/i, category: "Transport", note: "Transport (Uber)" },
  { pattern: /bolt/i, category: "Transport", note: "Transport (Bolt)" },
  { pattern: /taxa\b|dantaxi|4x35/i, category: "Transport", note: "Transport (Taxi)" },
  { pattern: /gomore/i, category: "Transport", note: "Transport (GoMore)" },
  { pattern: /donkey republic/i, category: "Transport", note: "Transport (Donkey Republic)" },
  { pattern: /\bq8\b/i, category: "Transport", note: "Fuel/transport (Q8)" },
  { pattern: /shell/i, category: "Transport", note: "Fuel/transport (Shell)" },
  { pattern: /circle k/i, category: "Transport", note: "Fuel/transport (Circle K)" },
  { pattern: /ok benz|ok tank/i, category: "Transport", note: "Fuel/transport (OK)" },
  { pattern: /parkering|easypark|apcoa/i, category: "Transport", note: "Parking/transport" },

  // Phone / internet
  { pattern: /tdc/i, category: "Phone/Internet", note: "Phone/internet (TDC)" },
  { pattern: /telenor/i, category: "Phone/Internet", note: "Phone/internet (Telenor)" },
  { pattern: /telia/i, category: "Phone/Internet", note: "Phone/internet (Telia)" },
  { pattern: /\b3 dk\b|\bhi3g\b|\b3 mobil\b/i, category: "Phone/Internet", note: "Phone/internet (3/Hi3G)" },
  { pattern: /mimer/i, category: "Phone/Internet", note: "Internet (Mimer)" },
  { pattern: /boxer/i, category: "Phone/Internet", note: "Internet/TV (Boxer)" },
  { pattern: /yousee/i, category: "Phone/Internet", note: "Internet/TV (YouSee)" },
  { pattern: /hiper/i, category: "Phone/Internet", note: "Internet (Hiper)" },
  { pattern: /cbb mobil/i, category: "Phone/Internet", note: "Phone (CBB Mobil)" },

  // Groceries / personal (mad)
  { pattern: /netto/i, category: "Groceries/Personal", note: "Grocery/personal (Netto) - review if business" },
  { pattern: /rema 1000|\brema\b/i, category: "Groceries/Personal", note: "Grocery/personal (Rema 1000) - review if business" },
  { pattern: /foetex|føtex/i, category: "Groceries/Personal", note: "Grocery/personal (Føtex) - review if business" },
  { pattern: /meny/i, category: "Groceries/Personal", note: "Grocery/personal (Meny) - review if business" },
  { pattern: /bilka/i, category: "Groceries/Personal", note: "Grocery/personal (Bilka) - review if business" },
  { pattern: /fakta/i, category: "Groceries/Personal", note: "Grocery/personal (Fakta) - review if business" },
  { pattern: /\birma\b/i, category: "Groceries/Personal", note: "Grocery/personal (Irma) - review if business" },
  { pattern: /superbrugsen|brugsen/i, category: "Groceries/Personal", note: "Grocery/personal (SuperBrugsen) - review if business" },
  { pattern: /kvickly/i, category: "Groceries/Personal", note: "Grocery/personal (Kvickly) - review if business" },
  { pattern: /lidl/i, category: "Groceries/Personal", note: "Grocery/personal (Lidl) - review if business" },
  { pattern: /aldi/i, category: "Groceries/Personal", note: "Grocery/personal (Aldi) - review if business" },
  { pattern: /7-?eleven/i, category: "Groceries/Personal", note: "Convenience/personal (7-Eleven) - review if business" },

  // Meals / representation
  { pattern: /wolt/i, category: "Meals/Representation", note: "Food delivery (Wolt) - check representation rules" },
  { pattern: /just eat|just-eat/i, category: "Meals/Representation", note: "Food delivery (Just Eat) - check representation rules" },
  { pattern: /mcdonald|burger king|sunset boulevard|max burger/i, category: "Meals/Representation", note: "Meals - check SKAT representation rules" },
  { pattern: /joe ?& ?the juice|starbucks|espresso house/i, category: "Meals/Representation", note: "Cafe/meal - check SKAT representation rules" },
  { pattern: /cafe|restaurant|pizza|burger|kantine/i, category: "Meals/Representation", note: "Meals - check SKAT representation rules" },

  // Office / equipment
  { pattern: /stykket/i, category: "Office/Equipment", note: "Office supplies (Stykket)" },
  { pattern: /printix|vistaprint/i, category: "Office/Equipment", note: "Print/office (Printix/Vistaprint)" },
  { pattern: /office depot|staples/i, category: "Office/Equipment", note: "Office supplies" },
  { pattern: /ikea/i, category: "Office/Equipment", note: "Office/furniture (IKEA)" },
  { pattern: /elgiganten|power\.dk|proshop/i, category: "Office/Equipment", note: "Electronics/office equipment" },

  // Insurance
  { pattern: /tryg/i, category: "Insurance", note: "Insurance (Tryg)" },
  { pattern: /alka/i, category: "Insurance", note: "Insurance (Alka)" },
  { pattern: /topdanmark/i, category: "Insurance", note: "Insurance (Topdanmark)" },
  { pattern: /if forsikring/i, category: "Insurance", note: "Insurance (If)" },
  { pattern: /gf forsikring|codan/i, category: "Insurance", note: "Insurance" },
  { pattern: /forsikring|insurance/i, category: "Insurance", note: "Insurance" },

  // Marketing
  { pattern: /facebook ads|meta ads/i, category: "Marketing", note: "Marketing (Meta/Facebook Ads)" },
  { pattern: /google ads|adwords/i, category: "Marketing", note: "Marketing (Google Ads)" },
  { pattern: /linkedin ads/i, category: "Marketing", note: "Marketing (LinkedIn Ads)" },
  { pattern: /marketing|reklame|annoncer/i, category: "Marketing", note: "Marketing" },

  // Rent / facilities
  { pattern: /husleje|\brent\b|kontorhotel|wework/i, category: "Rent/Facilities", note: "Rent/facilities" },

  // Health
  { pattern: /apote|laege|læge|tandlæge|tandlaege|fysioterap/i, category: "Health", note: "Health - usually personal" },

  // Tax / fees
  { pattern: /\bskat\b|afgift|told|gebyr/i, category: "Tax/Fees", note: "Tax/fees - verify with accountant" },

  // Income
  { pattern: /kundeindbetaling|faktura|salary|løn|indbetaling|overførsel ind/i, category: "Income", note: "Income" }
];

// LLM integration point (optional, disabled by default).
// To enable: set enabled=true and provide an OpenAI-compatible endpoint + key.
// Example endpoint: https://api.openai.com/v1/chat/completions
// The app works fully without this (rule engine fallback is always used).
const LLM_CONFIG = {
  enabled: false, // DEFAULT OFF - no network calls, no cost
  endpoint: "",   // OpenAI-compatible endpoint, e.g. "https://api.openai.com/v1/chat/completions"
  apiKey: "",     // NEVER commit real keys. For local use only.
  model: "gpt-4o-mini",
  timeoutMs: 15000,
  // Cost note (documentation only): depends on provider/model. Example: gpt-4o-mini is low-cost per request,
  // but this project defaults to OFF so cost is 0. Always review provider pricing before enabling.
  costNote: "Default OFF = 0 cost. If enabled, cost depends on provider/model (e.g. OpenAI gpt-4o-mini per-token pricing)."
};

function parseAmount(raw) {
  if (raw === null || raw === undefined) return 0;
  let s = String(raw).trim();
  if (!s) return 0;
  // normalize unicode spaces/minus and currency
  s = s.replace(/\u00A0/g, " ").replace(/[\u2212\u2012\u2013\u2014]/g, "-");
  s = s.replace(/DKK|kr\.?/gi, "").trim();
  // parentheses mean negative: (245,50)
  let negative = false;
  if (/^\(.*\)$/.test(s)) { negative = true; s = s.slice(1, -1).trim(); }
  // trailing minus: 245,50-
  if (s.endsWith("-")) { negative = true; s = s.slice(0, -1).trim(); }
  if (s.startsWith("+")) s = s.slice(1).trim();
  if (s.startsWith("-")) { negative = true; s = s.slice(1).trim(); }

  // keep digits, separators, dot, comma, space
  s = s.replace(/[^\d.,' ]/g, "").replace(/'/g, "").replace(/\s+/g, "");
  if (!s) return 0;

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");
  if (hasComma && hasDot) {
    // last separator is decimal separator
    if (s.lastIndexOf(",") > s.lastIndexOf(".")) {
      s = s.replace(/\./g, "").replace(",", "."); // DK: 1.234,56
    } else {
      s = s.replace(/,/g, ""); // US: 1,234.56
    }
  } else if (hasComma) {
    const parts = s.split(",");
    if (parts.length === 2 && parts[1].length <= 2) {
      s = s.replace(",", "."); // decimal comma
    } else {
      s = s.replace(/,/g, ""); // thousands commas
    }
  } else if (hasDot) {
    const parts = s.split(".");
    // If multiple dots, all are thousands separators (DK: 1.234.567)
    if (parts.length > 2) {
      s = s.replace(/\./g, "");
    } else if (parts.length === 2 && parts[1].length === 3 && /^[1-9]\d{0,2}$/.test(parts[0])) {
      // DK-style thousands separator with no decimal part (e.g. 1.234 => 1234, 12.345 => 12345).
      // Money amounts rarely use 3 decimal places; in DK this is overwhelmingly a thousands separator.
      s = s.replace(/\./g, "");
    }
  }

  const n = Number(s);
  if (!Number.isFinite(n)) return 0;
  const out = negative ? -Math.abs(n) : n;
  return Object.is(out, -0) ? 0 : out;
}

function parseDate(raw) {
  const s = String(raw || "").trim();
  if (!s) return null;
  // ISO YYYY-MM-DD or YYYY/MM/DD (optionally with time)
  let m = s.match(/^(\d{4})[\/\-](\d{2})[\/\-](\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  // DK DD-MM-YYYY or DD/MM/YYYY or DD.MM.YYYY
  m = s.match(/^(\d{2})[\/\-.](\d{2})[\/\-.](\d{4})/);
  if (m) return `${m[3]}-${m[2]}-${m[1]}`;
  // DD-MM-YY
  m = s.match(/^(\d{2})[\/\-.](\d{2})[\/\-.](\d{2})$/);
  if (m) return `20${m[3]}-${m[2]}-${m[1]}`;
  return s;
}

function detectDelimiter(text) {
  const first = (text.split(/\r\n|\r|\n/).find(l => l.trim()) || "");
  const candidates = [",", ";", "\t"];
  let best = ",", bestCount = -1;
  for (const c of candidates) {
    const count = first.split(c).length;
    if (count > bestCount) { bestCount = count; best = c; }
  }
  return best;
}

function detectBankFormat(headers, delimiter) {
  const h = (headers || []).map(x => String(x).toLowerCase().trim());
  const fold = (v) => String(v || "").toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u00f8/g,'o').replace(/\u00e6/g,'ae').replace(/\u00e5/g,'a').replace(/[^a-z0-9]/g,'');
  const hf = h.map(fold);
  const has = (...names) => names.some(n => h.includes(n) || hf.some(x => x.includes(fold(n))));
  const hasAny = (re) => h.some(x => re.test(x)) || hf.some(x => re.test(x));

  if (has("completed date") || has("started date") || (has("type") && has("product") && has("state") && has("fee"))) {
    return "revolut";
  }
  if (hasAny(/bogf(ø|o)ringsdato/) || (has("afsender") && has("modtager")) || (has("navn") && hasAny(/bel(ø|o)b/) && has("saldo"))) {
    return "nordea";
  }
  if (has("dato") && (has("beløb") || has("belob")) && (has("saldo") || has("status") || has("afstemplet") || delimiter === ";")) {
    // Danske Bank style Danish export
    if (has("afstemplet") || has("status") || hasAny(/bogf(ø|o)rt/) || (has("dato") && has("tekst") && (has("beløb") || has("belob")))) {
      return "danske_bank";
    }
  }
  if (has("date") && (has("amount") || has("amount (dkk)")) && (has("balance") || has("currency") || has("description") || has("text"))) {
    return "lunar";
  }
  if (has("dato") && (has("beløb") || has("belob"))) return "danske_bank";
  if (has("date") && has("amount")) return "generic_en";
  return "generic";
}

function parseCSVWithMeta(text) {
  const cleaned = String(text || "").replace(/^\uFEFF/, "").trim();
  const delim = detectDelimiter(cleaned);
  const lines = cleaned.split(/\r\n|\r|\n/).filter(l => l.trim());
  if (lines.length === 0) return { format: "empty", delimiter: delim, headers: [], rows: [] };
  const headers = splitCSVLine(lines[0], delim).map(h => h.trim().toLowerCase());
  const format = detectBankFormat(headers, delim);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitCSVLine(lines[i], delim);
    if (cols.every(c => !String(c).trim())) continue;
    const row = {};
    headers.forEach((h, idx) => { row[h] = (cols[idx] ?? "").trim(); });
    rows.push(row);
  }
  return { format, delimiter: delim, headers, rows: rows.map(r => normalizeRow(r, format)) };
}

function parseCSV(text) {
  return parseCSVWithMeta(text).rows;
}

function splitCSVLine(line, delim) {
  const out = [];
  let cur = "", inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === delim && !inQuotes) {
      out.push(cur); cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function normalizeRow(row, format) {
  // Accept common bank export column names
  const fold = (v) => String(v || "").toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\u00f8/g,'o').replace(/\u00e6/g,'ae').replace(/\u00e5/g,'a').replace(/[^a-z0-9]/g,'');
  const get = (...keys) => {
    for (const k of keys) {
      const found = Object.keys(row).find(h => h === k || h.includes(k));
      if (found && row[found] !== "") return row[found];
    }
    // fallback: diacritics-insensitive match
    for (const k of keys) {
      const fk = fold(k);
      if (!fk) continue;
      const found = Object.keys(row).find(h => fold(h) === fk || fold(h).includes(fk));
      if (found && row[found] !== "") return row[found];
    }
    return "";
  };
  const getExact = (...keys) => {
    for (const k of keys) {
      if (row[k] !== undefined && row[k] !== "") return row[k];
    }
    return "";
  };

  let dateRaw = "";
  if (format === "revolut") {
    dateRaw = getExact("completed date", "started date") || get("completed date", "started date", "date");
  } else if (format === "nordea") {
    dateRaw = get("bogføringsdato", "bogforingsdato", "bogføringsdag", "bogforingsdag", "dato", "date", "valørdato", "valordato");
  } else {
    dateRaw = get("date", "dato", "bogført", "booking", "posted", "completed date", "started date");
  }

  let text = "";
  if (format === "revolut") {
    text = get("description", "text", "navn", "name") || "(no description)";
  } else if (format === "nordea") {
    // Nordea often has Navn (merchant/counterparty) and Beskrivelse (type like "Kortkøb")
    const navn = get("navn", "name", "modtager", "afsender");
    const desc = get("tekst", "text", "beskrivelse", "description", "memo", "details");
    text = navn || desc || "(no description)";
    // Keep type as context if both exist and different
    if (navn && desc && navn.toLowerCase() !== desc.toLowerCase()) text = `${navn} (${desc})`;
  } else {
    text = get("text", "description", "tekst", "beskrivelse", "navn", "name", "memo", "details") || "(no description)";
  }

    let amountRaw = get("amount", "bel?b", "belob", "beloeb", "amount (dkk)", "value") || getExact("sum");
  if (!amountRaw && (row["debit"] !== undefined || row["credit"] !== undefined || row["debet"] !== undefined || row["kredit"] !== undefined)) {
    const debit = parseAmount(get("debit", "debet", "udg?ende", "udgaende"));
    const credit = parseAmount(get("credit", "kredit", "indg?ende", "indgaende"));
    amountRaw = String(credit - debit);
  }
  // last resort: only use saldo when no amount-like column exists at all
  if (!amountRaw) amountRaw = get("saldo");

  const amount = parseAmount(amountRaw);
  const currency = get("currency", "valuta") || "DKK";
  const date = parseDate(dateRaw);
  return { date, text, amount, currency, category: "", confidence: 0, note: "", flags: [], source: row, _format: format || "generic" };
}

function categorize(row) {
  const hay = `${row.text}`.toLowerCase();
  for (const rule of RULES) {
    if (rule.pattern.test(hay)) {
      return { category: rule.category, confidence: 0.92, note: rule.note, rule: rule.pattern.source };
    }
  }
  // Fallback heuristics
  if (row.amount > 0) return { category: "Income", confidence: 0.7, note: "Positive amount looks like income" };
  return { category: "Other/Review", confidence: 0.2, note: "No rule matched - review category manually" };
}

function analyze(transactions) {
  // First pass categorize
  const out = transactions.map((t, idx) => {
    const c = categorize(t);
    return { ...t, id: idx + 1, category: c.category, confidence: c.confidence, note: c.note, flags: [] };
  });

  // Duplicate detection: same date + amount + similar text (merchant key or exact normalized text)
  const seenExact = new Map();
  const seenSimilar = new Map();
  for (const t of out) {
    const exactKey = `${t.date}|${String(t.text).toLowerCase().trim()}|${t.amount}`;
    const similarKey = `${t.date}|${merchantKey(t.text)}|${t.amount}`;
    if (seenExact.has(exactKey)) {
      t.flags.push("possible-duplicate");
      seenExact.get(exactKey).flags.push("possible-duplicate");
    } else if (seenSimilar.has(similarKey) && merchantKey(t.text)) {
      t.flags.push("possible-duplicate");
      seenSimilar.get(similarKey).flags.push("possible-duplicate");
    } else {
      seenExact.set(exactKey, t);
      seenSimilar.set(similarKey, t);
    }
  }

  // Recurring detection (same merchant + amount, appearing in >=2 different months)
  const merchantMonths = new Map();
  for (const t of out) {
    const m = merchantKey(t.text);
    if (!m) continue;
    const key = `${m}|${t.amount}`;
    if (!merchantMonths.has(key)) merchantMonths.set(key, new Set());
    const month = String(t.date || "").slice(0, 7);
    if (month) merchantMonths.get(key).add(month);
  }
  for (const t of out) {
    const m = merchantKey(t.text);
    if (!m) continue;
    const key = `${m}|${t.amount}`;
    const months = merchantMonths.get(key);
    if (months && months.size >= 2 && t.amount < 0) t.flags.push("recurring/subscription");
  }

  // Amount / review flags
  for (const t of out) {
    if (t.amount < 0 && Math.abs(t.amount) >= 2000) t.flags.push("large-amount-check-receipt");
    if (t.category === "Other/Review") t.flags.push("needs-review");
    if (t.category === "Groceries/Personal" && t.amount < 0) t.flags.push("check-business-vs-personal");
    if (t.category === "Meals/Representation" && t.amount < 0) t.flags.push("check-representation-rule");
    // unique flags
    t.flags = [...new Set(t.flags)];
  }

  return out;
}

function merchantKey(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9æøå ]/gi, " ").replace(/\s+/g, " ").trim().split(" ").slice(0, 2).join(" ");
}

const USER_RULES_KEY = "frugalfox_user_rules";

function getDefaultStorage() {
  try {
    if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  } catch (e) { /* ignore */ }
  return null;
}

function loadUserRules(storage) {
  const store = storage || getDefaultStorage();
  if (!store) return {};
  try {
    const raw = store.getItem(USER_RULES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const clean = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (!k) continue;
      const cat = v && typeof v === "object" ? v.category : null;
      if (cat && CATEGORIES.includes(cat)) {
        clean[String(k)] = { category: cat, textSample: String((v && v.textSample) || k) };
      }
    }
    return clean;
  } catch (e) { return {}; }
}

function saveUserRules(rules, storage) {
  const store = storage || getDefaultStorage();
  if (!store) return false;
  try {
    const payload = (rules && typeof rules === "object" && !Array.isArray(rules)) ? rules : {};
    store.setItem(USER_RULES_KEY, JSON.stringify(payload));
    return true;
  } catch (e) { return false; }
}

function applyUserRules(transactions, userRules) {
  const rules = (userRules && typeof userRules === "object" && !Array.isArray(userRules)) ? userRules : {};
  return (transactions || []).map(t => {
    const key = merchantKey(t.text);
    const rule = key ? rules[key] : null;
    if (rule && rule.category && CATEGORIES.includes(rule.category)) {
      return {
        ...t,
        category: rule.category,
        confidence: 1,
        note: "User rule: " + (rule.textSample || key),
        flags: (t.flags || []).filter(f => f !== "needs-review")
      };
    }
    return t;
  });
}

function getReviewQueue(transactions) {
  return transactions.filter(t =>
    t.category === "Other/Review" ||
    (t.flags || []).includes("needs-review") ||
    (t.confidence !== undefined && t.confidence < 0.5)
  );
}

function summarize(transactions) {
  const expenses = transactions.filter(t => t.amount < 0);
  const income = transactions.filter(t => t.amount > 0);
  const totalExpenses = expenses.reduce((s, t) => s + Math.abs(t.amount), 0);
  const totalIncome = income.reduce((s, t) => s + t.amount, 0);
  const byCategory = {};
  for (const t of expenses) {
    byCategory[t.category] = (byCategory[t.category] || 0) + Math.abs(t.amount);
  }
  const reviewQueue = getReviewQueue(transactions);
  const reviewCount = reviewQueue.length;
  const recurring = transactions.filter(t => t.flags.includes("recurring/subscription"));
  const recurringTotal = [...new Map(recurring.map(t => [`${merchantKey(t.text)}|${t.amount}`, t])).values()]
    .reduce((s, t) => s + Math.abs(t.amount), 0);
  return { totalExpenses, totalIncome, net: totalIncome - totalExpenses, byCategory, reviewCount, reviewQueue, recurringTotal, count: transactions.length };
}

function askLocal(question, transactions) {
  const q = String(question).toLowerCase();
  const s = summarize(transactions);
  const fmt = n => new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK" }).format(n);

  if (/how much.*(spend|spent|expense|cost)/.test(q) || /hvor meget.*(brugte|brugt|udgift)/.test(q)) {
    // try to find category
    for (const cat of CATEGORIES) {
      const key = cat.toLowerCase().split("/")[0];
      if (q.includes(key)) {
        const total = transactions.filter(t => t.category === cat && t.amount < 0).reduce((a, t) => a + Math.abs(t.amount), 0);
        return `${cat}: ${fmt(total)} (based on current categorized rows).`;
      }
    }
    return `Total expenses: ${fmt(s.totalExpenses)}. Total income: ${fmt(s.totalIncome)}. Net: ${fmt(s.net)}.`;
  }
  if (/recurr|subscription|abonnement/.test(q)) {
    const items = transactions.filter(t => t.flags.includes("recurring/subscription") && t.amount < 0);
    const uniq = [...new Map(items.map(t => [`${merchantKey(t.text)}|${t.amount}`, t])).values()];
    if (!uniq.length) return "No recurring/subscription patterns detected.";
    return `Recurring/subscriptions detected (${uniq.length}): ` + uniq.map(t => `${t.text} (${fmt(Math.abs(t.amount))})`).join(", ") + `. Monthly estimate: ${fmt(s.recurringTotal)}.`;
  }
  if (/review|unknown|missing|flag/.test(q) || /gennemgå/.test(q)) {
    const items = transactions.filter(t => t.flags.length > 0);
    return `${items.length} transactions have flags. ${s.reviewCount} need review. Top flags: ` +
      Object.entries(items.flatMap(t => t.flags).reduce((a, f) => (a[f] = (a[f] || 0) + 1, a), {}))
        .sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`).join(", ");
  }
  if (/income|indkomst|indtægt/.test(q)) {
    return `Total income: ${fmt(s.totalIncome)}. Income transactions: ${transactions.filter(t => t.amount > 0).length}.`;
  }
  if (/summary|overblik|rapport/.test(q)) {
    const top = Object.entries(s.byCategory).sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([k, v]) => `${k}: ${fmt(v)}`).join("; ");
    return `Net ${fmt(s.net)}. Expenses ${fmt(s.totalExpenses)}. Income ${fmt(s.totalIncome)}. Top expense categories: ${top}.`;
  }
  return "I can answer locally with fixed rules. Try: 'summary', 'how much did I spend on software?', 'recurring subscriptions', 'income', or 'what needs review?'.";
}

// ---- LLM integration point (optional) ----
// This function is intentionally NOT called in demo mode.
// It shows exactly where an LLM would be used in production.
async function suggestCategoryWithLLM(row, config = LLM_CONFIG) {
  if (!config.enabled || !config.endpoint) {
    throw new Error("LLM not configured. Enable LLM_CONFIG in app.js. See README.");
  }
  const prompt = `Categorize this Danish bank transaction for freelancer bookkeeping.
Return JSON only: {"category":"one of: ${CATEGORIES.join(", ")}","confidence":0-1,"note":"short explanation"}
Transaction: date=${row.date}, text=${row.text}, amount=${row.amount} ${row.currency}`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), config.timeoutMs || 15000);
  try {
    const res = await fetch(config.endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(config.apiKey ? { "Authorization": `Bearer ${config.apiKey}` } : {})
      },
      body: JSON.stringify({
        model: config.model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0.1
      }),
      signal: controller.signal
    });
    if (!res.ok) throw new Error(`LLM HTTP ${res.status}`);
    const data = await res.json();
    const content = data.choices?.[0]?.message?.content || "";
    const json = JSON.parse(content.match(/\{[\s\S]*\}/)[0]);
    return json;
  } finally {
    clearTimeout(timer);
  }
}

function getLLMStatus(config = LLM_CONFIG) {
  const enabled = !!(config && config.enabled && config.endpoint);
  return {
    enabled,
    mode: enabled ? "llm" : "rules-only",
    endpointConfigured: !!(config && config.endpoint),
    apiKeyConfigured: !!(config && config.apiKey),
    model: (config && config.model) || "",
    costNote: (config && config.costNote) || "Default OFF = 0 cost."
  };
}

async function suggestCategoryWithFallback(row, config = LLM_CONFIG) {
  const status = getLLMStatus(config);
  if (status.enabled) {
    try {
      const llm = await suggestCategoryWithLLM(row, config);
      return { ...llm, source: "llm" };
    } catch (e) {
      const fallback = categorize(row);
      return { ...fallback, source: "rules-fallback", fallbackReason: String(e && e.message || e) };
    }
  }
  const fallback = categorize(row);
  return { ...fallback, source: "rules", fallbackReason: "LLM disabled (default). Using deterministic rules." };
}

function csvEscapeText(v) {
  let s = String(v ?? "").replace(/\r\n|\r|\n/g, " ");
  if (/^\s*[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}

function csvEscapeNum(v) {
  return '"' + String(v ?? "").replace(/"/g, '""').replace(/\r\n|\r|\n/g, " ") + '"';
}

function toCSV(transactions) {
  const header = ["date", "text", "amount_dkk", "category", "confidence", "flags", "note"];
  const lines = [header.join(",")];
  for (const t of transactions) {
    lines.push([
      csvEscapeText(t.date),
      csvEscapeText(t.text),
      csvEscapeNum(t.amount),
      csvEscapeText(t.category),
      csvEscapeNum(t.confidence),
      csvEscapeText((t.flags || []).join("|")),
      csvEscapeText(t.note)
    ].join(","));
  }
  return lines.join("\n");
}

function toAccountantCSV(transactions) {
  const lines = [];
  lines.push(["Category", "Date", "Description", "Amount DKK", "Flags", "Note"].join(","));
  const byCat = new Map();
  for (const t of (transactions || [])) {
    const cat = t.category || "Other/Review";
    if (!byCat.has(cat)) byCat.set(cat, []);
    byCat.get(cat).push(t);
  }
  const cats = [...byCat.keys()].sort((a, b) => {
    const la = categoryLabel(a);
    const lb = categoryLabel(b);
    return la.localeCompare(lb);
  });
  let grand = 0;
  for (const cat of cats) {
    const items = byCat.get(cat).slice().sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")) || String(a.text || "").localeCompare(String(b.text || "")));
    const subtotal = items.reduce((s, t) => s + Number(t.amount || 0), 0);
    grand += subtotal;
    // category header row
    lines.push([csvEscapeText(categoryLabel(cat)), csvEscapeText(""), csvEscapeText(""), csvEscapeText(""), csvEscapeText(""), csvEscapeText("Category total: " + subtotal.toFixed(2) + " DKK")].join(","));
    for (const t of items) {
      lines.push([
        csvEscapeText(categoryLabel(cat)),
        csvEscapeText(t.date || ""),
        csvEscapeText(t.text || ""),
        csvEscapeNum(Number(t.amount || 0).toFixed(2)),
        csvEscapeText((t.flags || []).join("|")),
        csvEscapeText(t.note || "")
      ].join(","));
    }
    // subtotal row
    lines.push([csvEscapeText(categoryLabel(cat)), csvEscapeText(""), csvEscapeText("SUBTOTAL"), csvEscapeNum(subtotal.toFixed(2)), csvEscapeText(""), csvEscapeText("")].join(","));
    lines.push(["", "", "", "", "", ""].join(","));
  }
  lines.push([csvEscapeText("TOTAL"), csvEscapeText(""), csvEscapeText(""), csvEscapeNum(grand.toFixed(2)), csvEscapeText(""), csvEscapeText("")].join(","));
  return lines.join("\n");
}

const RECEIPT_THRESHOLD_DKK = 1000;

function toExportCSV(transactions, options = {}) {
  const rawThreshold = Number(options.receiptThresholdDkk);
  const threshold = (Number.isFinite(rawThreshold) && rawThreshold >= 0) ? rawThreshold : RECEIPT_THRESHOLD_DKK;
  const s = summarize(transactions);
  const lines = [];
  lines.push(["section", "category", "date", "text", "amount_dkk", "sum_dkk", "flags", "note"].join(","));
  // Category summary rows (ordered by sum desc)
  Object.entries(s.byCategory)
    .sort((a, b) => b[1] - a[1])
    .forEach(([cat, sum]) => {
      const meta = CATEGORY_META[cat] || {};
      lines.push([csvEscapeText("category_total"), csvEscapeText(categoryLabel(cat)), csvEscapeText(""), csvEscapeText(""), csvEscapeText(""), csvEscapeNum(sum.toFixed(2)), csvEscapeText(""), csvEscapeText(meta.dk || cat)].join(","));
    });
  // Detail rows ordered by category then date
  const sorted = [...transactions].sort((a, b) => {
    const ca = String(a.category || "").localeCompare(String(b.category || ""));
    if (ca !== 0) return ca;
    return String(a.date || "").localeCompare(String(b.date || ""));
  });
  for (const t of sorted) {
    const flags = [...(t.flags || [])];
    if (t.amount < 0 && Math.abs(t.amount) >= threshold) {
      if (!flags.includes("missing-receipt-check")) flags.push("missing-receipt-check");
    }
    lines.push([
      csvEscapeText("transaction"),
      csvEscapeText(categoryLabel(t.category || "Other/Review")),
      csvEscapeText(t.date || ""),
      csvEscapeText(t.text || ""),
      csvEscapeNum(Number(t.amount || 0).toFixed(2)),
      csvEscapeText(""),
      csvEscapeText(flags.join("|")),
      csvEscapeText(t.note || "")
    ].join(","));
  }
  lines.push([csvEscapeText("meta"), csvEscapeText("TOTAL_EXPENSES"), csvEscapeText(""), csvEscapeText(""), csvEscapeText(""), csvEscapeNum(Number(s.totalExpenses || 0).toFixed(2)), csvEscapeText(""), csvEscapeText("")].join(","));
  lines.push([csvEscapeText("meta"), csvEscapeText("TOTAL_INCOME"), csvEscapeText(""), csvEscapeText(""), csvEscapeText(""), csvEscapeNum(Number(s.totalIncome || 0).toFixed(2)), csvEscapeText(""), csvEscapeText("")].join(","));
  lines.push([csvEscapeText("meta"), csvEscapeText("NET"), csvEscapeText(""), csvEscapeText(""), csvEscapeText(""), csvEscapeNum(Number(s.net || 0).toFixed(2)), csvEscapeText(""), csvEscapeText("")].join(","));
  return lines.join("\n");
}

function buildMissingReceiptsChecklist(transactions, thresholdDkk = RECEIPT_THRESHOLD_DKK) {
  const raw = Number(thresholdDkk);
  const threshold = (Number.isFinite(raw) && raw >= 0) ? raw : RECEIPT_THRESHOLD_DKK;
  const items = (transactions || [])
    .filter(t => t && t.amount < 0 && Math.abs(t.amount) >= threshold)
    .sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount))
    .map(t => ({
      date: t.date || "",
      text: t.text || "",
      amountDkk: Math.abs(Number(t.amount) || 0),
      category: t.category || "Other/Review",
      categoryLabel: categoryLabel(t.category || "Other/Review"),
      flags: [...(t.flags || [])],
      needsReceipt: true
    }));
  return {
    thresholdDkk: threshold,
    count: items.length,
    totalDkk: items.reduce((s, x) => s + x.amountDkk, 0),
    items
  };
}

function escapeHtmlReport(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildMonthlyTotals(transactions) {
  const byMonth = {};
  for (const t of (transactions || [])) {
    const month = String(t.date || "").slice(0, 7) || "Unknown";
    if (!byMonth[month]) byMonth[month] = { month, income: 0, expenses: 0, net: 0, count: 0 };
    const amt = Number(t.amount || 0);
    if (amt >= 0) byMonth[month].income += amt;
    else byMonth[month].expenses += Math.abs(amt);
    byMonth[month].net += amt;
    byMonth[month].count += 1;
  }
  return Object.values(byMonth).sort((a, b) => a.month.localeCompare(b.month));
}

function buildProReportHTML(transactions, options = {}) {
  const base = buildPrintableReportHTML(transactions, options);
  const monthly = buildMonthlyTotals(transactions);
  const fmt = n => new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK" }).format(Number(n) || 0);
  const rows = monthly.map(m => `<tr>
    <td>${escapeHtmlReport(m.month)}</td>
    <td class="num">${escapeHtmlReport(String(m.count))}</td>
    <td class="num">${escapeHtmlReport(fmt(m.income))}</td>
    <td class="num">${escapeHtmlReport(fmt(m.expenses))}</td>
    <td class="num">${escapeHtmlReport(fmt(m.net))}</td>
  </tr>`).join("");
  const section = `
  <h2>Monthly totals (Pro report)</h2>
  <table>
    <thead><tr><th>Month</th><th>Transactions</th><th>Income</th><th>Expenses</th><th>Net</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="5" class="muted">No data.</td></tr>'}</tbody>
  </table>
  <p class="small muted">Pro report (local): includes monthly totals for quick freelancer/accountant overview. Not tax advice.</p>`;
  return base.replace('<h2>Category totals (SKAT-friendly)</h2>', section + '\n  <h2>Category totals (SKAT-friendly)</h2>');
}

function buildPrintableReportHTML(transactions, options = {}) {
  const s = summarize(transactions);
  const threshold = Number.isFinite(options.receiptThresholdDkk) ? options.receiptThresholdDkk : RECEIPT_THRESHOLD_DKK;
  const checklist = buildMissingReceiptsChecklist(transactions, threshold);
  const generated = (options.generatedAt || new Date().toISOString().slice(0, 10));
  const title = options.title || "FrugalFox DK - Expense Triage Report";
  const fmt = n => new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK" }).format(Number(n) || 0);

  const catRows = Object.entries(s.byCategory).sort((a, b) => b[1] - a[1]).map(([cat, total]) => {
    const meta = CATEGORY_META[cat] || {};
    return `<tr><td>${escapeHtmlReport(categoryLabel(cat))}</td><td class="num">${escapeHtmlReport(fmt(total))}</td><td>${escapeHtmlReport(meta.skatHint || "")}</td></tr>`;
  }).join("");

  const flagRows = (transactions || [])
    .filter(t => (t.flags || []).length > 0)
    .sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")))
    .map(t => `<tr>
      <td>${escapeHtmlReport(t.date || "")}</td>
      <td>${escapeHtmlReport(t.text || "")}</td>
      <td class="num">${escapeHtmlReport(fmt(t.amount))}</td>
      <td>${escapeHtmlReport(categoryLabel(t.category || "Other/Review"))}</td>
      <td>${escapeHtmlReport((t.flags || []).join(", "))}</td>
    </tr>`).join("");

  const receiptRows = checklist.items.map((item, i) => `<tr>
    <td>${i + 1}</td>
    <td>${escapeHtmlReport(item.date)}</td>
    <td>${escapeHtmlReport(item.text)}</td>
    <td class="num">${escapeHtmlReport(fmt(-item.amountDkk))}</td>
    <td>${escapeHtmlReport(item.categoryLabel)}</td>
    <td class="box">&#9744;</td>
  </tr>`).join("");

  const categoryLegend = SKAT_CATEGORIES.map(c => `<li><strong>${escapeHtmlReport(c.dk)}</strong>: ${escapeHtmlReport(c.description)}</li>`).join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtmlReport(title)}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 24px; color: #111; line-height: 1.4; }
  h1, h2, h3 { margin: 0 0 8px 0; }
  .muted { color: #555; }
  .meta { margin: 8px 0 20px 0; }
  .grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 16px 0 20px; }
  .card { border: 1px solid #ccc; padding: 10px; border-radius: 6px; }
  .label { font-size: 12px; color: #555; }
  .value { font-size: 20px; font-weight: 700; margin-top: 4px; }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 20px; font-size: 13px; }
  th, td { border: 1px solid #ccc; padding: 6px 8px; vertical-align: top; }
  th { background: #f5f5f5; text-align: left; }
  .num { text-align: right; white-space: nowrap; }
  .box { text-align: center; font-size: 18px; }
  .disclaimer { border: 2px solid #b45309; background: #fff8e6; padding: 12px; border-radius: 6px; margin: 16px 0; }
  .small { font-size: 12px; }
  ul { margin: 8px 0 0 18px; }
  @media print {
    body { margin: 10mm; }
    .no-print { display: none !important; }
    .card, .disclaimer, table, tr, td, th { break-inside: avoid; }
    a { color: #111; text-decoration: none; }
  }
</style>
</head>
<body>
  <h1>${escapeHtmlReport(title)}</h1>
  <div class="meta muted">Generated: ${escapeHtmlReport(generated)} | Transactions: ${s.count} | Source: local browser processing (demo)</div>

  <div class="disclaimer">
    <strong>Disclaimer:</strong> Organizer, not tax advice / Dette er en organisator, ikke skatteraadgivning.
    Categories and flags are suggestions only. Verify deductions, VAT/moms handling, and representation rules with SKAT or your accountant before filing.
  </div>

  <div class="grid">
    <div class="card"><div class="label">Total income</div><div class="value">${escapeHtmlReport(fmt(s.totalIncome))}</div></div>
    <div class="card"><div class="label">Total expenses</div><div class="value">${escapeHtmlReport(fmt(s.totalExpenses))}</div></div>
    <div class="card"><div class="label">Net</div><div class="value">${escapeHtmlReport(fmt(s.net))}</div></div>
    <div class="card"><div class="label">Needs review</div><div class="value">${escapeHtmlReport(String(s.reviewCount))}</div></div>
  </div>

  <h2>Category totals (SKAT-friendly)</h2>
  <table>
    <thead><tr><th>Category</th><th>Sum</th><th>SKAT note</th></tr></thead>
    <tbody>${catRows || '<tr><td colspan="3" class="muted">No expense categories.</td></tr>'}</tbody>
  </table>

  <h2>Missing receipts checklist (expenses over ${escapeHtmlReport(fmt(threshold))})</h2>
  <p class="muted small">Threshold: absolute expense amount &gt;= ${escapeHtmlReport(fmt(threshold))}. Mark when receipt/invoice is stored.</p>
  <table>
    <thead><tr><th>#</th><th>Date</th><th>Text</th><th>Amount</th><th>Category</th><th>Receipt</th></tr></thead>
    <tbody>${receiptRows || '<tr><td colspan="6" class="muted">No expenses above threshold.</td></tr>'}</tbody>
  </table>

  <h2>Flagged transactions</h2>
  <table>
    <thead><tr><th>Date</th><th>Text</th><th>Amount</th><th>Category</th><th>Flags</th></tr></thead>
    <tbody>${flagRows || '<tr><td colspan="5" class="muted">No flagged transactions.</td></tr>'}</tbody>
  </table>

  <h2>SKAT-friendly categories (suggested)</h2>
  <ul>${categoryLegend}</ul>

  <p class="small muted" style="margin-top:20px;">FrugalFox DK local demo. No bank connection. No data upload in demo mode.</p>
</body>
</html>`;
}

// ---- Browser UI ----
function fmtDKK(n) {
  return new Intl.NumberFormat("da-DK", { style: "currency", currency: "DKK" }).format(n);
}

function categoryLabel(cat) {
  const meta = CATEGORY_META[cat];
  return meta ? `${meta.dk} (${cat})` : cat;
}

function renderUserRules() {
  const body = document.getElementById("user-rules-body");
  if (!body) return;
  const rules = loadUserRules();
  const entries = Object.entries(rules).sort((a, b) => a[0].localeCompare(b[0]));
  body.innerHTML = "";
  if (!entries.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = '<td colspan="3" class="muted">No saved rules yet. Change a category in the table to save one.</td>';
    body.appendChild(tr);
    return;
  }
  for (const [key, rule] of entries) {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(rule.textSample || key)}</td>
      <td>${escapeHtml(categoryLabel(rule.category))}</td>
      <td><button type="button" class="btn ghost small rule-delete" data-rule-key="${escapeHtml(key)}">Remove</button></td>`;
    body.appendChild(tr);
  }
  body.querySelectorAll(".rule-delete").forEach(btn => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-rule-key") || "";
      const current = loadUserRules();
      delete current[key];
      saveUserRules(current);
      if (window.__frugalfoxRaw) {
        reprocessCurrent();
        setStatus("Rule removed and data reprocessed.");
      } else {
        renderUserRules();
        setStatus("Rule removed.");
      }
    });
  });
}

function renderMissingReceipts(transactions) {
  const body = document.getElementById("missing-receipts-body");
  if (!body) return;
  const checklist = buildMissingReceiptsChecklist(transactions, RECEIPT_THRESHOLD_DKK);
  body.innerHTML = "";
  if (!checklist.items.length) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="5" class="muted">No expenses over ${fmtDKK(RECEIPT_THRESHOLD_DKK)}.</td>`;
    body.appendChild(tr);
    return;
  }
  checklist.items.forEach(item => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${escapeHtml(item.date)}</td>
      <td>${escapeHtml(item.text)}</td>
      <td class="num neg">${fmtDKK(-item.amountDkk)}</td>
      <td>${escapeHtml(item.categoryLabel)}</td>
      <td><label class="muted"><input type="checkbox" /> receipt</label></td>`;
    body.appendChild(tr);
  });
}

function render(transactions) {
  const s = summarize(transactions);
  document.getElementById("stat-expenses").textContent = fmtDKK(s.totalExpenses);
  document.getElementById("stat-income").textContent = fmtDKK(s.totalIncome);
  document.getElementById("stat-net").textContent = fmtDKK(s.net);
  document.getElementById("stat-review").textContent = String(s.reviewCount);

  const catBody = document.getElementById("category-body");
  catBody.innerHTML = "";
  Object.entries(s.byCategory).sort((a, b) => b[1] - a[1]).forEach(([cat, total]) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${escapeHtml(categoryLabel(cat))}</td><td class="num">${fmtDKK(total)}</td>`;
    catBody.appendChild(tr);
  });

  const tbody = document.getElementById("tx-body");
  tbody.innerHTML = "";
  transactions.forEach(t => {
    const tr = document.createElement("tr");
    const flagHtml = (t.flags || []).map(f => `<span class="flag ${escapeHtml(f)}">${escapeHtml(f)}</span>`).join(" ");
    const options = CATEGORIES.map(c => `<option value="${escapeHtml(c)}" ${c === t.category ? "selected" : ""}>${escapeHtml(categoryLabel(c))}</option>`).join("");
    tr.innerHTML = `
      <td>${escapeHtml(t.date || "")}</td>
      <td>${escapeHtml(t.text)}</td>
      <td class="num ${t.amount < 0 ? "neg" : "pos"}">${fmtDKK(t.amount)}</td>
      <td><select data-id="${t.id}" class="cat-select">${options}</select></td>
      <td>${flagHtml}</td>
      <td class="note">${escapeHtml(t.note || "")}</td>`;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll(".cat-select").forEach(sel => {
    sel.addEventListener("change", (e) => {
      const id = Number(e.target.getAttribute("data-id"));
      const tx = window.__frugalfox.find(x => x.id === id);
      if (tx) {
        tx.category = e.target.value;
        tx.note = "Manually overridden (saved as rule)";
        tx.flags = tx.flags.filter(f => f !== "needs-review");
        tx.confidence = 1;
        const rules = loadUserRules();
        const key = merchantKey(tx.text);
        if (key) {
          rules[key] = { category: tx.category, textSample: tx.text };
          saveUserRules(rules);
        }
        render(window.__frugalfox);
      }
    });
  });

  renderMissingReceipts(transactions);
  renderReport(transactions, s);
  renderUserRules();
}

function renderReport(transactions, s) {
  const lines = [];
  lines.push(`FrugalFox DK — Expense Triage Report`);
  lines.push(`Generated: ${new Date().toISOString().slice(0, 10)}`);
  lines.push(`Transactions: ${s.count}`);
  lines.push(`Total income: ${fmtDKK(s.totalIncome)}`);
  lines.push(`Total expenses: ${fmtDKK(s.totalExpenses)}`);
  lines.push(`Net: ${fmtDKK(s.net)}`);
  lines.push(`Items needing review: ${s.reviewCount}`);
  lines.push(``);
  lines.push(`Category totals (SKAT-friendly):`);
  Object.entries(s.byCategory).sort((a, b) => b[1] - a[1]).forEach(([k, v]) => lines.push(`- ${categoryLabel(k)}: ${fmtDKK(v)}`));
  lines.push(``);
  lines.push(`SKAT-friendly kategorier (forslag):`);
  SKAT_CATEGORIES.forEach(c => lines.push(`- ${c.dk}: ${c.description}`));
  lines.push(``);
  lines.push(`Disclaimer: Organizer, not tax advice — categories are suggestions. / Dette er en organisator, ikke skatterådgivning — kategorierne er forslag.`);
  document.getElementById("report-text").textContent = lines.join("\n");
}

function escapeHtml(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function reprocessCurrent() {
  if (!window.__frugalfoxRaw) return;
  const analyzed = analyze(window.__frugalfoxRaw);
  window.__frugalfox = applyUserRules(analyzed, loadUserRules());
  render(window.__frugalfox);
}

function loadText(text, label) {
  const rows = parseCSV(text);
  window.__frugalfoxRaw = rows;
  const analyzed = analyze(rows);
  window.__frugalfox = applyUserRules(analyzed, loadUserRules());
  window.__frugalfoxLabel = label || "loaded.csv";
  render(window.__frugalfox);
  setStatus(`Loaded ${window.__frugalfox.length} transactions from ${window.__frugalfoxLabel}.`);
}

function setStatus(msg) { const el = document.getElementById("status"); if (el) el.textContent = msg; }

function download(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

const SAMPLE_CSV = `Date,Text,Amount,Currency
2026-01-03,NETTO AARHUS,-245.50,DKK
2026-01-05,Spotify AB,-99.00,DKK
2026-01-07,DSB MOBILBILLET,-148.00,DKK
2026-01-10,FAKTA IND-12345,-560.00,DKK
2026-01-12,ADOBE CREATIVE CLOUD,-459.00,DKK
2026-01-15,KUNDEINDBETALING FAKTURA 1001,12500.00,DKK
2026-01-18,TDC NET MOBIL,-199.00,DKK
2026-01-20,REMA 1000 AARHUS,-320.25,DKK
2026-01-22,SHELL STATION,-430.00,DKK
2026-01-25,APOTEEKET,-189.95,DKK
2026-02-01,HUSLEJE KONTO,-6500.00,DKK
2026-02-03,Spotify AB,-99.00,DKK
2026-02-05,CAFE VENDESTRE,-275.00,DKK
2026-02-07,DSB MOBILBILLET,-148.00,DKK
2026-02-10,AMAZON WEB SERVICES,-312.40,DKK
2026-02-12,OFFICE DEPOT,-899.00,DKK
2026-02-14,KUNDEINDBETALING FAKTURA 1002,8500.00,DKK
2026-02-15,TRYG FORSIKRING,-345.00,DKK
2026-02-18,Google Workspace,-136.00,DKK
2026-02-20,RESTAURANT NORD,-680.00,DKK
2026-02-22,ELGIGANTEN A/S,-2499.00,DKK
2026-02-25,UNKNOWN MERCHANT 8832,-1500.00,DKK
2026-03-01,HUSLEJE KONTO,-6500.00,DKK
2026-03-03,Spotify AB,-99.00,DKK
2026-03-05,CAFE VENDESTRE,-275.00,DKK
2026-03-06,TDC NET MOBIL,-199.00,DKK
2026-03-08,ADOBE CREATIVE CLOUD,-459.00,DKK
2026-03-10,KUNDEINDBETALING FAKTURA 1003,15000.00,DKK
2026-03-12,REMA 1000 AARHUS,-289.00,DKK
2026-03-15,SKAT BETALING,-4200.00,DKK`;

async function loadSample() {
  try {
    const res = await fetch("samples/month-good-lunar.csv");
    if (!res.ok) throw new Error("fetch failed");
    const text = await res.text();
    loadText(text, "samples/month-good-lunar.csv");
  } catch (e) {
    // file:// fallback: use embedded sample
    loadText(SAMPLE_CSV, "sample-transactions.csv (embedded demo)");
  }
}

function wireUI() {
  document.getElementById("load-sample").addEventListener("click", () => loadSample().catch(e => setStatus("Error: " + e.message)));
  document.getElementById("file-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    loadText(text, file.name);
  });
  document.getElementById("export-csv").addEventListener("click", () => {
    if (!window.__frugalfox?.length) return setStatus("Load data first.");
    download("frugalfox-export.csv", toExportCSV(window.__frugalfox), "text/csv;charset=utf-8");
  });
  const exportAccountantBtn = document.getElementById("export-accountant-csv");
  if (exportAccountantBtn) exportAccountantBtn.addEventListener("click", () => {
    if (!window.__frugalfox?.length) return setStatus("Load data first.");
    download("frugalfox-accountant.csv", toAccountantCSV(window.__frugalfox), "text/csv;charset=utf-8");
    setStatus("Accountant-friendly CSV downloaded (grouped by category with subtotals).");
  });
  const exportHtmlBtn = document.getElementById("export-html");
  if (exportHtmlBtn) exportHtmlBtn.addEventListener("click", () => {
    if (!window.__frugalfox?.length) return setStatus("Load data first.");
    const html = buildPrintableReportHTML(window.__frugalfox, { generatedAt: new Date().toISOString().slice(0, 10) });
    download("frugalfox-report.html", html, "text/html;charset=utf-8");
    setStatus("HTML report downloaded (print-friendly, includes disclaimer). ");
  });
  document.getElementById("print-report").addEventListener("click", () => {
    if (!window.__frugalfox?.length) return setStatus("Load data first.");
    const html = buildPrintableReportHTML(window.__frugalfox, { generatedAt: new Date().toISOString().slice(0, 10) });
    const w = window.open("", "_blank");
    if (w && w.document) {
      w.document.open();
      w.document.write(html);
      w.document.close();
      w.focus();
      w.print();
    } else {
      window.print();
    }
  });
  const exportProBtn = document.getElementById("export-pro-report");
  if (exportProBtn) exportProBtn.addEventListener("click", () => {
    if (!window.__frugalfox?.length) return setStatus("Load data first.");
    const html = buildProReportHTML(window.__frugalfox, { generatedAt: new Date().toISOString().slice(0, 10), title: "FrugalFox DK - Pro Expense Report" });
    download("frugalfox-pro-report.html", html, "text/html;charset=utf-8");
    setStatus("Pro report downloaded (extended HTML with monthly totals).");
  });
  function runAsk(question) {
    const q = String(question || document.getElementById("ask-input").value || "").trim();
    if (!q) return;
    document.getElementById("ask-input").value = q;
    if (!window.__frugalfox?.length) { document.getElementById("ask-answer").textContent = "Load data first."; return; }
    document.getElementById("ask-answer").textContent = askLocal(q, window.__frugalfox);
  }
  document.getElementById("ask-btn").addEventListener("click", () => runAsk());
  document.getElementById("ask-input").addEventListener("keydown", (e) => { if (e.key === "Enter") runAsk(); });
  document.querySelectorAll(".example-btn[data-question]").forEach(btn => {
    btn.addEventListener("click", () => runAsk(btn.getAttribute("data-question") || ""));
  });
  document.getElementById("reset-demo").addEventListener("click", () => loadSample().catch(e => setStatus("Error: " + e.message)));
  const clearRulesBtn = document.getElementById("clear-rules-btn");
  if (clearRulesBtn) clearRulesBtn.addEventListener("click", () => {
    saveUserRules({});
    if (window.__frugalfoxRaw) { reprocessCurrent(); setStatus("All saved rules cleared and data reprocessed."); }
    else { renderUserRules(); setStatus("All saved rules cleared."); }
  });
}

// Export for Node tests
const FrugalFox = {
  parseCSV, parseCSVWithMeta, detectDelimiter, detectBankFormat, parseAmount, parseDate, categorize, analyze, summarize, askLocal,
  toCSV, toExportCSV, toAccountantCSV, buildMissingReceiptsChecklist, buildPrintableReportHTML, buildMonthlyTotals, buildProReportHTML,
  suggestCategoryWithLLM, suggestCategoryWithFallback, getLLMStatus, getReviewQueue,
  CATEGORIES, CATEGORY_META, SKAT_CATEGORIES, RULES, LLM_CONFIG, RECEIPT_THRESHOLD_DKK, merchantKey,
  USER_RULES_KEY, loadUserRules, saveUserRules, applyUserRules, reprocessCurrent
};
if (typeof module !== "undefined") module.exports = FrugalFox;
if (typeof window !== "undefined") { window.FrugalFox = FrugalFox; window.addEventListener("DOMContentLoaded", () => { wireUI(); loadSample().catch(() => setStatus("Could not auto-load sample. Use the buttons above.")); }); }
