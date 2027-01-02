"use client";

import { useEffect } from "react";

// Same condition as the one-section-per-screen layout in globals.css
const ONE_PER_SCREEN = "(min-width: 1100px) and (min-height: 600px)";
const SPEED = 8; // Higher is faster, at 8 a section takes about three quarters of a second
const SWIPE = 140; // How far to swipe before the page moves on
const FOLLOW = 0.45; // How much the page follows the fingers before that
const SWIPE_BACK = 40; // How far to swipe the other way to turn around
const PAUSE = 160; // Time without a step that ends a swipe
const MOVE_TIME = 550; // Steps in the same direction don't count again during this time

const average = (numbers) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length;

// Moves the page like a soft spring: it starts and stops gently and can change its goal on the way
function createGlide() {
  const page = document.documentElement;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0;
  let goal = 0;
  let position = 0;
  let velocity = 0;
  let last = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    velocity = 0;
    page.style.scrollSnapType = "";
  }

  function step(time) {
    const seconds = Math.max(0, Math.min(0.032, (time - last) / 1000));
    last = time;
    const distance = position - goal;
    const pull = (velocity + SPEED * distance) * seconds;
    const fade = Math.exp(-SPEED * seconds);
    position = goal + (distance + pull) * fade;
    velocity = (velocity - SPEED * pull) * fade;

    const arrived = Math.abs(position - goal) < 0.5 && Math.abs(velocity) < 10;
    window.scrollTo({ top: arrived ? goal : position, behavior: "instant" });
    if (arrived) stop();
    else frame = requestAnimationFrame(step);
  }

  function glideTo(top) {
    goal = Math.max(0, Math.min(top, page.scrollHeight - window.innerHeight));
    if (calm.matches) return window.scrollTo({ top: goal, behavior: "instant" });
    if (frame) return;
    // Snapping would pull against the movement
    page.style.scrollSnapType = "none";
    position = window.scrollY;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }

  return { glideTo, stop };
}

// The browser snaps to sections by itself, but springs back after a single step of a mouse wheel.
// Here one step of the wheel or one swipe on a trackpad moves exactly one section.
export default function SectionScroll() {
  useEffect(() => {
    const wide = window.matchMedia(ONE_PER_SCREEN);
    const { glideTo, stop } = createGlide();
    let target = null;
    let movedAt = -Infinity;
    let lastAt = 0;
    let direction = 0;
    let swiped = false;
    let sizes = [];
    let sum = 0;
    let back = 0;
    let settle;

    const onWheel = (event) => {
      if (!wide.matches || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      // The mouse belongs to the game during a fight
      if (document.pointerLockElement) return event.preventDefault();

      // When the swipe happened, not when the page got to it: loading the game can hold the page up
      const now = event.timeStamp;
      const delta = event.deltaY * (event.deltaMode === 1 ? 33 : 1);
      const size = Math.abs(delta);
      const way = Math.sign(delta);
      const moving = now - movedAt < MOVE_TIME;
      const sections = [...document.querySelectorAll("[data-map]")];
      const topOf = (index) => sections[index].getBoundingClientRect().top + window.scrollY;
      const closest = sections.findLastIndex((section) => section.getBoundingClientRect().top <= window.innerHeight / 2);
      const current = moving && target !== null ? target : closest;

      // A section taller than the screen scrolls normally until its end
      const rect = sections[current].getBoundingClientRect();
      const tall = rect.height > window.innerHeight + 1;
      if (!moving && tall && (way > 0 ? rect.bottom > window.innerHeight + 1 : rect.top < -1)) return stop();
      event.preventDefault();

      if (now - lastAt > PAUSE) {
        swiped = false;
        sizes = [];
        sum = 0;
        back = 0;
      }
      lastAt = now;
      sizes = [...sizes, size].slice(-10);
      const fullStep = size >= 50 && event.wheelDelta % 120 === 0;

      const moveOn = () => {
        const next = current + way;
        if (!sections[next]) return;
        clearTimeout(settle);
        target = next;
        movedAt = now;
        direction = way;
        swiped = true;
        sizes = [];
        sum = 0;
        back = 0;
        glideTo(topOf(next));
      };

      // The other way while the page is still moving: turn around
      if ((swiped || moving) && way !== direction) {
        back += size;
        if (fullStep || back > SWIPE_BACK) moveOn();
        return;
      }
      back = 0;
      if (moving) return;
      if (fullStep) return moveOn();

      // A trackpad keeps sending smaller and smaller steps after a swipe, those don't count again.
      // Steps that clearly grow are a new swipe.
      if (swiped) {
        if (sizes.length === 10 && average(sizes.slice(5)) > average(sizes.slice(0, 5)) * 1.5) moveOn();
        return;
      }

      sum += delta;
      if (Math.abs(sum) >= SWIPE) return moveOn();
      if (!sections[current + way]) return;
      // Not far enough yet: follow the fingers a little, and glide back when they stop
      glideTo(topOf(current) + sum * FOLLOW);
      clearTimeout(settle);
      settle = setTimeout(() => glideTo(topOf(current)), PAUSE);
    };

    // Clicking, dragging the scrollbar and keys take over right away
    const takeOver = () => {
      clearTimeout(settle);
      movedAt = -Infinity;
      stop();
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("pointerdown", takeOver);
    window.addEventListener("keydown", takeOver);
    window.addEventListener("resize", takeOver);
    return () => {
      takeOver();
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("pointerdown", takeOver);
      window.removeEventListener("keydown", takeOver);
      window.removeEventListener("resize", takeOver);
    };
  }, []);

  return null;
}
