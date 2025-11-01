# Seating Plan Click-Map (Prototype)

This small web app overlays invisible circular hotspots on top of the provided floorplan image. Clicking a table opens a modal showing **12 fake names** for now.

## Files
- `index.html` — markup and modal container
- `styles.css` — layout, responsive image, hotspots, modal styles
- `script.js` — click handlers and simple name generator
- `assets/floorplan.jpg` — your provided image

## How to use
1. Unzip the folder.
2. Open `index.html` in your browser.
3. Click any table to see a list of 12 placeholder names.

> Hotspot positions use **percentages** so they stay roughly aligned on various screen sizes. If you want to fine‑tune, adjust the inline `top`/`left` style values on each `.hotspot` in `index.html`.
