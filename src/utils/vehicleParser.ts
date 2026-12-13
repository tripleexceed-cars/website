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
  'Mazda', 'Subaru', 'Mitsubishi', 'Peugeot', 'Renault', 'Suzuki', 'Jeep', 'Dodge',
  'GMC', 'Buick', 'Mini', 'Fiat', 'Isuzu', 'RAM', 'Lincoln', 'BYD', 'Geely',
  'Chery', 'Haval', 'Hummer', 'Saab', 'Smart',
];

const KNOWN_COLORS = [
  'black', 'white', 'silver', 'grey', 'gray', 'red', 'blue', 'green', 'yellow',
  'orange', 'brown', 'beige', 'gold', 'bronze', 'purple', 'maroon', 'champagne',
  'ivory', 'pearl', 'obsidian', 'graphite', 'navy', 'burgundy', 'tan', 'cream',
];

const FEATURE_KEYWORDS = [
  'sunroof', 'panoramic roof', 'navigation', 'gps', 'leather seats', 'heated seats',
  'ventilated seats', 'massage seats', 'backup camera', 'rear camera', 'camera',
  'parking sensors', 'blind spot', 'lane assist', 'adaptive cruise', 'cruise control',
  'apple carplay', 'android auto', 'carplay', 'bluetooth', 'premium audio',
  'bose', 'harman kardon', 'burmester', 'keyless entry', 'push start', 'push button',
  'alloy wheels', 'led headlights', 'autopilot', 'adas', 'air suspension',
  'active suspension', 'carbon fiber trim', 'remote start', '360 camera',
  'climate control', 'dual zone', 'wireless charging', 'heads up display', 'hud',
  'lane keep', 'collision warning', 'traction control', 'cruise', 'power seats',
  'power windows', 'tinted windows', 'roof rails', 'tow package', 'sport package',
];

const PISTON_RE = /\b(V[6-8]|V12|W12|inline[- ]?[46]|I[46]|flat[- ]?[46])\b/i;
const ENGINE_L_RE = /\b(\d(?:\.\d)?\s?L(?:\s?[- ]?(?:turbo|twin[- ]turbo|v[6-8]|v12|tfsi|tdi|diesel|petrol|hybrid))?)\b/i;

const roundTo = (n: number) => Math.round(n);

function parseAmount(raw: string): number | undefined {
  const cleaned = raw.replace(/,/g, '');
  // Match digits optionally followed by a "k" thousand suffix, but make sure we
  // are not swallowing the start of a word like "miles" or "million".
  const match = cleaned.match(/(\d+(?:\.\d+)?)\s*([kK])?(?![0-9a-zA-Z])/);
  if (!match) return undefined;
  let value = parseFloat(match[1]);
  if (!Number.isFinite(value)) return undefined;
  if (match[2]) value *= 1000;
  return roundTo(value);
}

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

