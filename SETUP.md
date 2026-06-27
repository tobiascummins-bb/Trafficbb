# TrafficBB — Launch Guide

Everything is built. To go live you do three things: (1) get a Google key, (2) deploy to Vercel, (3) paste the key in. ~30 minutes, no coding.

---

## What's in this folder

```
trafficbb/
├── public/
│   └── index.html        ← the whole site (design + logic + share card)
├── api/                  ← secure serverless functions (hold your key, never exposed)
│   ├── autocomplete.js   ← Barbados place search
│   ├── route.js          ← live travel time + Bajan quip + Waze link
│   ├── corridor.js       ← island roundup live states
│   └── _quips.js         ← the Hard Bajan quip engine (edit lines here)
├── vercel.json
└── package.json
```

You never edit code to launch. The key lives in Vercel as an environment variable.

---

## Step 1 — Get a Google Maps Platform API key (free)

1. Go to **https://console.cloud.google.com/** and sign in.
2. Top bar → **Create Project** → name it `trafficbb` → Create.
3. Left menu → **APIs & Services → Library**. Enable these three (search each, click Enable):
   - **Routes API**
   - **Places API (New)**
   - **Geocoding API** (safety net)
4. Left menu → **APIs & Services → Credentials → + Create Credentials → API key.** Copy the key.
5. **Restrict the key** (important — protects you from abuse/bills). Click the key:
   - **Application restrictions:** choose *None* for now (these are server-side calls; we'll lock by API). Optionally later restrict to your Vercel domain.
   - **API restrictions:** *Restrict key* → tick only Routes API, Places API (New), Geocoding API. Save.
6. **Set a budget alert:** Billing → Budgets & alerts → create a budget (e.g. USD 25/mo) so you're emailed if usage ever climbs. Google requires a billing account, but the free monthly tier covers low traffic — the alert is your seatbelt.

> Keep this key private. Don't paste it into the HTML or share it. It only ever goes into Vercel (Step 3).

---

## Step 2 — Deploy to Vercel (free)

**Easiest path (drag & drop):**
1. Zip the `trafficbb` folder.
2. Go to **https://vercel.com/**, sign up (free), → **Add New → Project → deploy**. If it asks for a Git repo, see the GitHub path below — drag-drop works best via the Vercel CLI:

**CLI path (reliable):**
1. Install Node.js (https://nodejs.org) if you don't have it.
2. In a terminal: `npm i -g vercel`
3. `cd` into the `trafficbb` folder.
4. Run `vercel` → log in → accept defaults. It deploys and gives you a live URL.

**GitHub path (best for ongoing edits):**
1. Put the `trafficbb` folder in a GitHub repo.
2. Vercel → Add New → Project → import the repo → Deploy.

---

## Step 3 — Add your key to Vercel

1. In your Vercel project → **Settings → Environment Variables.**
2. Add: **Name** `GOOGLE_MAPS_KEY`  **Value** = your key from Step 1. Save.
3. **Redeploy** (Deployments → ⋯ → Redeploy) so the key takes effect.

That's it. Visit your URL and search a real Barbados route.

---

## Step 4 — First checks (do these on day one)

- **Coverage test:** search a few real trips (Bridgetown → Holetown, anywhere → the airport). If times come back, Google has Barbados routing data — good. If routes fail, note which areas are thin.
- **Share test on a phone:** tap "Share dis card" → it should build the image and open your share sheet (WhatsApp/TikTok). On desktop it downloads the image and opens WhatsApp web.
- **Roundup:** the five corridors should fill in with live states within a few seconds.

---

## Tuning & operating

- **Edit the jokes:** open `api/_quips.js` — the FLOW / LIGHT / SLOW / JAM arrays. Add as many lines as you like; redeploy. (When Jordan or anyone gives you real lines, drop them here.)
- **Change the footer domain:** in `public/index.html` search `road.bb` and the canvas `road.bb` and swap your real domain.
- **Add/adjust roundup corridors:** in `index.html`, edit the `CORRIDORS` array (name + start/end coords).
- **Costs:** every API response is cached 60s (`s-maxage=60`), so repeated checks of the same route in the same minute don't re-bill. Keep the budget alert on.
- **Sponsored quips (later):** when you sell Tier 1, you'll add a small server step that swaps in a labelled sponsored line for on-route businesses. Built to slot into `_quips.js` + `route.js` when you're ready — ask and I'll wire it.

---

## Honest notes

- **Coverage is the one unknown** we can't verify until your key is live — Google's Barbados probe data quality determines how good the times are on minor roads. Main corridors should be solid.
- **Places Autocomplete (New)** bills per session/request; the 60s cache and short queries keep it modest, but watch the budget alert in week one.
- **WhatsApp can't take image + text in one programmatic call** — the share sheet attaches the image and you/the user keeps the caption. That's a platform limit, handled as gracefully as possible.
- The site is mobile-first (most of your traffic). It works on desktop too.
