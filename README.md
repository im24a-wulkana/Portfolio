# aaron-wulkan.ch

Personal portfolio of Aaron Wulkan, IMS student in Zürich. One page: projects, experience, about, skills and contact. Each project comes with a small preview that can be played right on the page.

**Live:** https://www.aaron-wulkan.ch

## Stack

- Next.js 16 (App Router) and React 19, plain JavaScript
- Plain CSS, no UI library
- Hosted on Vercel, deploys from `master`

## Structure

| Path | What it is |
| --- | --- |
| `app/content.js` | All texts and links |
| `app/page.js`, `app/Project.js` | The page and the frame around each project |
| `app/minis/` | The five small previews, one component each |
| `app/LiveStats.js`, `app/api/` | League of Legends and music stats |
| `public/minis/rampaws.js` | Built file for the Rampaws preview, loaded only when it scrolls near |
| `tools/rampaws-mini/` | Source and build script of that file |

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000. Other commands: `npm run build`, `npm run lint`.

## Environment variables

All optional. Without them, the League of Legends card is hidden. Put them in `.env.local`, which is not committed. The music card reads a public ListenBrainz profile and needs no key.

| Name | Used for |
| --- | --- |
| `RIOT_API_KEY` | Riot Games API key |
| `RIOT_GAME_NAME` | Riot ID, the part before the # |
| `RIOT_TAG_LINE` | Riot ID, the part after the # |
| `RIOT_PLATFORM` | Platform routing value, for example `euw1` |
| `RIOT_CLUSTER` | Regional routing value, for example `europe` |
