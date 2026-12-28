import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Three versions · target/score",
  description: "How a weekend with OpenCV turned into a camera experiment in my garden.",
};

export default function StoryPage() {
  return (
    <main className="shell">
      <section className="hero">
        <p className="crumb"><Link href="/">Experiment</Link> / Story</p>
        <h1>One question, <em>three versions.</em></h1>
        <p className="lead">
          A friend was working on a way to tell where a shot landed by measuring the force of the
          impact. I wondered how much I could learn just by looking at the paper.
        </p>
      </section>
      <section className="row">
        <div>
          <p className="crumb">2022 · Python + OpenCV</p>
          <h2>A weekend with <em>a camera.</em></h2>
          <p className="links"><a className="btn" href="https://github.com/wrayx/target-score-py">Python source ↗</a></p>
        </div>
        <div className="prose">
          <p>When I score a target by eye, I look for the tear and read the ring beside it.
            I spent a weekend trying to teach a program those two steps.</p>
          <p>The first surprise was how much I could get out of a phone photo taken at an angle.
            Once I straightened out the paper, the rings were circles again. I could measure
            the distance from the hole to the middle.</p>
          <figure>
            <Image src="/about/v1-mapping.jpg" alt="Phone photo with detected rings alongside the straightened target." width={2746} height={1373} />
            <figcaption>The first program gave this shot a 10.2.</figcaption>
          </figure>
        </div>
      </section>
      <section className="row">
        <div>
          <p className="crumb">2024–25 · C++ + OpenCV</p>
          <h2>It worked <em>on my paper.</em></h2>
          <p className="links"><a className="btn" href="https://github.com/wrayx/target-score-cpp">C++ source ↗</a></p>
        </div>
        <div className="prose">
          <p>I rewrote the program in C++ to bring it to iOS. I tried different ways to recognise
            shapes, match features and line up the image with a reference sheet. The code ran faster.</p>
          <p>Then I’d switch phones or put up a different kind of card.
            The settings I’d tuned for the last photo would fail again. How many ways could
            a piece of paper tear?</p>
        </div>
      </section>
      <section className="row">
        <div>
          <p className="crumb">2025–26 · Claude + OpenCV</p>
          <h2>A smaller job <em>for Claude.</em></h2>
          <p className="links"><a className="btn" href="https://github.com/wrayx/target-score-llm">Site and prompts ↗</a></p>
        </div>
        <div className="prose">
          <p>Each new card broke my settings. A vision model had none to tune, so I first
            gave Claude the whole job. It could often describe the new hole,
            but its estimates tended to drift towards the bullseye. Even a small error
            could change the score.</p>
          <p>While talking it through with Claude Code and Gemini, I realised I already
            knew how to measure a hole. I could give the vision model two photos and
            ask it to point out the one part of the sheet worth measuring.</p>
          <p>That was the last version of the online scorer. You can still step through
            a saved example here.</p>
          <Link className="text-link" href="/demo/live/">See how the measurement works →</Link>
        </div>
      </section>
      <section className="row">
        <div>
          <p className="crumb">The test rig</p>
          <h2>Out in <em>the garden.</em></h2>
          <p>To repeat the experiment I needed a steady view. Here’s the bench, the tripod and the plywood box I used to hold the targets.</p>
          <Link className="text-link" href="/#camera">Watch the camera test →</Link>
        </div>
        <div className="prose">
          <Image src="/about/rig-wide.jpg" alt="Garden setup with a wooden bench and a target box in front of a black backstop." width={4032} height={3024} />
          <Image src="/about/rig-closeup.jpg" alt="A phone on a tripod framing a paper target." width={4032} height={3024} />
        </div>
      </section>
    </main>
  );
}
