"use client";

import { useEffect, useState } from "react";

// undefined while loading, null when the API has no data
function useStats(url) {
  const [stats, setStats] = useState();

  useEffect(() => {
    let active = true;
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .catch((error) => {
        console.error("Error:", error);
        return null;
      })
      .then((data) => active && setStats(data));
    return () => {
      active = false;
    };
  }, [url]);

  return stats;
}

// While loading, every block is empty but keeps its height, so the page doesn't jump when the data arrives
function TopThree({ title, items, withPicture, framed }) {
  return (
    <div aria-busy={!items}>
      <h4>{title}</h4>
      <ol>
        {(items ?? [{}, {}, {}]).map(({ name, detail, picture }, index) => (
          <li key={index}>
            {withPicture && (
              <i className={framed ? "framed" : undefined}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small icons from Riot and the Cover Art Archive */}
                {picture && <img src={picture} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />}
              </i>
            )}
            <span title={name}>
              {name}
              {detail && <small>{detail}</small>}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Ranked({ ranked }) {
  const hasWinrate = typeof ranked?.winrate === "number";
  return (
    <div aria-busy={!ranked}>
      <h4>Solo/Duo</h4>
      <p className="figure">
        <b>{ranked?.rank}</b>
        {ranked?.lp !== undefined && <small>{ranked.lp} LP</small>}
      </p>
      <p className="figure">
        {hasWinrate && (
          <>
            <b>{ranked.winrate}% win rate</b>
            <small>{ranked.wins} wins, {ranked.losses} losses</small>
          </>
        )}
      </p>
    </div>
  );
}

// A block is hidden when its service has no data
export default function LiveStats() {
  const music = useStats("/api/music-stats");
  const league = useStats("/api/lol-stats");
  const loading = league === undefined;
  const showRanked = loading || Boolean(league?.ranked);
  const showChampions = loading || league?.topChampions?.length > 0;
  const showLeague = showRanked || showChampions;
  if (music === null && !showLeague) return null;

  return (
    <div className="stats">
      {showLeague && (
        <section>
          <h3>League of Legends</h3>
          <div className="stats-columns">
            {showRanked && <Ranked ranked={league?.ranked} />}
            {showChampions && (
              <TopThree
                title="Most played"
                withPicture
                framed
                items={league?.topChampions.map(({ name, iconUrl }) => ({ name, picture: iconUrl }))}
              />
            )}
          </div>
          <p className="note">Live via Riot API</p>
        </section>
      )}
      {music !== null && (
        <section>
          <h3>Music</h3>
          <div className="stats-columns music">
            <TopThree
              title="Top tracks"
              withPicture
              items={music?.topTracks.map(({ name, artist, image }) => ({ name, detail: artist, picture: image }))}
            />
            <TopThree title="Top artists" items={music?.topArtists} />
          </div>
          <p className="note">{music ? `Last ${music.days} days, live` : "Live"} via ListenBrainz</p>
        </section>
      )}
    </div>
  );
}
