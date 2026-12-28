"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./new-hole.css";
import data from "@/app/new-hole.json";

/** Two real photos of one card, and how the new hole on it is found. Every
 *  position comes from new-hole.json, written by scripts/bake_new_hole_demo.py,
 *  in percent of the picture. The movement between steps is in new-hole.css. */

const SCORE = data.score.toFixed(1);
const STEPS = [
  { name: "Before", text: "The card before the shot. It already has three holes.", ms: 2400 },
  { name: "After", text: "One fresh tear appears below and to the right of centre.", ms: 4400 },
  { name: "Claude", text: "The new hole sits just outside the left edge of Claude’s box.", ms: 3600 },
  { name: "OpenCV", text: "OpenCV searches a wider area. The bright patch shows what changed.", ms: 6200 },
  { name: "Score", text: `The distance from the centre gives a score of ${SCORE}.`, ms: 5200 },
];
const LAST = STEPS.length - 1;

/** How much the lens enlarges the part that OpenCV searches. */
const ZOOM = 2.6;

const place = ([x0, y0, x1, y1]: number[]): CSSProperties => ({
  left: `${x0}%`,
  top: `${y0}%`,
  width: `${x1 - x0}%`,
  height: `${y1 - y0}%`,
});

const [cx, cy] = data.centre;
const [hx, hy] = data.hole;
const LINE = Math.hypot(hx - cx, hy - cy);

const [sx0, sy0, sx1, sy1] = data.search;
const SEARCH = { x: sx0, y: sy0, width: sx1 - sx0, height: sy1 - sy0 };
const SEARCH_VIEW = `${SEARCH.x} ${SEARCH.y} ${SEARCH.width} ${SEARCH.height}`;
// From its place on the card to the middle of the picture, in percent of the lens.
const LIFTED = {
  "--lifted": `translate(${((50 - (sx0 + sx1) / 2) / SEARCH.width) * 100}%, ${((50 - (sy0 + sy1) / 2) / SEARCH.height) * 100}%) scale(${ZOOM})`,
} as CSSProperties;

// The box closes in from the whole card to the model's area, then grows to the searched one.
const BOXES = [[0, 0, 100, 100], [0, 0, 100, 100], data.box, data.search, data.search];

export default function NewHole({ startOnClaude = false }: { startOnClaude?: boolean }) {
  const figure = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  // Keep the box still beside the saved response on the Method page.
  const [step, setStep] = useState(startOnClaude ? 2 : 0);
  const [playing, setPlaying] = useState(!startOnClaude);

  useEffect(() => {
    if (!figure.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.intersectionRatio >= 0.3);
    }, { threshold: 0.3 });
    observer.observe(figure.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || !inView) return;
    const timer = setTimeout(() => {
      if (step === LAST) setPlaying(false);
      else setStep(step + 1);
    }, STEPS[step].ms);
    return () => clearTimeout(timer);
  }, [step, playing, inView]);

  useEffect(() => {
    if (startOnClaude || !window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => {
      setStep(LAST);
      setPlaying(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [startOnClaude]);

  return (
    <figure className="new-hole" ref={figure} data-auto={playing}>
      <div
        className="nh-card"
        data-step={step}
        role="img"
        aria-label={`A white paper target before and after one shot. The new hole is found between the old ones and scores ${SCORE}.`}
      >
        <svg viewBox="0 0 100 100">
          <image href="/demo/new-hole/before.jpg" width="100" height="100" />
          <image className="nh-after" href="/demo/new-hole/after.jpg" width="100" height="100" />
          <g className="nh-score">
            <line x1={cx} y1={cy} x2={hx} y2={hy} style={{ strokeDasharray: LINE, "--line": LINE } as CSSProperties} />
            <circle className="nh-centre" cx={cx} cy={cy} r="0.9" />
            <circle className="nh-ring" cx={hx} cy={hy} r="3" />
            <text x={hx + 5} y={hy + 4}>{SCORE}</text>
          </g>
        </svg>
        <div className="nh-box" style={place(BOXES[step])} />
        <div className="nh-lens" style={{ ...place(data.search), ...LIFTED }}>
          <svg viewBox={SEARCH_VIEW}>
            <image href="/demo/new-hole/after.jpg" width="100" height="100" />
          </svg>
          <svg className="nh-diff" viewBox={SEARCH_VIEW}>
            <image href="/demo/new-hole/diff.jpg" {...SEARCH} />
          </svg>
          <i className="nh-scan" />
          <svg className="nh-found" viewBox={SEARCH_VIEW}>
            <circle className="nh-ring" cx={hx} cy={hy} r="3" />
          </svg>
        </div>
      </div>
      <figcaption>
        <span className="nh-steps" data-playing={playing && inView}>
          {STEPS.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-pressed={i === step}
              style={{ "--ms": `${s.ms}ms` } as CSSProperties}
              onClick={() => {
                setStep(i);
                setPlaying(false);
              }}
            >
              <span>{s.name}</span>
            </button>
          ))}
          <button
            type="button"
            className="nh-play"
            aria-label={playing ? "Pause the animation" : "Play the animation"}
            onClick={() => {
              if (!playing && step === LAST) setStep(0);
              setPlaying(!playing);
            }}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              {playing ? <path d="M4 3h3v10H4zM9 3h3v10H9z" /> : <path d="M4 2.5v11l9-5.5z" />}
            </svg>
          </button>
        </span>
        <span className="nh-text">{STEPS[step].text}</span>
      </figcaption>
    </figure>
  );
}
