"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Slider from "./Slider";
import { REDUCED_MOTION } from "./useMedia";

const platforms = ["Grailed", "Vinted", "Poshmark", "eBay", "Mercari JP"];
const colors = ["#666c6e", "#7d7566", "#6b7467", "#5c646c", "#786a63"];
const searches = [
  {
    name: "Leather jacket",
    from: 120,
    range: 460,
    titles: ["Cropped, S", "Biker, M", "Café racer, L", "Suede collar, M", "Zip front, XL", "Boxy, L", "Slim, S", "Vintage, M"],
    shape: "M12 14L30 6h18l18 8 8 46-12 3-5-26v45H21V37l-5 26-12-3z",
    seams: "M28 7l11 20L50 7M39 27V82M39 27l-11 8-4-16M39 27l11 8 4-16M23 60l9-3M55 60l-9-3",
  },
  {
    name: "Jeans",
    from: 45,
    range: 230,
    titles: ["Straight, 30", "Wide, 32", "Slim, 31", "Washed, 33", "Raw denim, 32", "Black, 30", "Bootcut, 34", "Grey, 31"],
    shape: "M22 6h34l6 80H46L39 34l-7 52H16z",
    seams: "M20 16h38M39 16v18M24 17q0 10-6 12M54 17q0 10 6 12",
  },
  {
    name: "Boots",
    from: 70,
    range: 320,
    titles: ["Chelsea, 42", "Lace-up, 43", "Suede, 41", "Harness, 44", "Side zip, 42", "Heeled, 41", "Work, 45", "Black, 43"],
    shape: "M26 6h26l-2 42q2 10 20 14 6 3 5 14H16q-4-6 2-22z",
    seams: "M25 46h26M16 80h59M44 10v26",
  },
];
const MOST_SHOWN = 15;
const EASE = "cubic-bezier(.2,.8,.2,1)";

// Same "random" numbers every time, so the sample listings never change
const sample = (a, b) => ((a * 7919 + b * 104729 + a * b * 31) % 997) / 997;

function listingsOf(search, platform) {
  const { titles, from, range } = searches[search];
  const count = 3 + Math.floor(sample(platform + 1, search + 5) * 3);

  return Array.from({ length: count }, (_, i) => ({
    id: `${search}-${platform}-${i}`,
    search,
    platform,
    color: colors[(i + platform) % colors.length],
    title: titles[(i * 3 + platform * 2) % titles.length],
    price: Math.round(from + sample(platform * 9 + i + 2, search + 11) * range),
  }));
}

export default function OneRailMini() {
  const [search, setSearch] = useState(0);
  const [run, setRun] = useState(0);
  const [found, setFound] = useState([]);
  const [progress, setProgress] = useState([]); // per platform: { wait, count }, count is null while searching
  const [excluded, setExcluded] = useState([]);
  const [cheapestFirst, setCheapestFirst] = useState(true);
  const [maxPrice, setMaxPrice] = useState(600);
  const root = useRef(null);
  const feed = useRef(null);
  const timers = useRef([]);
  const places = useRef(new Map());

  const matches = found
    .filter((item) => !excluded.includes(item.platform) && item.price <= maxPrice)
    .sort((a, b) => (cheapestFirst ? a.price - b.price : b.price - a.price));
  const cheapest = Math.min(...matches.map((item) => item.price));
  const searching = progress.some((item) => item.count === null);

  // Each platform answers after its own delay, one listing at a time
  function startSearch(next) {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const calm = window.matchMedia(REDUCED_MOTION).matches;
    const waits = platforms.map((_, i) => (calm ? 0 : 350 + sample(i + 3, next + 2) * 1500));

    setSearch(next);
    setRun((value) => value + 1);
    setFound([]);
    setProgress(waits.map((wait) => ({ wait, count: null })));

    waits.forEach((wait, platform) => {
      const listings = listingsOf(next, platform);
      listings.forEach((listing, i) => {
        timers.current.push(setTimeout(() => {
          setFound((items) => [...items, listing]);
          if (i === listings.length - 1) {
            setProgress((items) => items.map((item, p) => (p === platform ? { ...item, count: listings.length } : item)));
          }
        }, wait + i * 110));
      });
    });
  }

  // First search starts when the preview scrolls into view
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      startSearch(0);
    }, { threshold: 0.25 });
    observer.observe(root.current);

    return () => {
      observer.disconnect();
      timers.current.forEach(clearTimeout);
    };
  }, []);

  // Cards glide from their old place to the new one, also when they are still moving
  useLayoutEffect(() => {
    const calm = window.matchMedia(REDUCED_MOTION).matches;
    const box = feed.current.getBoundingClientRect();
    const next = new Map();

    for (const card of feed.current.children) {
      const place = { x: card.offsetLeft, y: card.offsetTop };
      const old = places.current.get(card.dataset.id);
      next.set(card.dataset.id, place);
      if (calm) continue;

      if (!old) {
        card.animate([{ opacity: 0, transform: "translateY(-26px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: EASE });
      } else if (old.x !== place.x || old.y !== place.y) {
        const rect = card.getBoundingClientRect();
        const x = old.x + (rect.left - box.left - place.x) - place.x;
        const y = old.y + (rect.top - box.top - place.y) - place.y;
        card.animate([{ transform: `translate(${x}px, ${y}px)` }, { transform: "none" }], { duration: 420, easing: EASE });
      }
    }
    places.current = next;
  });

  function togglePlatform(platform) {
    setExcluded(excluded.includes(platform) ? excluded.filter((p) => p !== platform) : [...excluded, platform]);
  }

  return (
    <div ref={root} id="onerail-mini">
      <div className="search">
        <span className="muted">Search for</span>
        {searches.map((item, i) => (
          <button key={item.name} type="button" aria-pressed={i === search} onClick={() => startSearch(i)}>{item.name}</button>
        ))}
        <span className="spacer" />
        <button type="button" className="sort" onClick={() => setCheapestFirst(!cheapestFirst)}>
          {cheapestFirst ? "Lowest price first" : "Highest price first"}
        </button>
      </div>

      <div className="platforms">
        {platforms.map((name, i) => {
          const state = progress[i];
          const busy = state?.count === null;
          return (
            <button key={name} type="button" aria-pressed={!excluded.includes(i)} onClick={() => togglePlatform(i)}>
              {name}
              <small>{state && (busy ? "Searching" : `${state.count} found`)}</small>
              {busy && <i key={run} style={{ animationDuration: `${state.wait}ms` }} />}
            </button>
          );
        })}
      </div>

      <div className="feed" ref={feed}>
        {matches.slice(0, MOST_SHOWN).map((item) => (
          <div key={item.id} data-id={item.id} className={item.price === cheapest ? "listing cheapest" : "listing"}>
            <svg viewBox="0 0 78 92" aria-hidden="true">
              <path d={searches[item.search].shape} fill={item.color} />
              <path d={searches[item.search].seams} fill="none" stroke="#1c1e1f" strokeWidth="2.4" />
            </svg>
            <b>{item.price}</b>
            <span>{item.title}<br />{platforms[item.platform]}</span>
          </div>
        ))}
      </div>

      <div className="search-foot">
        <Slider id="onerail-max" label="Highest price" min={60} max={600} step={10} value={maxPrice} onChange={setMaxPrice} />
        <span role="status">
          {matches.length
            ? `${matches.length} listings, cheapest ${cheapest}`
            : searching || run === 0 ? "Searching" : "No listings under this price"}
        </span>
      </div>
    </div>
  );
}
