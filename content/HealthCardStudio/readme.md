# Health Card Studio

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

## Teacher dashboard (hidden)

`teacher.html` in this folder (https://ravenracing.net/content/HealthCardStudio/teacher.html). It isn't linked from anywhere and is marked `noindex`.

Students click **Turn in to teacher**, type their name and period, and add an optional note. On the dashboard you can:

- see counts (cards turned in, students, last 7 days, cards needing feedback)
- filter by period, creature type, starred or needs-feedback, and search by student or card name
- open any card to see all of its details, write feedback, star it, download the image, or delete it
- export a CSV for your gradebook and print the shown cards at real card size

If a student turns in the same card again, the new version replaces the old one. Changing the card keeps its feedback.

### Cloudflare (recommended)

The `cloudflare/` folder holds a small Worker plus a D1 database that collects cards. It's free on Cloudflare's free plan, needs no Google setup, and keeps the full-size card image.

From the `cloudflare/` folder on a computer with Node.js:

```bash
npx wrangler login
npx wrangler d1 create health-card-studio     # paste the database_id into wrangler.toml
npx wrangler secret put TEACHER_KEY           # type your teacher key (6+ characters)
npx wrangler deploy                           # prints https://health-card-studio.<you>.workers.dev
```

Paste that URL into `apiUrl` in `config.js`, then commit and push. The Worker creates its tables on first use. Only ravenracing.net (and localhost) may call it. Each computer can turn in up to 30 cards per 10 minutes.

### Without a server (works now)

If `apiUrl` and `sheetUrl` in `config.js` are both empty, **Turn in** downloads a small `.json` file. Students upload it to your assignment. Drop those files onto the dashboard's "Add turn-in files" box. They and your feedback are kept in that browser only.

### Or: a Google Sheet (used only if `apiUrl` is empty)

1. Create a new Google Sheet, e.g. "Health Card Studio Turn-ins".
2. **Extensions → Apps Script.** Delete what's there and paste in all of `apps-script/Code.gs`.
3. Change `const TEACHER_KEY = '...'` to a secret only you know. Save.
4. **Deploy → New deployment →** gear → **Web app**. *Execute as:* **Me**, *Who has access:* **Anyone**. Deploy and approve (choose *Advanced → Go to project* at Google's warning).
5. Copy the **Web app URL** (ends in `/exec`) into `sheetUrl` in `config.js`. Commit and push.
6. Open `teacher.html`, enter your key, and click **Load class**.

If you edit `Code.gs` later, use **Deploy → Manage deployments → Edit → New version** so the URL stays the same.

**What's stored:** the name as typed, period, optional note, the card's text fields, a small JPEG of the card (under 50 KB so it fits in one cell), the time, and your feedback and star. Only the teacher key can read the cards. Anyone with the web app URL could send a card in, so treat it like an assignment drop box, not a gradebook of record.
