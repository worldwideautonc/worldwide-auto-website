# World Wide Auto — Website Package

This folder is the complete World Wide Auto website, ready to put online
**for free** on Cloudflare Pages, with a simple editor (Decap CMS) so Ed can
add cars, delete cars, change prices, and change photos himself — from his
phone — without calling anybody.

Nothing in this package costs money. The only cost stays the domain name
(worldwideautonc.com at GoDaddy, about $15/year, already paid until June 2027).

---

## What is in this folder

| File / folder | What it is |
|---|---|
| `index.html` | The website itself — home page, car list, financing, sell/trade, questions, hours. |
| `cars/` | **One small file per car** (example: `2023-dodge-charger-sxt.json`). This is where the car information lives: year, make, model, trim, price, miles, down payment, photo, sold. |
| `cars-index.json` | One combined list of all cars. The website reads this file. It is made automatically by `build.js` — do not edit it by hand. |
| `build.js` | A tiny script that rebuilds `cars-index.json` from the `cars/` folder. Cloudflare Pages runs it by itself after every edit Ed publishes. (By hand: `node build.js`) |
| `images/` | Car photos. New photos Ed uploads in the editor land here too. `charger-hero.jpg` is the Charger photo used on the home page. |
| `admin/` | The editor login page (Decap CMS). `admin/index.html` is the page, `admin/config.yml` is its settings. After setup, Ed opens **worldwideautonc.com/admin** to edit cars. |
| `README.md` | This file. |

**How editing works:** Ed changes a car in the editor → the editor saves the
car's file in `cars/` → Cloudflare Pages runs `build.js` → about a minute
later the live website shows the change. No server, no monthly bill.

---

## The car rules (already followed in this package)

- **21 cars.** The 2020 Honda Civic EX is **not** in this package — that car
  is SOLD. Never advertise a sold car.
- A car with an **empty Price** shows **"Call for Price"** on the site.
  Never make up a price. Right now these 4 have no price: 2022 Hyundai
  Sonata SEL, 2020 Dodge Durango GT 2WD, 2017 Dodge Charger SXT AWD,
  2016 Chevrolet Malibu 1LT.
- Down payments are $1,599 or $1,999 and the site always shows them with
  **WAC** (with approved credit).
- When a car sells, open it in the editor and turn the **Sold** switch ON.
  The car disappears from the website. (Deleting the car in the editor also
  works.)

---

## Setup — the remaining steps (do them with Ed, one at a time)

### Step 1 — Make Ed's GitHub account (free)
1. Go to **github.com** and sign up with Ed's email
   (**worldwideea2026@gmail.com**). Ed picks the password himself and types
   it in — nobody else should know it.
2. Pick a simple user name and **write it down**. You need it in Step 2.

### Step 2 — Put this package on GitHub
1. In GitHub, create a **new repository** named exactly:
   **`worldwide-auto-website`** — set it to **Public**, create it empty.
2. Upload everything in this package folder into the repo (all files and
   folders: `index.html`, `build.js`, `cars/`, `images/`, `admin/`,
   `cars-index.json`, `README.md`). GitHub's web upload ("uploading an
   existing file") works; a helper with git can also push it.
3. Open **`admin/config.yml`** in the repo and change one line:
   `repo: your-github-name/worldwide-auto-website`
   → replace `your-github-name` with Ed's real GitHub user name from Step 1.
   Save (commit) the change.

### Step 3 — Connect Cloudflare Pages (free hosting)
1. Go to **dash.cloudflare.com** and sign up with Ed's email.
2. Go to **Workers & Pages → Create → Pages → Connect to Git**.
3. Pick the **`worldwide-auto-website`** repo.
4. Build settings — set exactly these:
   - Framework preset: **None**
   - Build command: **`node build.js`**
   - Build output directory: **`/`** (root)
5. Save and deploy. Cloudflare gives the site a free address like
   `worldwide-auto-website.pages.dev`. Open it and check: the home page
   loads, **21 cars** show, prices look right, the Charger photo shows.

### Step 4 — Turn on the editor login (/admin)
The editor needs a way for Ed to prove who he is. Pick **one**:

**Option A — Decap Turbo (easiest, free):**
1. Go to **decapcms.org/turbo** and sign up (free plan: 1 site, 1 user —
   enough for Ed).
2. Connect it to Ed's GitHub repo and follow its on-screen steps.
3. If Turbo shows a different `backend:` block for the settings file, paste
   it into `admin/config.yml` in place of the `backend:` block that is
   there now, and commit.

**Option B — GitHub OAuth (no extra service):**
1. In GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**
   for the website.
2. Decap's GitHub login needs a tiny OAuth helper service in the middle
   (a free Cloudflare Worker works — search "Decap CMS OAuth Cloudflare
   Worker" and follow that guide). This option is more technical; use
   Option A unless Turbo is unavailable.

**Test the login:** open `https://worldwide-auto-website.pages.dev/admin`
(or the real domain later), sign in as Ed, open one car, and make sure the
fields show: Year, Make, Model, Trim, Price, Miles, Down Payment, Photo,
Sold.

### Step 5 — Point the real domain at the new site (LAST step)
Do this only after Steps 1–4 work on the free `pages.dev` address.

1. In Cloudflare Pages for this project: **Custom domains → Set up a
   domain** → enter **worldwideautonc.com** (and add **www** too).
2. Cloudflare shows the exact DNS records to add. Copy them **exactly**.
3. In Ed's **GoDaddy** account (where the domain lives): **My Products →
   worldwideautonc.com → DNS**, and add/change the records exactly as
   Cloudflare showed. (If Cloudflare instead asks to change the
   nameservers, do that at GoDaddy — it is free and the domain stays Ed's.)
4. Wait for it to go live (can take a little while), then open
   **worldwideautonc.com** in Chrome and check the new site is really
   there: 21 cars, right prices, Charger photo, /admin login works.

### ⚠️ Important — read before Step 5
- **Do NOT cancel DealerCarSearch** and do not change anything on the old
  site until the new site is live on worldwideautonc.com and checked —
  cars, prices, phone, finance link, and the /admin login all working.
  The old site is Ed's only public website until that moment.
- Keep a copy of this whole package folder somewhere safe (Ed's computer).
  It is the website. If anything ever breaks, it can be re-uploaded.
- All accounts (GitHub, Cloudflare, GoDaddy) must be in **Ed's name with
  Ed's email and Ed's passwords**, typed in by Ed. Helpers get added as
  helpers — Ed stays the owner.

---

## Daily use (for Ed)

1. On your phone, open **worldwideautonc.com/admin** and sign in.
2. Tap **Cars**.
   - **Add a car:** tap **New Car**, fill the boxes, upload a photo, Publish.
   - **Change a price:** tap the car, change the Price box, Publish.
   - **Car sold:** tap the car, turn **Sold** ON, Publish. (Or Delete.)
   - **Change a photo:** tap the car, tap the Photo, upload the new one, Publish.
3. Wait about one minute. The website updates by itself.