function splitPairs(line: string): { key: string; value: string }[] {
  return line
    .split(/[;|]/)
    .map((segment) => {
      const m = segment.match(/^\s*([A-Za-z][A-Za-z0-9 /&.'()-]{1,40}?)\s*[:\-]\s*(.+?)\s*$/);
      if (!m) return null;
      return { key: m[1].trim(), value: m[2].trim() };
    })
    .filter(Boolean) as { key: string; value: string }[];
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
  if (/used|pre.?owned|second/.test(v)) return 'Pristine Used';
  return undefined;
}

function mapSource(value: string): string | undefined {
  const v = value.toLowerCase();
  if (/usa|united states|america|houston|\bus\b/.test(v)) return 'USA';
  if (/china|shenzhen|chinese/.test(v)) return 'China';
  if (/europe|germany|german|frankfurt|uk|united kingdom|japan/.test(v)) return 'Europe';
  return undefined;
}

export function parseVehicleText(text: string): ParsedVehicle {
  const result: ParsedVehicle = { features: [], customSpecs: [] };
  const lower = text.toLowerCase();
  const lines = text.split(/\r?\n/);

  const leftoverLines: string[] = [];

  for (const rawLine of lines) {
    let line = rawLine.trim();
    if (!line) continue;

    const bullet = line.match(/^(?:[-*•]|\d+[.)])\s+(.*)$/);
    if (bullet) line = bullet[1].trim();

    const pairs = splitPairs(line);
    if (pairs.length === 0) {
      leftoverLines.push(line);
      continue;
    }

    for (const { key, value } of pairs) {
      applyPair(result, key, value);
    }
  }

  // Heuristic detection over the full text for anything not already labelled.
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
    const idx = lower.indexOf(result.brand.toLowerCase());
    if (idx >= 0) {
      const tail = text.slice(idx + result.brand.length).split(/[\n,.;|(]|\s[-–—]\s/)[0];
      const cleaned = tail.replace(/\b(19|20)\d{2}\b/g, '').replace(/[$₵]/g, '').trim();
      const model = cleaned.split(/\s+/).slice(0, 4).join(' ').trim();
      if (model) result.model = model;
    }
  }

  if (!result.priceUSD) {
    const priceMatch =
      text.match(/(?:US\$|\$|USD|GHS|₵)\s?([\d,]+(?:\.\d+)?)\s?([kK])?/) ||
      text.match(/([\d,]+(?:\.\d+)?)\s?([kK])?\s?(?:USD|US\$|GHS|₵|dollars?)/i);
    if (priceMatch) {
      const amount = parseAmount(`${priceMatch[1]}${priceMatch[2] || ''}`);
      if (amount) result.priceUSD = amount;
    }
  }

  if (result.mileage === undefined) {
    const mileageMatch = text.match(/([\d,]+(?:\.\d+)?)\s?(km|kilometers?|kms|miles?|mi)\b/i);
    if (mileageMatch) {
      const value = parseAmount(mileageMatch[1]);
      if (value !== undefined) {
        const unit = mileageMatch[2].toLowerCase();
        result.mileage = /mi/.test(unit) ? roundTo(value * 1.60934) : value;
      }
    }
  }

  if (!result.fuelType && /electric|\bev\b|battery|bev/.test(lower)) {
    result.fuelType = 'Pure Electric (EV)';
  } else if (!result.fuelType && /\bdiesel\b/.test(lower)) {
    result.fuelType = 'Diesel';
  } else if (!result.fuelType && /\bpetrol\b|\bgasoline\b|\bhybrid\b/.test(lower)) {
    result.fuelType = 'Petrol';
  }

  if (!result.engineCapacity) {
    const engineMatch = text.match(ENGINE_L_RE) || text.match(PISTON_RE);
    if (engineMatch) result.engineCapacity = engineMatch[0].trim();
  }

  if (!result.color) {
    for (const color of KNOWN_COLORS) {
      const re = new RegExp(`\\b${color}\\b`, 'i');
      if (re.test(text)) {
        result.color = color.charAt(0).toUpperCase() + color.slice(1);
        break;
      }
    }
  }

  // Features: bullet lines and recognised keywords.
  const brandLower = result.brand?.toLowerCase();
  for (const line of leftoverLines) {
    const looksLikeTitle =
      /\b(19|20)\d{2}\b/.test(line) ||
      (brandLower ? line.toLowerCase().includes(brandLower) : false);
    if (looksLikeTitle) continue;
    if (line.length <= 60 && !/[.:]/.test(line) && line.split(' ').length <= 6) {
      pushUnique(result.features, line);
    }
  }
  for (const keyword of FEATURE_KEYWORDS) {
    const re = new RegExp(`\\b${keyword.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}\\b`, 'i');
    if (re.test(lower)) {
      pushUnique(result.features, keyword.replace(/\b\w/g, (c) => c.toUpperCase()));
    }
  }

  // Drop features that are just a shorter substring of another detected feature,
  // e.g. keep "360 Camera" but not the redundant "Camera".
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
        const looksLikeTitle =
          /\b(19|20)\d{2}\b/.test(line) ||
          (brandLower ? line.toLowerCase().includes(brandLower) : false);
        return !looksLikeTitle && (line.length > 40 || /[.!?]$/.test(line));
      })
      .join(' ')
      .trim();
    if (prose) result.description = prose;
    else if (leftoverLines.length) result.description = leftoverLines.join(' ').trim();
  }

  if (!result.name && result.brand) {
    result.name = [result.brand, result.model].filter(Boolean).join(' ');
  }

  // De-duplicate custom specs.
  const seen = new Set<string>();
  result.customSpecs = result.customSpecs.filter((spec) => {
    const key = `${spec.label.toLowerCase()}|${spec.value.toLowerCase()}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return result;
}

function pushUnique(list: string[], value: string) {
  const clean = value.trim();
  if (!clean) return;
  if (list.some((item) => item.toLowerCase() === clean.toLowerCase())) return;
  list.push(clean);
}

function applyPair(result: ParsedVehicle, rawKey: string, value: string) {
  // A line such as "2024 Toyota Land Cruiser - Sunroof, leather seats" parses as a
  // fake key/value pair. Treat the left side as a title and the right side as features.
  const keyLooksLikeTitle =
    /\b(19|20)\d{2}\b/.test(rawKey) ||
    KNOWN_BRANDS.some((b) => rawKey.toLowerCase().includes(b.toLowerCase()));
  if (keyLooksLikeTitle) {
    value.split(/[,;|]/).map((v) => v.trim()).filter(Boolean).forEach((v) => pushUnique(result.features, v));
    return;
  }

  const key = normalizeKey(rawKey);
  const addSpec = () => pushCustomSpec(result, rawKey, value);

  if (/^(name|title|display name|vehicle|heading)$/.test(key)) {
    result.name = value;
    return;
  }
  if (/^(brand|make|manufacturer)$/.test(key)) {
    result.brand = value.replace(/\b\w/g, (c) => c.toUpperCase());
    return;
  }
  if (/^model$/.test(key)) {
    result.model = value;
    return;
  }
  if (/^(year|model year|yr)$/.test(key)) {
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
    const amount = parseAmount(value);
    if (amount !== undefined) {
      result.mileage = /mi|mile/i.test(value) ? roundTo(amount * 1.60934) : amount;
    }
    return;
  }
  if (/^(fuel|fuel type|propulsion|energy|power source)$/.test(key)) {
    result.fuelType = mapFuel(value) || result.fuelType;
    if (!mapFuel(value)) addSpec();
    return;
  }
  if (/^(engine|engine capacity|engine size|displacement|motor|engine type)$/.test(key)) {
    result.engineCapacity = value;
    return;
  }
  if (/^(color|colour|exterior color|exterior colour|paint)$/.test(key)) {
    result.color = value;
    return;
  }
  if (/^condition$/.test(key)) {
    result.condition = mapCondition(value) || result.condition;
    if (!mapCondition(value)) addSpec();
    return;
  }
  if (/^(source|source country|origin|country|hub)$/.test(key)) {
    result.sourceCountry = mapSource(value) || result.sourceCountry;
    if (!mapSource(value)) addSpec();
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
