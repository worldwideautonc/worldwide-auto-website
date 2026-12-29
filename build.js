// World Wide Auto — tiny build script (Node.js, no extra packages needed).
//
// What it does: reads every car file in the cars/ folder and writes one
// combined file, cars-index.json, that the website (index.html) loads.
// Cloudflare Pages runs this script automatically every time a change is
// published from the /admin editor (Decap CMS), so the site always matches
// the car files. You can also run it by hand:  node build.js
//
// Sold cars stay in the list with "sold": true — the website hides them.

const fs = require("fs");
const path = require("path");

const carsDir = path.join(__dirname, "cars");
const outFile = path.join(__dirname, "cars-index.json");

const files = fs
  .readdirSync(carsDir)
  .filter((f) => f.toLowerCase().endsWith(".json"))
  .sort();

const cars = [];
for (const file of files) {
  try {
    const car = JSON.parse(fs.readFileSync(path.join(carsDir, file), "utf8"));
    car.file = file;
    cars.push(car);
  } catch (err) {
    console.error(`Skipping ${file}: not valid JSON (${err.message})`);
  }
}

// Newest year first, then lowest miles. "Call for Price" cars (price: null)
// sort by year/miles with the rest; they are never given a made-up price.
cars.sort((a, b) => b.year - a.year || a.miles - b.miles);

fs.writeFileSync(outFile, JSON.stringify(cars, null, 2) + "\n");
const forSale = cars.filter((c) => !c.sold).length;
console.log(`cars-index.json written: ${cars.length} cars (${forSale} for sale, ${cars.length - forSale} sold/hidden).`);
