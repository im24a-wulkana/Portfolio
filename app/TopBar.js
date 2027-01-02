"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { nav, profile } from "./content";

function onScroll(callback) {
  window.addEventListener("scroll", callback, { passive: true });
  window.addEventListener("resize", callback);
  return () => {
    window.removeEventListener("scroll", callback);
    window.removeEventListener("resize", callback);
  };
}

// The link of the section in the middle of the screen, none on the start page
function findCurrent() {
  const middle = window.innerHeight / 2;
  return [...nav.map((item) => item.href), "#contact"].find((href) => {
    const rect = document.querySelector(href).getBoundingClientRect();
    return rect.top <= middle && rect.bottom > middle;
  }) ?? "";
}

// Spans the page at the top and squeezes into a floating bar after scrolling down
export default function TopBar() {
  const scrolled = useSyncExternalStore(onScroll, () => window.scrollY > 24, () => false);
  const current = useSyncExternalStore(onScroll, findCurrent, () => "");
  const [open, setOpen] = useState(false);
  const bar = useRef(null);
  const menuButton = useRef(null);

  // The menu only exists on narrow screens. Escape or a press outside closes it.
  useEffect(() => {
    if (!open) return;
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current.focus();
    };
    const onPress = (event) => {
      if (!bar.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
    };
  }, [open]);

  const close = () => setOpen(false);
  const mark = (href) => (href === current ? "true" : undefined);

  return (
    <nav className={scrolled || open ? "top-bar squeezed" : "top-bar"} aria-label="Primary" ref={bar}>
      <a className="top-bar-logo" href="#profile" aria-label={`${profile.name}, to the top`} onClick={close}>aw</a>
      <div className={open ? "top-bar-links open" : "top-bar-links"} id="top-bar-links">
        {nav.map((item) => (
          <a key={item.href} href={item.href} aria-current={mark(item.href)} onClick={close}>{item.label}<small>{item.hint}</small></a>
        ))}
      </div>
      <button className="top-bar-menu" type="button" ref={menuButton} aria-label="Menu" aria-expanded={open} aria-controls="top-bar-links" onClick={() => setOpen(!open)}>
        <span /><span />
      </button>
      <a className="email-button" href="#contact" aria-current={mark("#contact")} onClick={close}>Contact</a>
    </nav>
  );
}
