"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { products } from "./products";

const TRIES = 5;
const TOLERANCE = 0.05;

// Highscore stays in this browser, or in memory if storage is blocked
const highscore = {
  key: "choerblidle-mini-highscore",
  value: null,
  listeners: new Set(),
  read() {
    if (highscore.value === null) {
      try {
        highscore.value = Number(localStorage.getItem(highscore.key)) || 0;
      } catch {
        highscore.value = 0;
      }
    }
    return highscore.value;
  },
  save(value) {
    highscore.value = value;
    try {
      localStorage.setItem(highscore.key, value);
    } catch {}
    highscore.listeners.forEach((listener) => listener());
  },
  subscribe(listener) {
    highscore.listeners.add(listener);
    return () => highscore.listeners.delete(listener);
  },
};

const isCorrect = (guess, price) => Math.abs(guess - price) / price <= TOLERANCE + 1e-9;
const onScale = (price) => 7 + Math.min(10, price) * 38.6;

export default function ChoerblidleMini() {
  const [round, setRound] = useState(0);
  const [guesses, setGuesses] = useState([]);
  const [points, setPoints] = useState(0);
  const [invalid, setInvalid] = useState(false);
  const best = useSyncExternalStore(highscore.subscribe, highscore.read, () => 0);
  const input = useRef(null);
  const button = useRef(null);

  const { name, amount, price, art } = products[round];
  const won = guesses.some((guess) => isCorrect(guess, price));
  const over = won || guesses.length === TRIES;
  const wrong = guesses.filter((guess) => !isCorrect(guess, price));
  const low = Math.max(0, ...wrong.filter((guess) => guess < price));
  const high = Math.min(10, ...wrong.filter((guess) => guess > price));
  const pointsFor = (tries) => (TRIES + 1 - tries) * 20;

  let message = `Five tries. Within ${TOLERANCE * 100}% counts as correct.`;
  if (invalid) message = "Type a price, for example 3.50";
  else if (won) message = `It costs ${price.toFixed(2)}. ${pointsFor(guesses.length)} points.`;
  else if (over) message = `It costs ${price.toFixed(2)}. Your points start again.`;
  else if (guesses.length) message = `${TRIES - guesses.length} ${guesses.length === TRIES - 1 ? "try" : "tries"} left`;

  function nextProduct() {
    // The field has to be enabled again before it can take the focus
    flushSync(() => {
      setRound((round + 1) % products.length);
      setGuesses([]);
      if (!won) setPoints(0);
    });
    input.current.focus();
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (over) return nextProduct();

    const guess = parseFloat(input.current.value.replace(",", "."));
    setInvalid(!(guess > 0));
    if (!(guess > 0)) return;

    const next = [...guesses, guess];
    const correct = isCorrect(guess, price);
    input.current.value = "";
    setGuesses(next);
    if (correct) {
      const total = points + pointsFor(next.length);
      setPoints(total);
      if (total > best) highscore.save(total);
    }
    (correct || next.length === TRIES ? button : input).current.focus({ preventScroll: true });
  }

  return (
    <div className="guess" id="choerblidle-mini">
      <div className="product">
        <svg viewBox="0 0 320 240" aria-hidden="true">{art}</svg>
        <h4>{name}</h4>
        <span className="muted">{amount}</span>
        <svg className="scale" viewBox="0 0 400 54" aria-hidden="true">
          <g strokeWidth="4" strokeLinecap="round">
            <path d="M7 20H393" stroke="#4a4d4f" />
            <path d={`M${onScale(low)} 20H${onScale(high)}`} stroke="#ecebe6" />
          </g>
          {guesses.map((guess, i) => (
            <circle key={i} cx={onScale(guess)} cy="20" r="6" fill="#a9aba6" />
          ))}
          {over && <circle cx={onScale(price)} cy="20" r="9" fill="#b9c7a4" />}
          <g fill="#a9aba6" fontSize="15">
            <text x="0" y="50">0</text>
            <text x="196" y="50">5</text>
            <text x="383" y="50">10</text>
          </g>
        </svg>
      </div>

      <div className="guess-play">
        <div className="score">
          <span>Points<b>{points}</b></span>
          <span>Highscore<b>{best}</b></span>
        </div>
        <form onSubmit={handleSubmit}>
          <input ref={input} inputMode="decimal" autoComplete="off" placeholder="Price in CHF" aria-label="Your guess in francs" disabled={over} />
          <button ref={button} className="primary">{over ? "Next product" : "Guess"}</button>
        </form>
        <ol className="guesses">
          {Array.from({ length: TRIES }, (_, i) => {
            const guess = guesses[i];
            if (guess === undefined) return <li key={i} />;
            const correct = isCorrect(guess, price);
            const closeness = 100 - Math.min(1, Math.abs(guess - price) / price) * 100;
            return (
              <li key={i} className={correct ? "correct" : undefined}>
                <b>{guess.toFixed(2)}</b>
                <span><i style={{ width: `${Math.max(4, closeness)}%` }} /></span>
                <em>{correct ? "Correct" : guess < price ? "Higher" : "Lower"}</em>
              </li>
            );
          })}
        </ol>
        <p className="note" role="status">{message}</p>
      </div>
    </div>
  );
}
