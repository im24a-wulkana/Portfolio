"use client";

import { useEffect } from "react";

// Same condition as the one-section-per-screen layout in globals.css
const ONE_PER_SCREEN = "(min-width: 1100px) and (min-height: 600px)";
const MOVE_TIME = 650;

const average = (numbers) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

// The browser snaps to sections by itself, but springs back after a single step of a mouse wheel.
// Here one step of the wheel or one swipe on a trackpad moves exactly one section.
export default function SectionScroll() {
  useEffect(() => {
    const wide = window.matchMedia(ONE_PER_SCREEN);
    let target = null;
    let movedAt = 0;
    let lastAt = 0;
    let sizes = [];
    let sum = 0;
    let swiped = false;

    const onWheel = (event) => {
      if (!wide.matches || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      // The mouse belongs to the game during a fight
      if (document.pointerLockElement) return event.preventDefault();

      // When the swipe happened, not when the page got to it: loading the game can hold the page up
      const now = event.timeStamp;
      const down = event.deltaY > 0;
      const size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 33 : 1);
      const moving = now - movedAt < MOVE_TIME;
      const sections = [...document.querySelectorAll("[data-map]")];
      const closest = sections.findLastIndex((section) => section.getBoundingClientRect().top <= window.innerHeight / 2);
      const current = moving && target !== null ? target : closest;

      // A section taller than the screen scrolls normally until its end
      const rect = sections[current].getBoundingClientRect();
      if (!moving && (down ? rect.bottom > window.innerHeight + 1 && rect.height > window.innerHeight + 1 : rect.top < -1)) return;
      event.preventDefault();

      // A trackpad keeps sending smaller and smaller steps after a swipe, those don't count again.
      // A new swipe shows as a pause before it or as steps that clearly grow, a mouse wheel as full steps.
      if (now - lastAt > 150) {
        sizes = [];
        sum = 0;
        swiped = false;
      }
      lastAt = now;
      sum += size;
      sizes = [...sizes, size].slice(-10);
      const fullStep = size >= 50 && event.wheelDelta % 120 === 0;
      const growing = sizes.length === 10 && average(sizes.slice(5)) > average(sizes.slice(0, 5)) * 1.5;
      if (moving || sum < 20 || (swiped && !fullStep && !growing)) return;

      const next = current + (down ? 1 : -1);
      if (!sections[next]) return;
      target = next;
      movedAt = now;
      sum = 0;
      sizes = [];
      swiped = true;
      sections[next].scrollIntoView();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    return () => window.removeEventListener("wheel", onWheel);
  }, []);

  return null;
}
