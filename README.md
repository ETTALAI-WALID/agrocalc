# 🌾 AgroCalc

Simple agronomy calculators that run in any web browser — no installation, no internet, no dependencies.

## Calculators

| Tool | What it answers | Formula |
|---|---|---|
| **Fertilizer** | How many kg of product (and bags) to apply a nutrient rate? | product (kg/ha) = target (kg/ha) × 100 / grade (%) |
| **Seeding rate** | How much seed to reach a target plant stand? | kg/ha = plants/m² ÷ (germination × emergence) × TKW (g) / 100 |
| **Irrigation** | How much water to apply? (FAO-56) | ETc = ET₀ × Kc · net = ETc − effective rain · gross = net / efficiency · 1 mm = 10 m³/ha |
| **Yield estimate** | Expected cereal yield from field counts | t/ha = ears/m² × grains/ear × TKW (g) / 100 000 |

Includes presets for common fertilizers (urea, DAP, MAP, MOP, NPK 15-15-15…) and FAO-56 crop coefficients (wheat, maize, potato, tomato, olive…).

## How to use

1. Download or clone this repository.
2. Open `index.html` in your browser (double-click it).

That's it. Results update as you type.

### Put it online for free (GitHub Pages)

In the repository: **Settings → Pages → Source: Deploy from a branch → `main` / root → Save**.
After a minute the app is live at `https://<your-username>.github.io/agrocalc/`.

## Run the tests

Requires [Node.js](https://nodejs.org):

```bash
node test.js
```

## Project structure

```
index.html   page layout
style.css    styling
calc.js      agronomy formulas (usable in browser and Node.js)
app.js       connects the forms to the formulas
test.js      tests for the formulas
```

## Disclaimer

Results are estimates for planning purposes. Always adjust to soil analysis, local conditions and agronomic advice.

## License

MIT
