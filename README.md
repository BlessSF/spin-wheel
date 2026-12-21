# Spin the Wheel (React + Vite)

A prize wheel with money pictures on the slices and a Settings page.

## Run

    npm install
    npm run dev

Then open the URL shown (usually http://localhost:5173).

## Build

    npm run build

## Settings page

Open the Settings tab to change, per prize:

- Amount in pesos
- Chance in percent: the real chance of winning. All chances must add up to 100%.
- Slices: how many slices the prize gets on the wheel. This only changes how the wheel looks.
- Color
- Picture: upload your own image of the money. Without one, a drawn bill is used.

Settings are saved in the browser (localStorage), so they stay after a refresh on the same
browser. Saving resets the spin history. The wheel page always shows the real chances.
If you use this for real money, tell players the real odds and check local gambling rules.

## Defaults

Edit `src/defaults.js` to change the starting prizes.