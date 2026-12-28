# target/score, the Claude version

Two photos of a paper target, one shot apart. Which hole is new?

This is the site for my third try at that question. Claude looks at the two photos and
points to the part that changed. OpenCV measures the hole. Later I took the model out
again, and the site tells why. It is made for [targets.wrayx.uk](https://targets.wrayx.uk).

The first two versions have their own repositories:

- [target-score-py](https://github.com/wrayx/target-score-py), Python and OpenCV
- [target-score-cpp](https://github.com/wrayx/target-score-cpp), the rewrite in C++

Only the site is here. The photos, Claude's answer and the measurements were saved
beforehand, so it needs no API key, database or upload service. The code that did the
scoring is in a separate project.

## Run it

```bash
npm ci
npm run dev      # http://localhost:3000
npm run lint
npm run build    # writes the site to out/
```

To look at the finished build:

```bash
python3 -m http.server 4417 --bind 127.0.0.1 --directory "$PWD/out"
```

It is a static Next.js export, so any file host can serve `out/`. Cloudflare Pages and
Netlify also read `public/_redirects`, which sends the addresses of the old web app to
the pages that are left.

## Pages

- `/` is the game, then why I added Claude and what happened next.
- `/demo/live/` follows one shot from Claude's box to the score.
- `/about/` tells the three versions. wrayx.uk links to it, so keep the address.

## Where the photos and numbers come from

- **The first pair, the animation and `/demo/live/`** show shots 4 and 5 on one white card.
  Claude Haiku 4.5 gave its answer on 28 December 2026. Its box misses the hole, and it
  stays that way. The search area adds half a box on each side. `app/new-hole.json` holds
  the numbers. The box is stored in full-sheet coordinates and drawn on the cropped photo.
- **The other three pairs** are aligned photos from my test set: black and white (session 12,
  shots 7 and 8), red (session 13, shots 9 and 10) and grid (session 11, shots 7 and 8).
  I marked the new tear in each by hand, in `components/Experiment.tsx`.
- **The game** accepts a click within 4% of the photo's width. Where two tears touch, the
  nearer one counts. These rules are only for the game.
- **The chart** is a test from April 2026: 50 shots I marked by hand, on five cards of four
  designs. OpenCV ran once. The version with Claude ran three times, because its answers
  varied. A hit is a centre within two ring widths of my mark.
- **The saved shot from 18 April** on `/demo/live/` is `app/demo/live/fixture.json`. Both worked
  examples use the formula of that time, `11 - distance / ring width`. I changed the
  formula on 26 April.

The fonts are Instrument Serif, Inter and JetBrains Mono. Their licences are in `app/fonts/`.
