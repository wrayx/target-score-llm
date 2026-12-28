"use client";

import Image from "next/image";
import { useState, type KeyboardEvent, type MouseEvent } from "react";
import example from "@/app/new-hole.json";

// Centres on the displayed crops, in percent. The first is the recorded
// measurement. The other three locate the tear in each labelled photo pair.
const trials = [
  { folder: "new-hole", name: "Plain paper", point: example.hole, detail: "Just below and to the right of the centre." },
  { folder: "black", name: "Black and white", point: [26.78, 25.73], detail: "Top left, right on a printed ring." },
  { folder: "red", name: "Red Bisley", point: [44.4, 64], detail: "At the lower edge of the black circle." },
  { folder: "grid", name: "Overlapping holes", point: [45.34, 41.92], neighbour: [45.55, 38.86], detail: "The lower tear above the red dot." },
];

type Point = { x: number; y: number };
const centre = { x: 50, y: 50 };
const clamp = (value: number) => Math.min(100, Math.max(0, value));
const twoDigits = (n: number) => String(n).padStart(2, "0");

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path transform={back ? "rotate(180 12 12)" : undefined} d="M4 12h16m-7-7 7 7-7 7" />
    </svg>
  );
}

function Mark({ x, y, kind }: Point & { kind: "answer" | "miss" | "cursor" }) {
  return (
    <svg aria-hidden="true" className={`mark mark-${kind}`} style={{ left: `${x}%`, top: `${y}%` }} viewBox="0 0 50 50">
      {kind === "answer" ? (
        <path pathLength="1" d="M35 7C19-1 3 13 4 27c1 19 29 25 39 8C54 16 31-2 15 10" />
      ) : kind === "miss" ? (
        <path d="M14 14l22 22m0-22L14 36" />
      ) : (
        <path d="M25 3v15m0 14v15M3 25h15m14 0h15" />
      )}
    </svg>
  );
}

