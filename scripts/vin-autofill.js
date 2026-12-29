// World Wide Auto — VIN auto-fill (run by GitHub Actions, see
// .github/workflows/vin-autofill.yml).
//
// What it does: looks at every car file in cars/. If a car has a VIN but its
// year, make, or model is blank, it decodes the VIN with the free NHTSA VPIC
// service and fills the missing fields in. It NEVER overwrites a field that
// already has a value, and it never touches price, miles, down payment,
// photo, or the sold flag. If nothing is missing, the file is left alone,
// so running this twice changes nothing the second time (no commit loops).

const fs = require("fs");
const path = require("path");

const carsDir = path.join(__dirname, "..", "cars");
const API = "https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues";

// NHTSA returns makes in ALL CAPS ("FORD", "MERCEDES-BENZ"). The website
// shows title case ("Ford", "Mercedes-Benz"), except a few brands that are
// normally written in caps.
const KEEP_UPPER = new Set(["RAM", "GMC", "BMW", "MINI"]);
function prettyMake(raw) {
  return raw
    .trim()
    .split(/(\s+|-)/)
    .map((part) => {
      if (/^\s+$/.test(part) || part === "-") return part;
      const upper = part.toUpperCase();
      if (KEEP_UPPER.has(upper)) return upper;
      return upper.charAt(0) + upper.slice(1).toLowerCase();
    })
    .join("");
}

function isBlank(v) {
  return v === undefined || v === null || v === "" || v === 0;
}

async function decodeVin(vin) {
  const res = await fetch(`${API}/${encodeURIComponent(vin)}?format=json`);
  if (!res.ok) throw new Error(`NHTSA HTTP ${res.status}`);
  const data = await res.json();
  const r = data && data.Results && data.Results[0];
  if (!r) throw new Error("NHTSA returned no result");
  return r;
}

async function main() {
  const files = fs
    .readdirSync(carsDir)
    .filter((f) => f.toLowerCase().endsWith(".json"))
    .sort();

  let changedCount = 0;

  for (const file of files) {
    const filePath = path.join(carsDir, file);
    let car;
    try {
      car = JSON.parse(fs.readFileSync(filePath, "utf8"));
    } catch (err) {
      console.log(`${file}: skipped (not valid JSON: ${err.message})`);
      continue;
    }

    const vin = typeof car.vin === "string" ? car.vin.trim().toUpperCase() : "";
    if (!vin) {
      console.log(`${file}: skipped (no VIN)`);
      continue;
    }
    if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(vin)) {
      console.log(`${file}: skipped (VIN "${vin}" is not a standard 17-character VIN)`);
      continue;
    }

    const missing = ["year", "make", "model"].filter((k) => isBlank(car[k]));
    if (missing.length === 0) {
      console.log(`${file}: OK (year/make/model already filled)`);
      continue;
    }

    let decoded;
    try {
      decoded = await decodeVin(vin);
    } catch (err) {
      console.log(`${file}: decode failed for VIN ${vin} (${err.message}) — left unchanged`);
      continue;
    }

    const before = JSON.stringify(car);

    if (isBlank(car.year) && decoded.ModelYear) {
      const y = parseInt(decoded.ModelYear, 10);
      if (Number.isFinite(y)) car.year = y;
    }
    if (isBlank(car.make) && decoded.Make) car.make = prettyMake(decoded.Make);
    if (isBlank(car.model) && decoded.Model) car.model = String(decoded.Model).trim();
    // Trim is a bonus: fill it only when the file has none and NHTSA knows it.
    if (isBlank(car.trim) && decoded.Trim) car.trim = String(decoded.Trim).trim();

    if (JSON.stringify(car) !== before) {
      // Keep the same field order as the other car files.
      const ORDER = ["year", "make", "model", "trim", "vin", "price", "miles", "down", "photo", "sold"];
      const ordered = {};
      for (const k of ORDER) if (k in car) ordered[k] = car[k];
      for (const k of Object.keys(car)) if (!(k in ordered)) ordered[k] = car[k];
      fs.writeFileSync(filePath, JSON.stringify(ordered, null, 2) + "\n");
      changedCount += 1;
      console.log(
        `${file}: filled from VIN ${vin} -> year=${car.year} make=${car.make} model=${car.model}` +
          (car.trim ? ` trim=${car.trim}` : "")
      );
    } else {
      console.log(`${file}: NHTSA had nothing new for VIN ${vin} — left unchanged`);
    }
  }

  console.log(`Done. ${changedCount} file(s) updated.`);
}

main().catch((err) => {
  console.error(`vin-autofill failed: ${err.message}`);
  process.exit(1);
});
