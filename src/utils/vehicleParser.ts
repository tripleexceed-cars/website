export interface ParsedVehicle {
  name?: string;
  brand?: string;
  model?: string;
  year?: number;
  priceUSD?: number;
  promoPriceUSD?: number;
  condition?: string;
  sourceCountry?: string;
  mileage?: number;
  fuelType?: string;
  engineCapacity?: string;
  color?: string;
  availabilityStatus?: string;
  description?: string;
  features: string[];
  customSpecs: { label: string; value: string }[];
}

const KNOWN_BRANDS = [
  'Mercedes-Benz', 'Mercedes Benz', 'Mercedes', 'Rolls-Royce', 'Rolls Royce',
  'Land Rover', 'Range Rover', 'Aston Martin', 'Alfa Romeo', 'Great Wall',
  'McLaren', 'Lamborghini', 'Lucid', 'Rivian', 'Polestar', 'Bugatti', 'Bentley',
  'Maserati', 'Ferrari', 'Porsche', 'Cadillac', 'Chevrolet', 'Chevy', 'Chrysler',
  'Toyota', 'Lexus', 'Honda', 'Acura', 'Nissan', 'Infiniti', 'Hyundai', 'Genesis',
  'Kia', 'BMW', 'Audi', 'Volkswagen', 'VW', 'Ford', 'Tesla', 'Jaguar', 'Volvo',
  'Mazda', 'Subaru', 'Mitsubishi', 'Peugeot', 'Renault', 'Citroen', 'Skoda',
  'Seat', 'Opel', 'Vauxhall', 'Dacia', 'Suzuki', 'Jeep', 'Dodge', 'GMC', 'Buick',
  'Mini', 'Fiat', 'Isuzu', 'RAM', 'Lincoln', 'BYD', 'Geely', 'Chery', 'Haval',
  'Hummer', 'Saab', 'Smart', 'Changan', 'GAC', 'JAC', 'Maxus', 'SsangYong',
];

const KNOWN_COLORS = [
  'black', 'white', 'silver', 'grey', 'gray', 'red', 'blue', 'green', 'yellow',
  'orange', 'brown', 'beige', 'gold', 'bronze', 'purple', 'maroon', 'champagne',
  'ivory', 'pearl', 'obsidian', 'graphite', 'navy', 'burgundy', 'tan', 'cream',
  'charcoal', 'midnight', 'platinum', 'champagne',
];

const FEATURE_KEYWORDS = [
  'sunroof', 'panoramic roof', 'panoramic sunroof', 'navigation', 'gps',
  'leather seats', 'leather interior', 'heated seats', 'ventilated seats',
  'massage seats', 'power seats', 'memory seats', 'backup camera', 'rear camera',
  'reverse camera', 'camera', 'parking sensors', 'parking assist', 'blind spot',
  'lane assist', 'lane keep', 'adaptive cruise', 'cruise control', 'apple carplay',
  'android auto', 'carplay', 'bluetooth', 'premium audio', 'bose', 'harman kardon',
  'burmester', 'keyless entry', 'keyless start', 'push start', 'push button',
  'alloy wheels', 'led headlights', 'autopilot', 'adas', 'air suspension',
  'active suspension', 'carbon fiber trim', 'remote start', '360 camera',
  'climate control', 'dual zone', 'wireless charging', 'heads up display', 'hud',
  'collision warning', 'traction control', 'power windows', 'tinted windows',
  'roof rails', 'tow package', 'sport package', 'cruise', 'rear entertainment',
];