export default function Experiment() {
  const [index, setIndex] = useState(0);
  const [before, setBefore] = useState(false);
  const [pointer, setPointer] = useState<Point | null>(null);
  const [guess, setGuess] = useState<Point | "reveal" | null>(null);
  const trial = trials[index];
  const [x, y] = trial.point;
  const done = guess !== null;
  const pick = guess === "reveal" ? null : guess;
  // Keep a finger-sized margin while distinguishing the two touching tears.
  const error = pick ? Math.hypot(pick.x - x, pick.y - y) : Infinity;
  const nearerOld = pick && trial.neighbour &&
    Math.hypot(pick.x - trial.neighbour[0], pick.y - trial.neighbour[1]) < error;
  const hit = error <= 4 && !nearerOld;
  const message = !pick ? "Here it is." : hit ? "You found it." : "Look at the circle.";
  const photo = `/demo/${trial.folder}`;

  function reset(next: number) {
    setIndex((next + trials.length) % trials.length);
    setGuess(null);
    setBefore(false);
    setPointer(null);
  }

  function choose(event: MouseEvent<HTMLButtonElement>) {
    if (done) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    // Native button activation by Enter or Space has no pointer coordinates.
    setGuess(event.detail === 0 ? pointer ?? centre : {
      x: clamp(100 * (event.clientX - bounds.left) / bounds.width),
      y: clamp(100 * (event.clientY - bounds.top) / bounds.height),
    });
  }

  function move(event: KeyboardEvent<HTMLButtonElement>) {
    if (done) return;
    const delta = event.shiftKey ? 5 : 1;
    const pos = pointer ?? centre;
    switch (event.key) {
      case "ArrowLeft": setPointer({ ...pos, x: clamp(pos.x - delta) }); break;
      case "ArrowRight": setPointer({ ...pos, x: clamp(pos.x + delta) }); break;
      case "ArrowDown": setPointer({ ...pos, y: clamp(pos.y + delta) }); break;
      case "ArrowUp": setPointer({ ...pos, y: clamp(pos.y - delta) }); break;
      default: return;
    }
    event.preventDefault();
  }

  return (
    <section className="experiment shell" id="experiment" aria-labelledby="question">
      <div className="question">
        <p className="chapter"><span>01</span> The experiment</p>
        <h1 id="question">Which hole<br className="wide-break" /> <em>is new?</em></h1>
        <p className="prompt">
          Two photos, one shot apart. <span className="desktop-copy">Click the new hole in the second photo.</span>
          <span className="phone-copy">Compare the photos, then tap the new hole in After.</span>
        </p>
        <div className="response" role="status">
          {done && <p><strong>{message}</strong> {trial.detail}</p>}
        </div>
        <div className="actions">
          <button className="outline" type="button" onClick={() => {
            if (done) reset(index);
            else { setBefore(false); setGuess("reveal"); }
          }}>
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              {done ? <path d="M3 10a9 9 0 1 1 1.7 7M3 4v6h6" /> :
                <><path d="M1.5 12S5 4.8 12 4.8 22.5 12 22.5 12 19 19.2 12 19.2 1.5 12 1.5 12Z" /><circle cx="12" cy="12" r="3.4" /></>}
            </svg>
            {done ? "Try again" : "Reveal answer"}
          </button>
          {done && <button type="button" className="text-link" onClick={() => reset(index + 1)}>Try another <Arrow /></button>}
        </div>
      </div>

      <div className="comparison" data-before={before}>
        <div className="photo-switch" role="group" aria-label="Photo to display">
          <button type="button" onClick={() => setBefore(true)} aria-pressed={before}>Before</button>
          <button type="button" onClick={() => setBefore(false)} aria-pressed={!before}>After</button>
        </div>
        <div className="photos" data-overlap={!!trial.neighbour} key={trial.folder}>
          <figure className="first-photo">
            <figcaption>Before</figcaption>
            <div className="print">
              <Image src={photo + "/before.jpg"} alt={trial.name + " before the shot"} fill loading="eager" draggable={false} />
            </div>
          </figure>
          <figure className="last-photo">
            <figcaption>After</figcaption>
            {!done && <div className="annotation" aria-hidden="true">
              Pick a hole
              <svg viewBox="0 0 58 42" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 4C32 0 50 9 45 36m-8-11 8 12 10-10"/>
              </svg>
            </div>}
            <button className="print interactive" type="button" aria-label={trial.name + " after the shot. " + (done ? trial.detail : "Mark the new hole.")}
              aria-describedby={done ? undefined : "key-help"} aria-disabled={done}
              onClick={choose} onKeyDown={move} onBlur={() => setPointer(null)}>
              <Image src={photo + "/after.jpg"} alt="" fill loading="eager" draggable={false} />
              {!done && <Mark {...(pointer ?? centre)} kind="cursor" />}
              {done && <Mark x={x} y={y} kind="answer" />}
              {pick && !hit && <Mark {...pick} kind="miss" />}
            </button>
            <span className="sr-only" id="key-help">Move with arrow keys. Press Enter to mark your guess.</span>
          </figure>
        </div>
        <div className="navigator">
          <div className="thumbnails" aria-label="Choose a target" role="group">
            {trials.map((item, i) =>
              <button key={item.folder} type="button" aria-label={item.name} title={item.name}
                aria-pressed={index === i} onClick={() => reset(i)}>
                <Image src={`/demo/${item.folder}/before.jpg`} alt="" width={36} height={36} />
              </button>)}
          </div>
          <p className="target-number" aria-live="polite" aria-atomic="true">
            <span className="target-name">{trial.name}</span>
            <span>{twoDigits(index + 1)} <span className="slash">/</span> {twoDigits(trials.length)}</span>
          </p>
          <button className="round" type="button" aria-label="Previous target" onClick={() => reset(index - 1)}><Arrow back /></button>
          <button className="round" type="button" aria-label="Next target" onClick={() => reset(index + 1)}><Arrow /></button>
        </div>
      </div>
    </section>
  );
}
