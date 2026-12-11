# Critter Card Studio

A browser-based trading-card maker for **original creatures**. It works like MyPokeCard, with its own card design and types.

- **Live editor:** name, type, HP, stage (Basic / Stage 1 / Stage 2), evolves-from image, ability, two attacks with energy costs, weakness, resistance, retreat, flavor text, illustrator, number and rarity.
- **Artwork upload** with zoom and pan sliders. A placeholder critter appears when there is no image.
- **Legend cards** get a holo shine, gold frame and special rule.
- **Download as PNG** at 750 × 1050 px (2.5 × 3.5 in at 300 dpi).
- **Print** at real card size (63 × 88 mm), or print a sheet of up to 9 gallery cards.
- **Gallery** saved in the browser (localStorage), with favorites and JSON export/import to share cards.
- **Surprise me** generates a random critter.

Nine original types: Blaze 🔥, Verdant 🌿, Tide 💧, Volt ⚡, Mystic 🔮, Brawn 👊, Neutral ⭐, Umbra 🌙, Alloy ⚙️.

## Run it

It's plain HTML, CSS and JavaScript with no build step and no dependencies. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Where it lives

Hidden page on ravenracing.net at `/content/HealthCardStudio/` (not linked from the menu). Source repo: stem-computerscience/pokemon_generator.

## Files

| File | What it does |
|------|--------------|
| `index.html` | Page layout and the editor form |
| `style.css` | Site styling |
| `app.js` | Card rendering (canvas), form handling, gallery, printing |

## Ideas to extend

- Add a third attack or a "special energy" type
- Card back design and double-sided printing
- A shared online gallery (would need a backend, e.g. Firebase or Supabase)
- Translations

All creatures, types and artwork here are original. Please don't put real people on cards without their permission.