// Longest phrases first so "fuel type" wins over "fuel", "model year" over "model".
const KEY_PHRASES = [
  'availability status', 'engine capacity', 'engine size', 'engine type',
  'fuel type', 'power source', 'model year', 'price usd', 'asking price',
  'exterior color', 'exterior colour', 'interior color', 'interior colour',
  'body type', 'body style', 'drive type', 'drive train', 'fuel economy',
  'top speed', 'number of seats', 'year of manufacture', 'first registration',
  'date of manufacture', 'registration year', 'transmission type',
  'transmission', 'gearbox', 'drivetrain', 'driveline', 'horsepower', 'torque',
  'mileage', 'odometer', 'distance', 'condition', 'description', 'overview',
  'summary', 'details', 'notes', 'features', 'equipment', 'options', 'extras',
  'location', 'origin', 'source country', 'source', 'country', 'hub', 'colour',
  'color', 'paint', 'exterior', 'interior', 'price', 'value', 'cost', 'year',
  'yr', 'make', 'brand', 'manufacturer', 'model', 'fuel', 'engine', 'motor',
  'seats', 'doors', 'vin', 'chassis', 'stock', 'ref', 'reference', 'body',
  'owners', 'steering', 'warranty', 'battery', 'charging', 'acceleration',
  'capacity', 'weight', 'payload', 'towing', 'mpg', 'economy', 'aspiration',
  'cylinders', 'market',
].sort((a, b) => b.length - a.length);

const PISTON_RE = /\b(V[6-8]|V12|W12|inline[- ]?[46]|I[46]|flat[- ]?[46])\b/i;
const ENGINE_L_RE = /\b(\d(?:\.\d)?\s?L(?:\s?[- ]?(?:turbo|twin[- ]turbo|v[6-8]|v12|tfsi|tdi|diesel|petrol|hybrid))?)\b/i;
const MILEAGE_RE = /([\d,]+(?:\.\d+)?)\s?(km|kilometers?|kms|miles?|mi)\b/i;
const TRANSMISSION_RE = /\b(automatic|manual|auto|cvt|dct|tiptronic|dual[- ]clutch|\d{1,2}[- ]speed)\b/i;
const DRIVETRAIN_RE = /\b(AWD|FWD|RWD|4WD|4x4|4MATIC|xDrive|quattro|4MOTION)\b/i;
const BODY_RE = /\b(sedan|saloon|suv|coupe|coupé|convertible|hatchback|wagon|estate|truck|pickup|van|minivan|crossover|mpv)\b/i;
const PRICE_RE = /(?:US\$|\$|USD|GHS|₵)\s?([\d,]+(?:\.\d+)?)\s?([kK])?/;
const PRICE_SUFFIX_RE = /([\d,]+(?:\.\d+)?)\s?([kK])?\s?(?:USD|US\$|GHS|₵|dollars?)/i;

const roundTo = (n: number) => Math.round(n);

function parseAmount(raw: string): number | undefined {
  const cleaned = raw.replace(/,/g, '');
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*([kK])?(?![0-9a-zA-Z])/);
  if (!match) return undefined;
  let value = parseFloat(match[1]);
  if (!Number.isFinite(value)) return undefined;
  if (match[2]) value *= 1000;
  return roundTo(value);
}

function parseMileage(raw: string): number | undefined {
  const m = raw.match(MILEAGE_RE);
  if (!m) return undefined;
  const value = parseAmount(m[1]);
  if (value === undefined) return undefined;
  return /mi/.test(m[2].toLowerCase()) && !/km/.test(m[2].toLowerCase())
    ? roundTo(value * 1.60934)
    : value;
}

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

// Split a line into "key: value" or "key - value" pairs. A bare hyphen (no
// surrounding spaces) is intentionally ignored so brand names like
// "Mercedes-Benz" are not mistaken for a key/value separator.
function splitPairs(line: string): { key: string; value: string }[] {
  const pieces = line.includes('|') ? line.split('|') : [line];
  const pairs: { key: string; value: string }[] = [];
  const keyChars = '[A-Za-z][A-Za-z0-9 /&.\'()-]';

  for (const piece of pieces) {
    const colon = piece.match(new RegExp(`^\\s*(${keyChars}{1,40}?)\\s*:\\s*(.+?)\\s*$`));
    if (colon) {
      pairs.push({ key: colon[1].trim(), value: colon[2].trim() });
      continue;
    }
    const dash = piece.match(new RegExp(`^\\s*(${keyChars}{1,40}?)\\s+[-–—]\\s+(.+?)\\s*$`));
    if (dash) pairs.push({ key: dash[1].trim(), value: dash[2].trim() });
  }

  return pairs;
}

