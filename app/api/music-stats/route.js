// Refresh every 5 minutes
export const revalidate = 300;

const API_ROOT = "https://ws.audioscrobbler.com/2.0/";

async function lastfm(method, params) {
  const url = new URL(API_ROOT);
  url.searchParams.set("method", method);
  url.searchParams.set("api_key", process.env.LASTFM_API_KEY);
  url.searchParams.set("format", "json");
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }

  const res = await fetch(url, { next: { revalidate: 300 } });

  // Last.fm explains failures in the body (e.g. error 10 "Invalid API key"),
  // even on non-2xx responses, so read it before deciding what went wrong.
  const data = await res.json().catch(() => null);
  if (!res.ok || data?.error) {
    const reason = data?.error ? `error ${data.error}: ${data.message}` : "no error details in response";
    throw new Error(`${method} failed (HTTP ${res.status}), ${reason}`);
  }
  return data;
}

// gettoptracks only returns placeholder art, so pull real album art per track.
// Returns null when Last.fm has no artwork or serves its grey placeholder.
const PLACEHOLDER = "2a96cbd8b46e442fc41c2b86b821562f";

function extractArt(data) {
  const images = data.track?.album?.image ?? data.track?.image ?? [];
  for (let i = images.length - 1; i >= 0; i--) {
    const url = images[i]["#text"];
    if (url && !url.includes(PLACEHOLDER)) return url;
  }
  return null;
}

async function getAlbumArt(artist, track) {
  try {
    const art = extractArt(await lastfm("track.getInfo", { artist, track }));
    if (art) return art;

    // Last.fm indexes "Song (feat. X)" separately from "Song", and the featured
    // variant often has no album linked. Retry with the suffix stripped.
    const base = track.replace(/\s*[([]\s*(feat|ft|with)[.\s][^)\]]*[)\]]\s*$/i, "").trim();
    if (base && base !== track) {
      return extractArt(await lastfm("track.getInfo", { artist, track: base }));
    }
  } catch (error) {
    console.error(`Album art lookup failed for ${artist} - ${track}:`, error.message);
  }
  return null;
}

export async function GET() {
  try {
    const user = process.env.LASTFM_USERNAME;

    if (!process.env.LASTFM_API_KEY || !user) {
      console.error("Missing Last.fm environment variables");
      return Response.json({ error: "Server configuration error" }, { status: 500 });
    }

    const [artistData, trackData] = await Promise.all([
      lastfm("user.gettopartists", { user, period: "7day", limit: 3 }),
      lastfm("user.gettoptracks", { user, period: "7day", limit: 3 }),
    ]);

    const topArtists = (artistData.topartists?.artist ?? []).map((a) => ({
      name: a.name,
      plays: Number(a.playcount),
      url: a.url,
    }));

    const topTracks = await Promise.all(
      (trackData.toptracks?.track ?? []).map(async (t) => {
        const artist = t.artist?.name ?? "";
        return {
          name: t.name,
          artist,
          plays: Number(t.playcount),
          image: await getAlbumArt(artist, t.name),
          url: t.url,
        };
      })
    );

    return Response.json({ topArtists, topTracks });
  } catch (error) {
    console.error("Error fetching music stats:", error);
    return Response.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
