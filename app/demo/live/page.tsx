import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import NewHole from "@/components/NewHole";
import { model } from "@/app/new-hole.json";
import DemoReveal from "../sections/DemoReveal";
import PipelineStory from "./PipelineStory";
import fixtureData from "./fixture.json";
import { DemoFixtureSchema } from "./types";
import "./compare.css";

export const metadata: Metadata = {
  title: "Where to look · target/score",
  description: "How a rough box from Claude and a difference image from OpenCV locate a new hole in paper.",
};

const { template, measurement, images, scout } = DemoFixtureSchema.parse(fixtureData);

export default function MethodPage() {
  return (
    <main className="shell">
      <section className="essay-row method-intro">
        <div className="copy">
          <p className="crumb"><Link href="/">Experiment</Link> / Method</p>
          <h1>How close is <em>close enough?</em></h1>
          <p>For this page I showed Claude two photos of the first white card, one shot apart, and asked it to find the new hole.{" "}
            <a className="prompt-link" href="https://github.com/wrayx/target-score-llm/blob/main/prompts/box.txt">Read the prompt ↗</a></p>
          <figure className="model-reply">
            <figcaption className="eyebrow">Claude’s response <span>· Haiku 4.5</span></figcaption>
            <blockquote>“{model.reasoning}”</blockquote>
          </figure>
          <p>Claude picked the right side of the card, but its blue box missed the hole.
            I doubled the box’s width and height. That gave OpenCV enough room to find the tear in just 4% of the photo.</p>
          <div className="method-links">
            <a className="text-link" href="#stage-01">See the calculation ↓</a>
            <Link className="text-link" href="/">Try it yourself →</Link>
          </div>
        </div>
        <NewHole startOnClaude />
      </section>
      <PipelineStory />
      <details className="archive">
        <summary>Earlier experiment · 18 April 2026</summary>
        <div className="essay-row">
          <div className="copy">
            <h2>The first shot <em>on this card.</em></h2>
            <p>This is a different shot from the same series. It was the first hole on
              an empty card, so the comparison was simpler. Claude took {(scout.latency_ms / 1000).toFixed(2)} seconds
              to return a box.</p>
            <blockquote>“{scout.reasoning}”</blockquote>
            <p>OpenCV placed its centre at ({measurement.centroid_px.x}, {measurement.centroid_px.y}).
              A distance of {measurement.distance_px} pixels gave a score of {measurement.score.toFixed(1)} under the same rule.</p>
          </div>
          <DemoReveal imageSrc={images.aligned_after} hits={[measurement.position_norm]}
            templateGeometry={{
              template_width: template.width, template_height: template.height,
              paper_width_cm: template.paper_width_cm, ring_groups: template.ring_groups,
              num_rings: template.num_rings,
            }} />
        </div>
        <figure className="match-figure">
          <Image src={images.inliers} alt="Green lines match features of the original photo to the printed template." width={5532} height={3024} />
          <figcaption>Green lines connect the camera photo to the same features on the reference sheet.</figcaption>
        </figure>
      </details>
      <div className="continued">
        <Link className="text-link" href="/#results">Compare the results across four types of paper →</Link>
      </div>
    </main>
  );
}