// Recognise "Key Value" lines without any punctuation, e.g. "Model Camry SE".
function matchKnownKeyValue(line: string): { key: string; value: string } | null {
  const lower = line.toLowerCase();
  for (const phrase of KEY_PHRASES) {
    if (!lower.startsWith(phrase)) continue;
    const rest = line.slice(phrase.length);
    if (!/^[\s:\-–—=]/.test(rest)) continue;
    const value = rest.replace(/^[\s:\-–—=]+/, '').trim();
    if (value) return { key: phrase, value };
  }
  return null;
}

function mapFuel(value: string): string | undefined {
  const v = value.toLowerCase();
  if (/electric|\bev\b|battery|bev/.test(v)) return 'Pure Electric (EV)';
  if (/diesel/.test(v)) return 'Diesel';
  if (/v8|v12|w12/.test(v)) return 'High-Output V8 / V12';
  if (/petrol|gasoline|\bgas\b|hybrid/.test(v)) return 'Petrol';
  return undefined;
}

function mapCondition(value: string): string | undefined {
  const v = value.toLowerCase();
  if (/certified|\bcpo\b/.test(v)) return 'Certified Pre-Owned';
  if (/brand new|new|0 ?km|zero mileage/.test(v)) return 'Brand New';
  if (/used|pre.?owned|second|pristine/.test(v)) return 'Pristine Used';
  return undefined;
}

function mapSource(value: string): string | undefined {
  const v = value.toLowerCase();
  if (/usa|united states|america|houston|\bus\b/.test(v)) return 'USA';
  if (/china|shenzhen|chinese/.test(v)) return 'China';
  if (/europe|germany|german|frankfurt|uk|united kingdom|japan/.test(v)) return 'Europe';
  return undefined;
}

function looksLikeTitle(line: string): boolean {
  if (/\b(19|20)\d{2}\b/.test(line)) return true;
  return KNOWN_BRANDS.some((brand) => line.toLowerCase().includes(brand.toLowerCase()));
}

function pushUnique(list: string[], value: string) {
  const clean = value.trim();
  if (!clean) return;
  if (list.some((item) => item.toLowerCase() === clean.toLowerCase())) return;
  list.push(clean);
}

