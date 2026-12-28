// Refresh every 5 minutes
export const revalidate = 300;

// Public ListenBrainz profile, readable without an API key
const LISTENS_URL = "https://api.listenbrainz.org/1/user/fruit/listens";
const PAGE_SIZE = 500;
const MAX_PAGES = 8;
const DAY = 24 * 60 * 60;

// Newest listens first, going back to the given time
async function getListens(since) {
  const listens = [];
  let before;

  for (let page = 0; page < MAX_PAGES; page++) {
    const url = new URL(LISTENS_URL);
    url.searchParams.set("count", PAGE_SIZE);
    if (before) url.searchParams.set("max_ts", before);

    const res = await fetch(url, { next: { revalidate: 300 }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`ListenBrainz failed (HTTP ${res.status})`);

    const batch = (await res.json()).payload.listens;
    listens.push(...batch.filter((listen) => listen.listened_at >= since));
    before = batch.at(-1)?.listened_at;
    if (batch.length < PAGE_SIZE || before < since) break;
  }
  return listens;
}

// ListenBrainz matches most listens to the MusicBrainz database, which has the clean names and cover art
function describe({ track_metadata: data }) {
  const match = data.mbid_mapping;
  const artist = match?.artists?.[0]?.artist_credit_name ?? data.artist_name;
  return {
    artist,
    name: match?.recording_name ?? data.track_name,
    image: match?.caa_id ? `https://coverartarchive.org/release/${match.caa_release_mbid}/${match.caa_id}-250.jpg` : null,
  };
}

function topThree(items, getKey) {
  const counts = new Map();
  for (const item of items) {
    const key = getKey(item).toLowerCase();
    const entry = counts.get(key) ?? { ...item, plays: 0 };
    entry.plays++;
    entry.image ??= item.image;
    counts.set(key, entry);
  }
  return [...counts.values()].sort((a, b) => b.plays - a.plays).slice(0, 3);
}

export async function GET() {
  try {
    const now = Math.floor(Date.now() / 1000);
    const month = await getListens(now - 30 * DAY);
    const week = month.filter((listen) => listen.listened_at >= now - 7 * DAY);

    // Quiet week: show the last 30 days instead of an empty card
    const days = week.length ? 7 : 30;
    const tracks = (week.length ? week : month).map(describe);
    if (!tracks.length) return Response.json({ error: "No recent listens" }, { status: 404 });

    return Response.json({
      days,
      topArtists: topThree(tracks, (track) => track.artist).map(({ artist }) => ({ name: artist })),
      topTracks: topThree(tracks, (track) => `${track.artist}|${track.name}`).map(({ artist, name, image }) => ({ artist, name, image })),
    });
  } catch (error) {
    console.error("Error fetching music stats:", error);
    return Response.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
