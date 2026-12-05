# Reclaim — Cart Recovery Workspace

A table-first e-commerce operations workspace with forest-green navigation and a neutral KPI strip. A mobile-first e-commerce analytics demo using HTML5, CSS3 and Vanilla JavaScript. No dependencies or build step.

## Run locally

Open `index.html` in a browser or use VS Code Live Server. Deploy the folder as a static site.

## Features

- Responsive CSS Grid at 480, 768, 1024 and 1440px; Flexbox for component alignment.
- Reusable metric cards, progress bars, status badges and cart rows.
- Live search, device/email/cart status filters, sorting and reset.
- Calculated metrics and analytics for all records; filters affect the table and CSV only.
- Local recovery simulation and simulated email counts; browser storage and restore control.
- Persistent theme, CSV export, print styles, labelled controls and keyboard focus.

## Data and limitations

Eight original cart records are retained. Their combined value is $1,330.77, of which $129.99 is recovered and $1,200.78 is active. Average active cart is $171.54. Device counts are mobile 3, desktop 3 and tablet 2. The supplied abandonment rate of 68.5% cannot be recalculated without total checkout data. Opened/clicked counts describe carts, not individual email events. No industry benchmark is asserted. All actions are local simulations: there is no backend, real email delivery, checkout integration or live analytics. Use synthetic data for public deployment; do not publish real customer details.

## Files

- `index.html` — semantic page structure
- `style.css` — design tokens, layouts, components and media queries
- `app.js` — data, rendering, analytics and events

Validation: JavaScript syntax checked with Node. Full browser and accessibility testing has not been performed.
