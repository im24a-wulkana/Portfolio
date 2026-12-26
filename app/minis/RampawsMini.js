"use client";

import { useEffect, useRef, useState } from "react";
import { REDUCED_MOTION, TOUCH, useMedia } from "./useMedia";

// The game itself: rules, bots and 3D fighters. Built with tools/rampaws-mini.
const GAME_FILE = "/minis/rampaws.js";
const STICK_SIZE = 46;
const levels = [
  { id: "leicht", label: "Easy" },
  { id: "mittel", label: "Medium" },
  { id: "schwer", label: "Hard" },
];
// How far the view turns per pixel, same as in the real game
const MOUSE_SPEED = 0.0023;
const TOUCH_SPEED = 0.0062;
const heldKeys = {
  KeyW: "forward", KeyS: "back", KeyA: "left", KeyD: "right",
  ArrowUp: "lookUp", ArrowDown: "lookDown", ArrowLeft: "lookLeft", ArrowRight: "lookRight",
};
const actions = { KeyC: "ability", KeyK: "ability", KeyF: "ult", KeyL: "ult", Space: "jump", KeyQ: "dodgeL", KeyE: "dodgeR" };

let gameFile;
function loadGame() {
  gameFile ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GAME_FILE;
    script.onload = () => resolve(window.RampawsMini);
    script.onerror = () => {
      gameFile = undefined;
      script.remove();
      reject(new Error("Rampaws preview could not be loaded"));
    };
    document.head.append(script);
  });
  return gameFile;
}

function letGo(game) {
  game.keys.clear();
  Object.assign(game.input, { attack: false, wx: 0, wz: 0 });
  game.setStick(null);
}

// Browsers may refuse, for example right after Escape. The mouse then still turns the view inside the arena.
async function captureMouse(element) {
  if (document.pointerLockElement === element) return;
  try {
    await element.requestPointerLock();
  } catch {}
}

function releaseMouse() {
  if (document.pointerLockElement) document.exitPointerLock();
}

// Bots fight each other until someone presses Fight
function showDemo(game, fighter) {
  releaseMouse();
  letGo(game);
  game.start(false, fighter);
  if (window.matchMedia(REDUCED_MOTION).matches) game.frame(0, true);
}

const plural = (count) => `${count} ${count === 1 ? "knockout" : "knockouts"}`;