export function parseVehicleText(text: string): ParsedVehicle {
  const result: ParsedVehicle = { features: [], customSpecs: [] };
  const lines = text.split(/\r?\n/);
  const leftoverLines: string[] = [];

  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (!line) continue;

    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) line = bullet[1].trim();

    const pairs = splitPairs(line);
    if (pairs.length) {
      pairs.forEach(({ key, value }) => applyPair(result, key, value));
      continue;
    }

    const kv = matchKnownKeyValue(line);
    if (kv) {
      applyPair(result, kv.key, kv.value);
      continue;
    }

    leftoverLines.push(line);
  }

  // ---- Heuristics over the full text for anything not explicitly labelled ----
  if (!result.year) {
    const yearMatch = text.match(/\b(19[89]\d|20[0-4]\d)\b/);
    if (yearMatch) result.year = Number(yearMatch[1]);
  }

  if (!result.brand) {
    for (const brand of KNOWN_BRANDS) {
      const re = new RegExp(`\\b${brand.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
      if (re.test(text)) {
        result.brand = brand;
        break;
      }
    }
  }

  if (!result.model && result.brand) {
    const idx = text.toLowerCase().indexOf(result.brand.toLowerCase());
    if (idx >= 0) {
      const tail = text.slice(idx + result.brand.length).split(/[\n,.;|(]|\s[-–—]\s/)[0];
      const cleaned = tail.replace(/\b(19|20)\d{2}\b/g, '').replace(/[$₵]/g, '').trim();
      const model = cleaned.split(/\s+/).slice(0, 4).join(' ').trim();
      if (model) result.model = model;
    }
  }

  if (!result.priceUSD) {
    const priceMatch = text.match(PRICE_RE) || text.match(PRICE_SUFFIX_RE);
    if (priceMatch) {
      const amount = parseAmount(`${priceMatch[1]}${priceMatch[2] || ''}`);
      if (amount) result.priceUSD = amount;
    }
  }

  if (result.mileage === undefined) {
    const mileage = parseMileage(text);
    if (mileage !== undefined) result.mileage = mileage;
  }

  if (!result.fuelType) {
    const guess =
      /electric|\bev\b|battery|bev/.test(text.toLowerCase()) ? 'Pure Electric (EV)' :
      /\bdiesel\b/.test(text.toLowerCase()) ? 'Diesel' :
      /\bpetrol\b|\bgasoline\b|\bhybrid\b/.test(text.toLowerCase()) ? 'Petrol' : undefined;
    if (guess) result.fuelType = guess;
  }

  if (!result.engineCapacity) {
    const engineMatch = text.match(ENGINE_L_RE) || text.match(PISTON_RE);
    if (engineMatch) result.engineCapacity = engineMatch[0].trim();
  }

  if (!result.color) {
    for (const color of KNOWN_COLORS) {
      if (new RegExp(`\\b${color}\\b`, 'i').test(text)) {
        result.color = color.charAt(0).toUpperCase() + color.slice(1);
        break;
      }
    }
  }

  // ---- Inline lists such as "2019 Corolla, Automatic, Petrol, Silver, $12,500" ----
  for (const line of leftoverLines) {
    if (/[.!?]\s*$/.test(line)) continue; // prose sentence, handled by keywords below
    // Split on commas that are not thousands separators (e.g. "$12,500").
    const segments = line.split(/,(?!\d{3}\b)/);
    if (segments.length < 2) continue;
    segments.forEach((segment) => classifySegment(result, segment));
  }

  // ---- Features from bullet/leftover lines and recognised keywords ----
  const brandLower = result.brand?.toLowerCase();
  for (const line of leftoverLines) {
    if (looksLikeTitle(line)) continue;
    const segments = line.split(/,(?!\d{3}\b)/);
    for (const segment of segments) {
      const s = segment.trim();
      if (!s || looksLikeTitle(s)) continue;
      if (!classifyAttribute(result, s) && s.length <= 60 && !/[.:]/.test(s) && s.split(' ').length <= 6) {
        pushUnique(result.features, s);
      }
    }
  }
  for (const keyword of FEATURE_KEYWORDS) {
    const re = new RegExp(`\\b${keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (re.test(text)) {
      pushUnique(result.features, keyword.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }

  // Drop features that are only a shorter substring of another detected feature.
  result.features = result.features.filter(
    (feature, _i, all) =>
      !all.some(
        (other) =>
          other !== feature &&
          other.length > feature.length &&
          other.toLowerCase().includes(feature.toLowerCase())
      )
  );

  if (!result.description) {
    const prose = leftoverLines
      .filter((line) => {
        if (looksLikeTitle(line)) return false;
        return /[.!?]$/.test(line) || line.split(' ').length > 8;
      })
      .join(' ')
      .trim();
    if (prose) result.description = prose;
  }

  if (!result.name && result.brand) {
    result.name = [result.brand, result.model].filter(Boolean).join(' ');
  }

  const seen = new Set<string>();
  result.customSpecs = result.customSpecs.filter((spec) => {
    const key = `${spec.label.toLowerCase()}|${spec.value.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return result;
}

// Classify a single comma-delimited segment, filling empty fields only.
function classifySegment(result: ParsedVehicle, segment: string) {
  const s = segment.trim();
  if (!s || looksLikeTitle(s)) return;

  const mileage = s.match(MILEAGE_RE);
  if (mileage && result.mileage === undefined) {
    const value = parseMileage(s);
    if (value !== undefined) result.mileage = value;
    return;
  }

  if (!result.priceUSD && (PRICE_RE.test(s) || PRICE_SUFFIX_RE.test(s))) {
    const amount = parseAmount(s);
    if (amount) { result.priceUSD = amount; return; }
  }

  if (!result.fuelType) {
    const fuel = mapFuel(s);
    if (fuel && s.split(' ').length <= 4) { result.fuelType = fuel; return; }
  }

  if (!result.color) {
    const color = KNOWN_COLORS.find((c) => new RegExp(`\\b${c}\\b`, 'i').test(s));
    if (color && s.split(' ').length <= 4) {
      result.color = color.charAt(0).toUpperCase() + color.slice(1);
      return;
    }
  }

  classifyAttribute(result, s);
}

// Pull transmission / drivetrain / body style out of a segment as custom specs.
function classifyAttribute(result: ParsedVehicle, segment: string): boolean {
  const s = segment.trim();
  if (!s) return false;

  const transmission = s.match(TRANSMISSION_RE);
  if (transmission && s.split(' ').length <= 3) {
    pushCustomSpec(result, 'Transmission', s);
    return true;
  }
  const drivetrain = s.match(DRIVETRAIN_RE);
  if (drivetrain) {
    pushCustomSpec(result, 'Drivetrain', s);
    return true;
  }
  const body = s.match(BODY_RE);
  if (body && s.split(' ').length <= 2) {
    pushCustomSpec(result, 'Body Type', s);
    return true;
  }
  return false;
}

function applyPair(result: ParsedVehicle, rawKey: string, value: string) {
  const key = normalizeKey(rawKey);
  const addSpec = () => pushCustomSpec(result, rawKey, value);

  if (/^(name|title|display name|vehicle|heading)$/.test(key)) { result.name = value; return; }
  if (/^(brand|make|manufacturer)$/.test(key)) {
    result.brand = value.replace(/\b\w/g, (c) => c.toUpperCase());
    return;
  }
  if (/^model$/.test(key)) { result.model = value; return; }
  if (/^(year|model year|yr|year of manufacture|date of manufacture|registration year|first registration)$/.test(key)) {
    const y = value.match(/\b(19[89]\d|20[0-4]\d)\b/);
    if (y) result.year = Number(y[1]);
    return;
  }
  if (/^(price|value|cost|amount|valuation|price usd|asking price)$/.test(key)) {
    const amount = parseAmount(value);
    if (amount) result.priceUSD = amount;
    return;
  }
  if (/^(promo|promo price|promotional price|sale price|discount|special price)$/.test(key)) {
    const amount = parseAmount(value);
    if (amount) result.promoPriceUSD = amount;
    return;
  }
  if (/^(mileage|odometer|distance|km|kms|kilometers|miles)$/.test(key)) {
    const value2 = parseMileage(value);
    if (value2 !== undefined) result.mileage = value2;
    return;
  }
  if (/^(fuel|fuel type|propulsion|energy|power source)$/.test(key)) {
    const fuel = mapFuel(value);
    if (fuel) result.fuelType = fuel;
    else addSpec();
    return;
  }
  if (/^(engine|engine capacity|engine size|engine type|displacement|motor)$/.test(key)) {
    result.engineCapacity = value;
    return;
  }
  if (/^(color|colour|exterior|exterior color|exterior colour|paint)$/.test(key)) {
    result.color = value;
    return;
  }
  if (/^condition$/.test(key)) {
    const condition = mapCondition(value);
    if (condition) result.condition = condition;
    else addSpec();
    return;
  }
  if (/^(source|source country|origin|country|hub)$/.test(key)) {
    const source = mapSource(value);
    if (source) result.sourceCountry = source;
    else addSpec();
    return;
  }
  if (/^(availability|status|availability status)$/.test(key)) {
    const v = value.toLowerCase();
    if (/sold|reserved|unavailable/.test(v)) result.availabilityStatus = 'Sold';
    else if (/available|in stock|instock/.test(v)) result.availabilityStatus = 'Available';
    return;
  }
  if (/^(description|overview|summary|about|details|notes)$/.test(key)) {
    result.description = value;
    return;
  }
  if (/^(features?|equipment|options|extras|functionality|functionalities)$/.test(key)) {
    value.split(/[,;|]/).map((v) => v.trim()).filter(Boolean).forEach((v) => pushUnique(result.features, v));
    return;
  }
  // Everything else (transmission, drivetrain, horsepower, torque, seats, VIN,
  // body type, etc.) becomes a custom spec row.
  addSpec();
}

function pushCustomSpec(result: ParsedVehicle, label: string, value: string) {
  const cleanLabel = label.trim().replace(/\b\w/g, (c) => c.toUpperCase());
  const cleanValue = value.trim();
  if (!cleanLabel || !cleanValue) return;
  result.customSpecs.push({ label: cleanLabel, value: cleanValue });
}
