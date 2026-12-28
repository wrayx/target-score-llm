"use client";

import Image from "next/image";
import { useState } from "react";
import TargetRings, { type Hit, type TemplateGeometry } from "@/components/TargetRings";

interface DemoRevealProps {
  imageSrc: string;
  hits: Hit[];
  templateGeometry: TemplateGeometry;
}

export default function DemoReveal({ imageSrc, hits, templateGeometry }: DemoRevealProps) {
  const [clip, setClip] = useState(50);
  return (
    <figure>
      <div className="reveal">
        <Image src={imageSrc} alt="A single hole below the bullseye." fill />
        <div className="reveal-after" style={{ clipPath: `inset(0 0 0 ${clip}%)` }}>
          <TargetRings animate={false} minimalHits hits={hits} templateGeometry={templateGeometry} />
        </div>
        <span className="reveal-label l">Photo</span>
        <span className="reveal-label r">Scoring</span>
        <span className="reveal-handle" style={{ left: `${clip}%` }} />
        <input type="range" value={clip} onChange={event => setClip(event.currentTarget.valueAsNumber)}
          aria-label="Compare photo and scoring diagram" aria-valuetext={`${clip}% photo`} />
      </div>
      <figcaption>Drag to compare the photograph and the measured position.</figcaption>
    </figure>
  );
}
