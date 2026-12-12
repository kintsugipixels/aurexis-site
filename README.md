# AUREXIS — Official Website & Electronic Press Kit

Official music hub, visual archive, lore, creator & AI disclosure, and downloadable Electronic Press Kit for **Aurexis** (8-Bit Trap / Glitch Kintsugi).

## Quick Customization
- **Streaming & Social Links:** Update the `href` values in `index.html` (search for `data-toast` to find every placeholder link).
- **Forms (Formspree or Web3Forms):** Paste your Formspree endpoint URL or Web3Forms access key into `FORM_CONFIG` at the top of `app.js`.
- **Tracks & Audio:** Update the `TRACKS` array in `app.js` with your final track titles, BPM, durations, and audio files.
- **Press Kit:** Edit `press-kit/AUREXIS-ONE-SHEET.html` and `press-kit/AUREXIS-BIO-AND-FACTS.md`, then re-zip `press-kit/` to `assets/AUREXIS-EPK.zip`.

## Deploying on GitHub Pages
1. Create a public repository on GitHub (e.g. `aurexis`).
2. Push this folder to the `main` branch.
3. In your GitHub repo, open **Settings → Pages**, set **Source** to **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
