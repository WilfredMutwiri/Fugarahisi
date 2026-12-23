# FugaRahisi — livestock management for Kenyan farmers

*Fuga rahisi* — "rear livestock easily". One app for a farmer to keep animal records, stay on top of
health and breeding, track milk, eggs and money, and reach vets and buyers. English and Kiswahili.

**Status:** clickable prototype for presenting to partners and investors. Frontend only, with dummy
data; nothing is sent to a server. Works on phones and desktops.

## Run it

Needs Node.js 20 or newer.

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173 (also reachable from a phone on the same Wi-Fi)
```

Log in with any phone number and any 4-digit code.

| Command | Does |
|---|---|
| `npm run dev` | Development server with hot reload |
| `npm run build` | Type-check and build to `frontend/dist/` |
| `npm run preview` | Serve the built app locally |
| `npm run lint` | Lint with oxlint |

## What's in the demo

| Screen | Shows |
|---|---|
| Home | Herd totals, milk today, overdue tasks, monthly profit, milk trend, quick actions |
| Animals | Cattle, goats, sheep, pigs, poultry flocks, rabbits; per-animal health, breeding and production |
| Health | Vaccination / deworming / breeding reminders (SMS in the real product) |
| Production | Milk per cow (morning/evening), egg counts and laying rate |
| Vets | KVB-verified vets, booking, simulated M-Pesa STK push |
| Market | Listings, buyer requests from co-ops/hotels, "my listings" |
| Finance | Income vs expenses, expense breakdown, transactions |
| Profile | Farm details, language, SMS reminders |

### Before a presentation

Changes made during a demo are saved in the browser (localStorage, keys starting `fugarahisi-`).
To start fresh, clear the site's data: in Chrome, open DevTools → *Application* → *Storage* →
*Clear site data*, or use a private window. The demo data is generated the same way every time.

Saved data from the app's earlier working names (MifugoHub, Malisho, Kundi) is moved over
automatically on first load (`frontend/src/lib/migrateStorage.ts`).

## Brand

- **Name:** FugaRahisi. Always written in full: two other livestock apps are already called "Fuga".
  Before launch, run a KIPI trademark search and check the domain and app-store names.
- **Logo:** a custom wordmark, not an icon. The letters are Plus Jakarta Sans ExtraBold drawn as outlines,
  with the "u" reshaped into upswept cattle horns. "fuga" is dark green, "rahisi" lighter
  (white and lime on dark backgrounds). The horned "u" on its own is the app tile and favicon.
  Code: `frontend/src/components/Brand.tsx`, `frontend/public/favicon.svg`.
- **Rules:** livestock only, with no leaves or plant imagery; keep the mark typographic rather than icon-like.

## Design

- Deep forest green + lime accent on warm cream; Plus Jakarta Sans (bundled, works offline).
- Font Awesome (free, solid) icons in the interface, always paired with a text label.
- Real, public-domain animal photos (research shows lifelike images help low-literacy users more than abstract icons).
- Large touch targets (44px+), one main action per card, high contrast for outdoor reading.
- Mobile-first: bottom navigation on phones, a sidebar and top bar on desktop. Checked down to 360px wide
  in both languages.
- Colour carries meaning only: red = needs attention, amber = due soon, violet = breeding, green = good/income.
- Text meets WCAG AA (4.5:1). Chart colours live in `frontend/src/lib/chart.tsx`; multi-series pairs were
  checked for colour-blind separation. Each expense category keeps a fixed colour.

### Photos and video

Photos live in `frontend/public/images/` (WebP, ~2.3 MB total). **Every photo and the video is public domain
or CC0** (Wikimedia Commons, each checked as "attribution not required"), so no on-screen credits are needed.
Sources are recorded in `frontend/src/data/photoCredits.json`. Keep to PD/CC0 if you add media, or add a
credits screen.

The login screen plays a 12-second muted loop (`frontend/public/video/`, ~0.9 MB, a Montbéliarde herd by
Benoît Prieur, CC0). `BackgroundVideo.tsx` shows the still frame first and only fetches the clip after it
has loaded, fading it in once the browser can play it through. It is skipped on data-saver, 2G/3G and
reduced-motion, and it pauses when the tab is hidden.

## Tech stack

React 19 + TypeScript, Vite 8, Tailwind CSS 4, React Router 7, i18next (English/Kiswahili, remembers the
choice), Recharts, Font Awesome. Pages are lazy-loaded to keep the first load small.

## Structure

```
frontend/
  public/        images/, video/, favicon.svg
  src/
    data/        types.ts (the future API shape), mock.ts (dummy data), photoCredits.json
    store/       AppStore.tsx — state + actions; swap these for API calls later
    i18n/        index.ts, locales/en.json and locales/sw.json
    lib/         format.ts (money, dates), chart.tsx, migrateStorage.ts
    components/  UI kit, layout, brand, forms, background video
    pages/       one file per screen
```

## Next steps

- Have a native Kiswahili speaker with a farming background review `sw.json`.
- Django + DRF backend matching `data/types.ts` (planned in `backend/`); replace store actions with API calls.
- PWA (offline + install to home screen), Africa's Talking SMS/OTP, M-Pesa Daraja.
- Trademark search and domain registration for the name.
