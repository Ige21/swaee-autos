# Swaae Autos — website concept

React + Vite proposal site for [@swaae.autos](https://www.tiktok.com/@swaae.autos).

## Run it

```bash
npm install      # first time only
npm run dev      # opens on http://localhost:5173
npm run build    # production build → dist/
```

## Project structure

```
src/
  main.jsx, App.jsx        app entry + routes (/ and /showroom)
  styles/global.css        colours, fonts, shared buttons & type
  data/
    business.js            phone, WhatsApp, email, TikTok  ← edit contact details here
    showroom.js            brands → models → years & specs  ← edit the showroom here
    home.js                home page content (hero photos, colours, services, lot…)
  pages/                   Home.jsx, Showroom.jsx (+ .css)
  sections/                each home-page section as its own .jsx + .css
  components/              Nav, Loader, Footer, ModelCard, ModelModal… (+ .css)
  three/                   WebGL: PhotoStage (photo effects), Globe, shaders
  audio/engine.js          engine start / rev sounds (Web Audio)
  hooks/, lib/             small helpers
public/
  images/                  stock photos (Unsplash / Pexels licence)
  sounds/                  optional real engine .mp3s (see README.txt inside)
```

## Notes

- **Photos** are free stock images (Unsplash / Pexels licences allow commercial use). Swap them for Swaae's own photos when you can: replace files in `public/images/` or change the paths in `src/data/`.
- **Sound** is synthesised live in the browser. Add `public/sounds/engine-start.mp3` and `rev.mp3` to use real recordings.
- **Specs** in the showroom are typical figures per model range. Confirm with the owner before going live.
- **Deploy**: Netlify or Vercel. Build command `npm run build`, output `dist`. `public/_redirects` makes `/showroom` work on Netlify.
