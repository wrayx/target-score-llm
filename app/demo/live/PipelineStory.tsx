import data from "@/app/new-hole.json";

const [x, y] = data.hole;
const [cx, cy] = data.centre;
const [x0, y0, x1, y1] = data.box;
const [left, top, right, bottom] = data.search;
const region = { x: left, y: top, width: right - left, height: bottom - top };
const width = data.model.box.x_max - data.model.box.x_min;
const height = data.model.box.y_max - data.model.box.y_min;

// Percentages in new-hole.json describe a crop. Only the model's original
// normalised box can give the search fraction of the full aligned image.
const area = Math.round((2 * width) * (2 * height) * 100);

export default function PipelineStory() {
  return (
    <section className="calculation rule-top" id="stage-01">
      <div className="outro">
        <div>
          <p className="chapter"><span>01</span> Alignment</p>
          <h2>Put the rings <em>in the same place.</em></h2>
        </div>
        <p>Even a small camera movement makes the ink look like it changed.
          OpenCV matches features on each photo to a reference sheet, then straightens
          both photos so each printed line falls on the same pixels.</p>
      </div>
      <div className="plates">
        <article id="stage-02">
          <figure>
            <svg viewBox="39 28 52 52" role="img" aria-label="The hole lies just left of Claude’s solid box, inside the dashed search area.">
              <image href="/demo/new-hole/after.jpg" width="100" height="100" />
              <rect x={x0} y={y0} width={x1-x0} height={y1-y0} stroke="var(--accent)" strokeWidth=".36" fill="none" />
              <rect {...region} stroke="var(--accent)" strokeWidth=".29" fill="none" strokeDasharray=".85 .68" />
            </svg>
            <figcaption>02 · Claude’s estimate</figcaption>
          </figure>
          <h3>Leave room for error.</h3>
          <p>Claude’s box covers 1% of the aligned photo. Adding half a box on each side doubles
            its width and height. The dashed square still covers only {area}% of the photo.</p>
        </article>
        <article id="stage-03">
          <figure>
            <svg viewBox={`${left} ${top} ${region.width} ${region.height}`} role="img" aria-label="The difference image shows a bright tear. A blue cross marks its centre.">
              <image href="/demo/new-hole/diff.jpg" {...region} />
              <path d={`M${x-1.7} ${y}h3.4M${x} ${y-1.7}v3.4`} stroke="#668aff" strokeWidth=".18" />
            </svg>
            <figcaption>03 · OpenCV measurement</figcaption>
          </figure>
          <h3>Subtract the photos.</h3>
          <p>Matching pixels go dark. The torn paper stays bright. OpenCV checks the signal against
            the background noise and finds the centre of the bright patch.</p>
        </article>
        <article id="stage-04">
          <figure>
            <svg viewBox="29 29 42 42" role="img" aria-label="A blue segment measures the distance from the centre of the target to the new hole.">
              <image href="/demo/new-hole/after.jpg" width="100" height="100" />
              <line x1={cx} y1={cy} x2={x} y2={y} stroke="var(--accent)" strokeWidth=".36" />
              <circle cx={cx} cy={cy} r=".68" fill="var(--accent)" />
              <circle cx={x} cy={y} r="3.3" fill="none" stroke="var(--accent)" strokeWidth=".39" />
            </svg>
            <figcaption>04 · Ring geometry</figcaption>
          </figure>
          <h3>Measure the distance.</h3>
          <p>The hole is {data.distance_px} pixels from the centre. Each ring is {data.ring_width_px} pixels wide.
            The April prototype used this formula, rounded to one decimal place.</p>
          <code>11 − {data.distance_px} / {data.ring_width_px} ≈ {data.score.toFixed(1)}</code>
        </article>
      </div>
      <p className="provenance">I replayed these two photos with Claude Haiku 4.5 on 28 December 2026.
        The images and measurements are saved here. No model runs in your browser.</p>
    </section>
  );
}
