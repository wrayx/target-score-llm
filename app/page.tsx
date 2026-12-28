import Image from "next/image";
import Link from "next/link";
import Experiment from "@/components/Experiment";
import NewHole from "@/components/NewHole";
import data from "./new-hole.json";

const details = [
  { folder: "black", name: "Black ink", label: "A dark hole disappears into the ink.", x: 44, y: 42 },
  { folder: "red", name: "Red paper", label: "A tear exposes pale fibres under the red.", x: 40, y: 26 },
  { folder: "grid", name: "Old holes", label: "Two shots can leave one opening.", x: 45, y: 40 },
];

// Historical Phase 0 comparison, April 2026. The second series counts
// matches over three passes through the same photographs.
const results = [
  { name: "Red Bisley", found: 6, hybrid: 26, count: 10 },
  { name: "White grid", found: 9, hybrid: 26, count: 10 },
  { name: "Black and white", found: 8, hybrid: 27, count: 10 },
  { name: "Home print", found: 16, hybrid: 47, count: 20 },
];

function Results() {
  return (
    <figure className="chart">
      <figcaption>Shots found <span>April 2026</span></figcaption>
      <div className="key" aria-hidden="true"><span>OpenCV alone</span><span>Claude + OpenCV</span></div>
      {results.map(({ name, found, hybrid, count }) => (
        <div key={name} className="chart-row">
          <p>{name}</p>
          <div>
            {[[found, count], [hybrid, count * 3]].map(([hits, attempts], i) => {
              const pct = Math.round(hits / attempts * 100);
              return (
                <div key={i} className="bar-value">
                  <div className="track"><i style={{ width: pct + "%" }} /></div>
                  <span className="sr-only">{i ? "Claude and OpenCV" : "OpenCV alone"}, {hits} of {attempts}, </span>
                  {pct}%
                </div>
              );
            })}
          </div>
        </div>
      ))}
      <details>
        <summary>How I counted a match</summary>
        <p>
          I marked 50 shots by hand across five cards. I counted a hit when the detected centre
          fell within two ring widths of my mark. OpenCV made one pass. I ran the hybrid
          method three times on the same photos because Claude’s answers varied.
        </p>
        <p>The bars show how often I found the hole. Getting the exact ring right was a separate test. The four pairs above let you try the task. The chart covers the full test set.</p>
      </details>
    </figure>
  );
}

export default function HomePage() {
  return (
    <main>
      <Experiment />

      <section className="shell">
        <div className="essay-row rule-top" id="problem">
          <div className="copy">
            <p className="chapter"><span>02</span> The problem</p>
            <h2>What does a hole <em>look like?</em></h2>
            <p>In 2022, a friend was designing a sensor to tell where a shot landed.
              I wondered if a phone camera could do the same job.</p>
            <p>A neat black dot on white paper seemed easy enough. Then I tried dark ink,
              torn fibres and two holes touching. Each change of paper or light meant
              tuning my code all over again. Even a faster rewrite in C++ had the same problem.</p>
            <Link className="text-link" href="/about/">The story behind the three versions <span aria-hidden="true">→</span></Link>
          </div>
          <div className="samples">
            {details.map(({ folder, name, label, x, y }) => (
              <figure key={folder}>
                <div className="crop">
                  <Image src={`/demo/${folder}/after.jpg`} alt={label} fill
                    style={{ transform: `translate(${(50 - x) * 5}%, ${(50 - y) * 5}%) scale(5)` }} />
                </div>
                <figcaption>{name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="method-band" id="method">
        <div className="shell essay-row">
          <div className="copy">
            <p className="chapter"><span>03</span> The method</p>
            <h2>What if I only asked <em>where to look?</em></h2>
            <p>You can find the new hole on all four cards without changing any settings.
              I wanted a program that could do that, so I asked Claude to score the shot.
              It could spot a new tear, but it often placed it too close to the centre.
              So I asked for less: just a box around the change.</p>
            <p>Here is one shot, replayed in December 2026. The box landed just to the right
              of the hole. I gave OpenCV a little room around it and compared the photos.
              The old holes faded away. The new one lit up.</p>
            <p>With the centre of the tear and the spacing of the rings, I could calculate
              the score. This shot came out at <strong>{data.score.toFixed(1)}</strong>.</p>
            <Link className="text-link" href="/demo/live/">Follow the measurement <span aria-hidden="true">→</span></Link>
          </div>
          <NewHole />
        </div>
      </section>

      <section className="shell" id="results">
        <div className="essay-row">
          <div className="copy">
            <p className="chapter"><span>04</span> The results</p>
            <h2>Where did Claude <em>help?</em></h2>
            <p>OpenCV alone found 39 of the 50 shots. With Claude pointing the way, it averaged 42.</p>
            <p>Almost all of that gain came from the red card. Across the other 40 shots,
              the two were less than one percentage point apart.</p>
            <p>The online version also took about four seconds a shot and needed an internet
              connection. What if the camera watched the paper the whole time? Could the
              program work out for itself when something changed?</p>
          </div>
          <Results />
        </div>
      </section>

      <section className="shell" id="camera">
        <div className="ending rule-top">
          <div className="outro">
            <div>
              <p className="chapter"><span>05</span> The camera</p>
              <h2>Then I took <em>the model out.</em></h2>
            </div>
            <p>I swapped single photos for continuous video. When the picture changed,
              the program took a frame from just before and one from just after.
              OpenCV could do the rest. Here’s the test in my garden.</p>
          </div>
          <figure>
            <video
              src="/demo/auto_capture.mp4" poster="/demo/auto_capture_poster.jpg"
              controls playsInline muted preload="none" width="1920" height="1080"
              aria-label="Garden test. A marker and a score appear on the target after each shot."
            />
            <figcaption>Garden test · OpenCV only</figcaption>
          </figure>
          <p className="afterword">
            Eventually, the phone could do all the scoring itself.
          </p>
        </div>
      </section>
    </main>
  );
}
