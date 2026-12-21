# Spin the Wheel (React + Vite)

Prizes: 6 slices of ₱20, 4 of ₱10, 2 of ₱100, 1 of ₱1000.

## Run

    npm install
    npm run dev

Then open the URL shown (usually http://localhost:5173).

## Build

    npm run build

## Odds

The result is picked by `WEIGHTS` in `src/config.js` (percent per prize, must
total 100), not by how many slices a prize has. Current odds: ₱10 39.99992%,
₱20 59.99988%, ₱100 0.0001%, ₱1000 0.0001%. The page shows these odds in a table.
If you use this for real money, tell players the real odds and check local
gambling rules.

## Change prizes

Edit `src/config.js`. `PRIZES` is the slice count per prize and `ORDER` is the
layout around the wheel. The two must match or the app throws an error.