export default function RampawsMini() {
  const [fighters, setFighters] = useState([]);
  const [faces, setFaces] = useState([]);
  const [problem, setProblem] = useState("");
  const [picked, setPicked] = useState(0);
  const [level, setLevel] = useState(levels[0].id);
  const [match, setMatch] = useState(null);
  const [paused, setPaused] = useState(false);
  const [lastPointer, setLastPointer] = useState(null);
  const touchScreen = useMedia(TOUCH);
  const usesTouch = lastPointer ? lastPointer === "touch" : touchScreen;

  const root = useRef(null);
  const arena = useRef(null);
  const canvas = useRef(null);
  const overlay = useRef(null);
  const mainButton = useRef(null);
  const game = useRef(null);
  const visible = useRef(false);
  const touch = useRef(false);
  const stick = useRef(null);
  const look = useRef(null);
  const pausedRef = useRef(false);

  const playing = Boolean(match?.playing);
  const over = playing && match.phase === "end";
  const inFight = () => Boolean(game.current?.playing && game.current.state.phase !== "end" && visible.current);
  const fighting = () => inFight() && !pausedRef.current;

  function setPause(value) {
    pausedRef.current = value;
    setPaused(value);
  }

  // Loads the game when the arena is about to scroll into view and draws only while it is visible
  useEffect(() => {
    const element = arena.current;
    const calm = window.matchMedia(REDUCED_MOTION).matches;
    let active = true;
    let frame = 0;
    let last = 0;
    touch.current = window.matchMedia(TOUCH).matches;

    const isMoving = () => visible.current && !document.hidden && !pausedRef.current && (game.current.playing || !calm);

    const loop = (now) => {
      const passed = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (isMoving()) game.current.frame(passed);
      frame = requestAnimationFrame(loop);
    };

    const start = async () => {
      let code;
      try {
        code = await loadGame();
      } catch {
        if (active) setProblem("This preview could not be loaded. The full game link is above.");
        return;
      }
      if (!active) return;

      let mini;
      try {
        mini = code.createMini({ canvas: canvas.current, overlay: overlay.current, calm, touch: () => touch.current, onState: setMatch });
      } catch {
        setProblem("This preview needs WebGL, which is off in this browser. The full game link is above.");
        return;
      }

      const urls = [];
      await mini.warmUp((i, url) => { urls[i] = url; });
      if (!active) return;
      game.current = mini;
      setFaces(urls);
      setFighters(code.NAMES.map((name, i) => ({ name, ...code.MOVES[i] })));
      game.current.frame(0, true);
      frame = requestAnimationFrame(loop);
    };

    const near = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      near.disconnect();
      start();
    }, { rootMargin: "900px" });
    const inView = new IntersectionObserver((entries) => {
      visible.current = entries.at(-1).isIntersecting;
    });
    const resize = new ResizeObserver(() => {
      if (game.current && !isMoving()) game.current.frame(0, true);
    });
    [near, inView, resize].forEach((observer) => observer.observe(element));

    return () => {
      active = false;
      cancelAnimationFrame(frame);
      [near, inView, resize].forEach((observer) => observer.disconnect());
      game.current = null;
    };
  }, []);

  // Keyboard controls only work during a fight, so the page scrolls normally otherwise
  useEffect(() => {
    const element = arena.current;
    let captured = false;
    const pause = () => {
      letGo(game.current);
      pausedRef.current = true;
      setPaused(true);
    };
    const onKeyDown = (event) => {
      if (!inFight() || event.ctrlKey || event.metaKey || event.altKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName)) return;
      const { keys, input } = game.current;
      if (event.code === "Escape") {
        pause();
        releaseMouse();
        return;
      }
      if (pausedRef.current) {
        if (event.code === "Enter" && event.target.tagName !== "BUTTON") {
          pausedRef.current = false;
          setPaused(false);
        }
        return;
      }
      if (event.code === "Space" && event.target.tagName === "BUTTON") return;

      if (heldKeys[event.code]) keys.add(heldKeys[event.code]);
      else if (event.code === "KeyJ") input.attack = true;
      else if (actions[event.code]) {
        if (!event.repeat) input[actions[event.code]] = 8;
      } else return;
      event.preventDefault();
    };
    const onKeyUp = (event) => {
      if (!game.current) return;
      if (heldKeys[event.code]) game.current.keys.delete(heldKeys[event.code]);
      if (event.code === "KeyJ") game.current.input.attack = false;
    };
    const onBlur = () => {
      stick.current = look.current = null;
      if (game.current) letGo(game.current);
    };

    // Escape or switching windows releases the mouse: pause until the visitor clicks the arena again
    const onLockChange = () => {
      const locked = document.pointerLockElement === element;
      if (captured && !locked && inFight()) pause();
      captured = locked;
    };
    const onWheel = (event) => captured && event.preventDefault();

    // Without this a quick swipe counts as scrolling, and the browser ignores the next tap on a button
    const onTouchStart = (event) => inFight() && event.preventDefault();

    document.addEventListener("pointerlockchange", onLockChange);
    element.addEventListener("touchstart", onTouchStart, { passive: false });
    element.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("pointerlockchange", onLockChange);
      element.removeEventListener("touchstart", onTouchStart);
      element.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
    };
  }, []);

  // Scoreboard, arena and special moves should all be on screen during a fight
  useEffect(() => {
    if (!playing || over) return;
    const { top, bottom, height } = root.current.getBoundingClientRect();
    if (top < 0 || bottom > window.innerHeight) {
      root.current.scrollIntoView({ block: height > window.innerHeight ? "end" : "center" });
    }
  }, [playing, over]);

  useEffect(() => {
    if (!over) return;
    releaseMouse();
    mainButton.current.focus({ preventScroll: true });
  }, [over]);

  function rememberPointer(event) {
    touch.current = event.pointerType === "touch";
    setLastPointer(event.pointerType);
  }

  function startFight() {
    if (!touch.current) captureMouse(arena.current);
    game.current.start(true, picked, level);
    arena.current.focus({ preventScroll: true });
  }

  // Mouse: captured by the arena, turns the view. Touch: left thumb moves, right thumb looks around.
  function handlePointerDown(event) {
    if (!inFight()) return;
    rememberPointer(event);
    event.preventDefault();
    arena.current.focus({ preventScroll: true });
    if (!touch.current) captureMouse(arena.current);
    if (pausedRef.current) return setPause(false);

    const { input, setStick } = game.current;
    if (!touch.current) {
      if (event.button === 2) input.ability = 8;
      else input.attack = true;
      return;
    }

    const rect = canvas.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    if (x < rect.width / 2 && !stick.current) {
      stick.current = { id: event.pointerId, x, y };
      setStick({ x, y });
    } else if (!look.current) look.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event) {
    if (!fighting()) return;
    const { input } = game.current;

    if (event.pointerType !== "touch") {
      // Some browsers report one huge jump when they capture the mouse
      if (Math.abs(event.movementX) < 400) game.current.look(event.movementX * MOUSE_SPEED, event.movementY * MOUSE_SPEED);
    } else if (event.pointerId === stick.current?.id) {
      const rect = canvas.current.getBoundingClientRect();
      const dx = (event.clientX - rect.left - stick.current.x) / STICK_SIZE;
      const dy = (event.clientY - rect.top - stick.current.y) / STICK_SIZE;
      const length = Math.max(1, Math.hypot(dx, dy));
      input.wx = dx / length;
      input.wz = dy / length;
    } else if (event.pointerId === look.current?.id) {
      game.current.look((event.clientX - look.current.x) * TOUCH_SPEED, (event.clientY - look.current.y) * TOUCH_SPEED);
      Object.assign(look.current, { x: event.clientX, y: event.clientY });
    }
  }

  function handlePointerUp(event) {
    if (!game.current) return;
    if (event.pointerType !== "touch") game.current.input.attack = false;
    else if (event.pointerId === look.current?.id) look.current = null;
    else if (event.pointerId === stick.current?.id) {
      stick.current = null;
      Object.assign(game.current.input, { wx: 0, wz: 0 });
      game.current.setStick(null);
    }
  }

  function moveButton(input, name, key, charge) {
    const use = () => fighting() && (game.current.input[input] = 12);
    return (
      <button
        type="button"
        className={charge >= 1 ? "move ready" : "move"}
        disabled={over}
        onPointerDown={(event) => { event.preventDefault(); use(); }}
        onClick={(event) => event.detail === 0 && use()}
      >
        <i style={{ transform: `scaleX(${charge})` }} />
        <span>{name}{!usesTouch && <kbd>{key}</kbd>}</span>
      </button>
    );
  }

  const you = match?.rank.find((fighter) => fighter.me);
  const first = match?.rank[0];

  /* eslint-disable @next/next/no-img-element -- faces are drawn by the game in the browser */
  return (
    <div ref={root} id="rampaws-mini">
      {playing ? (
        <div className="scoreboard">
          {match.rank.map((fighter) => (
            <span key={fighter.i} className={fighter.me ? "you" : undefined}>
              {faces[fighter.skin] && <img src={faces[fighter.skin]} alt="" />}
              {fighter.me ? "You" : fighter.name}
              <b>{fighter.k}</b>
            </span>
          ))}
          <span className="clock">{over ? "0 s" : match.over ? "Overtime" : `${match.left} s`}</span>
        </div>
      ) : (
        <div className="fighters" role="group" aria-label="Choose a fighter">
          {fighters.map((fighter, i) => (
            <button key={fighter.name} type="button" aria-pressed={i === picked} onClick={() => { setPicked(i); showDemo(game.current, i); }}>
              {faces[i] && <img src={faces[i]} alt="" />}
              <span>{fighter.name}<small>{fighter.weapon}</small></span>
            </button>
          ))}
        </div>
      )}

      <div
        ref={arena}
        className={playing && !over && !paused ? "arena fighting" : "arena"}
        tabIndex={-1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onContextMenu={(event) => inFight() && event.preventDefault()}
      >
        <canvas ref={canvas} role="img" aria-label="Rampaws arena with four animal fighters" />
        <canvas ref={overlay} aria-hidden="true" />
        <div className="arena-result" role="status">
          {problem && <span>{problem}</span>}
          {paused && playing && !over && (
            <>
              <b>Paused</b>
              <span>{usesTouch ? "Tap" : "Click"} here to continue</span>
            </>
          )}
          {over && (
            <>
              <b>{match.draw ? "Draw" : match.won ? "You won" : `${first.name} won`}</b>
              <span>{match.won || match.draw ? `You got ${plural(you.k)}` : `You got ${you.k}, ${first.name} got ${first.k}`}</span>
            </>
          )}
        </div>
      </div>

      <div className="fight-tools">
        {playing ? (
          <div className="buttons moves">
            {moveButton("ability", fighters[picked]?.ability, "C", match.ready)}
            {moveButton("ult", fighters[picked]?.ult, "F", match.ult)}
          </div>
        ) : (
          <div className="buttons" role="group" aria-label="Bots">
            {levels.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={id === level} onClick={() => setLevel(id)}>{label}</button>
            ))}
          </div>
        )}
        <span className="spacer" />
        <button
          ref={mainButton}
          type="button"
          className={playing && !over ? "fight" : "fight primary"}
          disabled={!fighters.length}
          onPointerDown={rememberPointer}
          onClick={() => {
            stick.current = look.current = null;
            setPause(false);
            if (playing && !over) showDemo(game.current);
            else startFight();
          }}
        >
          {over ? "Fight again" : playing ? "Stop" : "Fight"}
        </button>
      </div>
    </div>
  );
}
