"use client";

import { useEffect, useState } from "react";

// Stays null when the API has no data, so the block is hidden instead of empty
function useStats(url) {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    fetch(url)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => active && setStats(data))
      .catch((error) => console.error("Error:", error));
    return () => {
      active = false;
    };
  }, [url]);

  return stats;
}

/* eslint-disable @next/next/no-img-element -- small icons from Riot and the Cover Art Archive */
function Music({ stats }) {
  return (
    <article>
      <h3>Music</h3>
      <div className="stats-columns">
        <div>
          <h4>Top artists · {stats.days}&nbsp;days</h4>
          <ol>
            {stats.topArtists?.map((artist) => (
              <li key={artist.name}>
                <span>{artist.name}</span>
                <small>{artist.plays} plays</small>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h4>Top tracks · {stats.days}&nbsp;days</h4>
          <ol>
            {stats.topTracks?.map((track) => (
              <li key={`${track.artist}-${track.name}`}>
                {track.image ? <img src={track.image} alt="" /> : <i />}
                <span>{track.name}</span>
                <small>{track.artist}</small>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <p className="note">Live via ListenBrainz</p>
    </article>
  );
}

function League({ stats }) {
  return (
    <article>
      <h3>League of Legends</h3>
      <div className="stats-columns">
        <div>
          <b>{stats.rank}</b>
          <h4>{stats.lp !== null ? `${stats.lp} LP · Solo/Duo` : "Solo/Duo"}</h4>
        </div>
        <div>
          <b>{stats.winrate}</b>
          <h4>{stats.wins}W / {stats.losses}L</h4>
        </div>
      </div>
      {stats.topChampions?.length > 0 && (
        <>
          <h4>Most played</h4>
          <ul className="champions">
            {stats.topChampions.map((champ) => (
              <li key={champ.id}>
                {champ.iconUrl && <img src={champ.iconUrl} alt="" />}
                {champ.name}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="note">Live via Riot API</p>
    </article>
  );
}

export default function LiveStats() {
  const music = useStats("/api/music-stats");
  const league = useStats("/api/lol-stats");
  if (!music && !league) return null;

  return (
    <div className="stats">
      {music && <Music stats={music} />}
      {league && <League stats={league} />}
    </div>
  );
}
