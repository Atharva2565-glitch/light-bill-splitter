# ⚡ Light Bill Splitter

A simple web app that splits an electricity bill fairly among shops or flats, based on each one's meter readings.

![Light Bill Splitter](docs/screenshot.png)

**Live demo:** https://atharva2565-glitch.github.io/light-bill-splitter/

## Features

- Enter the total bill amount once
- Add/remove shops or flats dynamically (with a live shop counter)
- Each shop has previous and current meter readings
- Bill is split **in proportion to units consumed**, with per-shop amount and percentage share
- Zero-unit shops are handled (closed shop = ₹0, no error)
- Friendly validation for missing/invalid readings
- **Auto-saves in your browser** (localStorage) — your entries survive a page refresh
- Reset button clears everything and starts fresh

## How it works

For every shop, units consumed = current reading − previous reading.

```
Shop share = (shop units ÷ total units) × total bill
```

Example: total bill ₹1000, Shop A used 30 units, Shop B used 70 units → A pays ₹300, B pays ₹700.

## Run locally

No build step — it's plain HTML, CSS and JavaScript:

```bash
git clone https://github.com/Atharva2565-glitch/light-bill-splitter.git
cd light-bill-splitter
# open index.html in your browser, or serve it:
python -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
index.html   # page structure
style.css    # styling
script.js    # split logic, validation, localStorage persistence
docs/        # screenshot used above
```

## Built with

HTML · CSS · Vanilla JavaScript — no dependencies.

## Author

**Atharva Suryawanshi** — BCA student, developer & AI/ML explorer
Portfolio: https://atharva2565-glitch.github.io/code-with-atharva-portfolio/

## License

MIT — see [LICENSE](LICENSE).
