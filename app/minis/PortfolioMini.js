"use client";

import { useEffect, useRef, useState } from "react";

const toHex = (color) =>
  "#" + (color.match(/\d+/g) ?? []).slice(0, 3).map((part) => Number(part).toString(16).padStart(2, "0")).join("");

function describe(element) {
  const rect = element.getBoundingClientRect();
  const style = getComputedStyle(element);
  const firstClass = element.getAttribute("class")?.split(" ")[0];
  const suffix = element.id ? `#${element.id}` : firstClass ? `.${firstClass}` : "";

  return [
    element.tagName.toLowerCase() + suffix,
    `${Math.round(rect.width)} × ${Math.round(rect.height)}`,
    `${parseFloat(style.fontSize)}px, weight ${style.fontWeight}`,
    toHex(style.color),
  ].join("\n");
}

function measurePage() {
  const height = document.documentElement.scrollHeight;
  return {
    sections: [...document.querySelectorAll("[data-map]")].map((element) => {
      const rect = element.getBoundingClientRect();
      return { element, name: element.dataset.map, top: (rect.top + window.scrollY) / height, size: rect.height / height };
    }),
    facts: [
      ["Window", `${window.innerWidth} × ${window.innerHeight}`],
      ["Page height", `${height} px`],
      ["Elements", document.querySelectorAll("body *").length],
      ["Layout", window.innerWidth > 900 ? "Two columns" : "One column"],
      ["Typeface", "Schibsted Grotesk"],
    ],
  };
}

export default function PortfolioMini() {
  const [page, setPage] = useState({ sections: [], facts: [] });
  const [inspecting, setInspecting] = useState(false);
  const [grid, setGrid] = useState(false);
  const [outlines, setOutlines] = useState(false);
  const view = useRef(null);
  const box = useRef(null);
  const tip = useRef(null);
  const inspectButton = useRef(null);

  // Page map: rebuilt when the page changes size, the frame follows the scroll position
  useEffect(() => {
    const moveView = () => {
      const height = document.documentElement.scrollHeight;
      view.current.style.top = `calc(${(window.scrollY / height) * 100}% - 2px)`;
      view.current.style.height = `${(window.innerHeight / height) * 100}%`;
    };
    const observer = new ResizeObserver(() => {
      setPage(measurePage());
      moveView();
    });
    observer.observe(document.body);
    window.addEventListener("scroll", moveView, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", moveView);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("outlines", outlines);
    return () => document.body.classList.remove("outlines");
  }, [outlines]);

  useEffect(() => {
    if (!inspecting) return;
    let pointer = null;

    const show = (element) => {
      const hide = !element || element === document.body || element === document.documentElement || element.closest(".inspect-stop");
      box.current.hidden = tip.current.hidden = Boolean(hide);
      if (hide) return;

      const rect = element.getBoundingClientRect();
      Object.assign(box.current.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });

      tip.current.textContent = describe(element);
      const { offsetWidth: width, offsetHeight: height } = tip.current;
      const left = Math.max(8, Math.min(window.innerWidth - width - 8, rect.left));
      const below = Math.min(window.innerHeight - height - 8, Math.max(8, rect.bottom + 6));
      const top = rect.top > height + 8 ? rect.top - height - 6 : below;
      Object.assign(tip.current.style, { left: `${left}px`, top: `${top}px` });
    };

    const onPointer = (event) => {
      pointer = { x: event.clientX, y: event.clientY };
      show(event.target);
    };
    const onScroll = () => show(pointer && document.elementFromPoint(pointer.x, pointer.y));
    const onFocus = (event) => show(event.target);
    const onKey = (event) => event.key === "Escape" && setInspecting(false);

    window.addEventListener("pointermove", onPointer);
    window.addEventListener("pointerdown", onPointer);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("focusin", onFocus);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("focusin", onFocus);
      window.removeEventListener("keydown", onKey);
    };
  }, [inspecting]);

  function stopInspecting() {
    setInspecting(false);
    inspectButton.current.focus({ preventScroll: true });
  }

  return (
    <div className="page-tools" id="portfolio-mini">
      <div className="page-controls">
        <div className="buttons">
          <button ref={inspectButton} type="button" aria-pressed={inspecting} onClick={() => setInspecting(!inspecting)}>Inspect</button>
          <button type="button" aria-pressed={grid} onClick={() => setGrid(!grid)}>Grid</button>
          <button type="button" aria-pressed={outlines} onClick={() => setOutlines(!outlines)}>Outlines</button>
        </div>
        <p className="muted">
          {inspecting ? "Point at or tap anything on this page. Stop with the button or Escape." : "Turn on Inspect, then point at or tap anything on this page."}
        </p>
        <dl className="page-facts">
          {page.facts.map(([label, value]) => (
            <div key={label} style={{ display: "contents" }}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="page-map" role="group" aria-label="Map of this page">
        {page.sections.map(({ element, name, top, size }) => (
          <button
            key={name}
            type="button"
            style={{ top: `${top * 100}%`, height: `max(18px, calc(${size * 100}% - 4px))` }}
            onClick={() => element.scrollIntoView({ block: "start" })}
          >
            {name}
          </button>
        ))}
        <div className="page-map-view" ref={view} />
      </div>

      {grid && (
        <div className="page-grid" aria-hidden="true">
          <div className="wrap">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</div>
        </div>
      )}
      {inspecting && (
        <>
          <div className="inspect-box" ref={box} hidden />
          <div className="inspect-tip" ref={tip} hidden />
          <button type="button" className="primary inspect-stop" onClick={stopInspecting}>Stop inspecting</button>
        </>
      )}
    </div>
  );
}
