# target/score, the Claude version

Two photos of a paper target, one shot apart. Which hole is new?

This is the site for my third try at that question. Claude looks at the two photos and
points to the part that changed. OpenCV measures the hole. Later I took the model out
again, and the site tells why. It is made for [targets.wrayx.uk](https://targets.wrayx.uk).

The first two versions have their own repositories:

- [target-score-py](https://github.com/wrayx/target-score-py), Python and OpenCV
- [target-score-cpp](https://github.com/wrayx/target-score-cpp), the rewrite in C++

Here you find the site and the two prompts. The photos, Claude's answer and the
measurements on the site were saved beforehand, so it needs no API key, database or
upload service. The code that measures the hole is in a separate project.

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

## Hosting

It is a static Next.js export, served as static assets on Cloudflare Workers. In the
dashboard the build command is `npm run build` and the deploy command is
`npx wrangler deploy`. `wrangler.jsonc` says what to serve. `public/_redirects` sends the
addresses of the old web app to the pages that are left.

To try it the way Cloudflare serves it, redirects included:

```bash
npm run build
npx wrangler dev
```

## Pages

- `/` is the game, then why I added Claude and what happened next.
- `/demo/live/` follows one shot from Claude's box to the score.
- `/about/` tells the three versions. wrayx.uk links to it, so keep the address.

## Editing the story

Keep the site about the photo experiment. The later move to continuous video
and on-device scoring explains how the experiment ended. The camera captured
the video and the phone processed it. Keep later product names and launch
plans out of this archive. Preserve the real results, including the misses,
and distinguish an automatic result from a correction made by hand.

## The prompts

First I asked Claude for a score. It often placed the hole too close to the centre, so a
day later I asked for less: only a box around the new hole. OpenCV did the rest.

- `prompts/score.txt` asks for the score. This is the wording of 15 April 2026. A shorter
  first try from the day before isn't here.
- `prompts/box.txt` asks for the box. It has not changed since 16 April 2026, and it gave the
  answer on the site.
- `prompts/white-card.txt` describes the card and goes into both. It still has a note
  about a new scan that was meant for me, not for Claude. I left it in, because it was
  there when Claude gave the answer on the site.

You can put the same question to Claude:

```bash
pip install anthropic pillow
python prompts/ask.py --show     # print the prompt, send nothing
ant auth login                   # or set ANTHROPIC_API_KEY, ant CLI: https://platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart
python prompts/ask.py            # one paid API call
```

Don't expect the same box as on the site. Claude's answers vary, and the site's box came
from the whole card, while the photos here are cropped to the rings.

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

## Licence

The [MIT licence](LICENSE) covers the website source code, the Python example,
the prompts and the card description in [prompts/](prompts/).

**Photos and videos © 2026 wrayx. All rights reserved.** The MIT licence excludes
these files, including the annotated images, video stills and share image.
See the [media copyright notice](public/NOTICE.txt).

Instrument Serif, Inter and JetBrains Mono each use the SIL Open Font License 1.1.
The [font licences](app/fonts/) are included alongside the fonts.
