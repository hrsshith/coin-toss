# Aurum — Premium Coin Toss

A luxurious, production-ready coin toss experience built with pure HTML, CSS, and Vanilla JavaScript. No frameworks. No dependencies. Just craft.

**Designed by Harshith Raghavendra**

---

## ✨ Highlights

- Cinematic intro with blur fade, animated logo and elegant entrance.
- Glassmorphism, animated aurora gradients, floating particles, ambient glow.
- 9 premium coin skins + custom uploaded coin (Gold, Silver, Bronze, Bitcoin, Dollar, Euro, Diamond, Neon, Galaxy).
- Realistic 3D coin flip with motion blur, perspective, bounce, glow, sound, vibration and particle burst.
- Live statistics with animated counters, win ratio bar, cumulative heads-percentage trend chart.
- Last-100-flip history with search, filter, sort, export, clear.
- 11 unlockable achievements with confetti popups.
- Challenge modes: Best of 3/5/7, Tournament, Speed (30s), Infinite, Survival, Multiplayer (pass-and-play).
- Decision mode: Yes/No, Go/Don't Go, Accept/Reject, True/False, Buy/Skip, Study/Relax, Custom.
- Themes (Light, Dark, Midnight), 6 accent colors, 3 backgrounds, 3 card styles, 3 fonts.
- Daily streak rewards, Lucky Coin, Share, Reset, Install (PWA), Offline (Service Worker).
- 120 FPS smooth animations, mobile-first responsive, keyboard shortcuts.

## ⌨️ Shortcuts

| Key       | Action |
|-----------|--------|
| `Space`   | Flip coin |
| `L`       | Lucky coin |
| `T`       | Cycle theme |
| `1`–`6`   | Switch tabs |

## 📁 Files

- `index.html` — markup
- `style.css` — design system
- `script.js` — app logic
- `manifest.json` — PWA manifest
- `sw.js` — service worker
- `README.md` — this file

## 🚀 Run

Serve the folder over HTTPS (or `localhost`) for full PWA behavior:

```bash
npx serve .
```

Then visit the printed URL.

## 📦 Storage

Everything (settings, theme, stats, history, achievements, daily streak, custom coin) is persisted in `localStorage` under the key `aurum.coin.v1`.

## 📄 License

MIT © Harshith Raghavendra
