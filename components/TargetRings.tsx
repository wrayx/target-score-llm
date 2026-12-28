export interface Hit {
  x: number;
  y: number;
  score?: number;
  ring?: number;
  i?: number;
  /** Which ring_group on the template owns this shot (closest-center
   *  wins). Single-group templates always emit 0. */
  group_index?: number;
}

export interface RingGroup {
  center_x: number;
  center_y: number;
  ring_width_pixels: number;
  outer_radius_pixels: number;
}

export interface TemplateGeometry {
  template_width: number;
  template_height: number;
  paper_width_cm: number;
  ring_groups: RingGroup[];
  num_rings: number;
}

interface TargetRingsProps {
  hits?: Hit[];
  showPhoto?: boolean;
  animate?: boolean;
  highlight?: number;
  minimalHits?: boolean;
  /**
   * Hide the small numeric label badge next to each hit in the non-
   * minimal renderer. Used by the landing hero, where the hits are
   * decorative and no legend ties the numerals to anything.
   */
  showHitLabels?: boolean;
  /**
   * Real pixel geometry from the saved template data. Required for any
   * rendering that's supposed to represent a specific target (session, batch,
   * demo). Omit only with `abstract` for a decorative diagram (landing hero).
   */
  templateGeometry?: TemplateGeometry;
  /**
   * Opt-in stylised ring set for decorative contexts. When true, geometry is
   * replaced by a fixed abstract set of radii centred at 50/50 — explicitly
   * NOT tied to any template. If neither this nor `templateGeometry` is set,
   * the component renders a visible error so missing geometry doesn't fail
   * silently into stale/fake rings.
   */
  abstract?: boolean;
}

// Stylised ring set used by the landing hero when `abstract` is true. Not a
// fallback — callers must opt in explicitly.
const ABSTRACT_RINGS = [
  { r: 0.48 }, { r: 0.42 }, { r: 0.36 }, { r: 0.30 }, { r: 0.24 },
  { r: 0.18 }, { r: 0.12 }, { r: 0.07 }, { r: 0.035 },
];

export default function TargetRings({
  hits = [],
  showPhoto = false,
  animate = true,
  highlight = -1,
  minimalHits = false,
  showHitLabels = true,
  templateGeometry,
  abstract = false,
}: TargetRingsProps) {
  // No geometry and not explicitly abstract → caller bug. Fail loud rather
  // than silently rendering stale/fake rings.
  if (!templateGeometry && !abstract) {
    return (
      <div
        className="target-diagram"
        style={{
          aspectRatio: "1/1",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          border: "1px dashed var(--accent)",
          borderRadius: 8,
          color: "var(--accent)",
          fontFamily: "var(--mono)",
          fontSize: 11,
          padding: 16,
          textAlign: "center",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        Missing template geometry.
        <br />
        Check the saved data for this template.
      </div>
    );
  }

  // In the abstract/decorative path, render the stylised ring set
  // centered at 50/50. Otherwise, render one ring set per
  // `template.ring_groups` (single-group templates are a length-1 array,
  // so the loop runs once and the result is identical to the old
  // flat-geometry render).
  type RenderGroup = {
    rings: { r: number }[];
    centerX: number;
    centerY: number;
    rwPct: number;
    numRings: number;
  };

  const renderGroups: RenderGroup[] = [];
  if (templateGeometry) {
    const g = templateGeometry;
    const longest = Math.max(g.template_width, g.template_height);
    for (const grp of g.ring_groups) {
      renderGroups.push({
        rings: Array.from({ length: g.num_rings }, (_, i) => ({
          r: (grp.ring_width_pixels * (i + 1)) / longest,
        })),
        centerX: (grp.center_x / g.template_width) * 100,
        centerY: (grp.center_y / g.template_height) * 100,
        rwPct: grp.ring_width_pixels / longest,
        numRings: g.num_rings,
      });
    }
  } else {
    renderGroups.push({
      rings: ABSTRACT_RINGS,
      centerX: 50,
      centerY: 50,
      rwPct: 0,
      numRings: ABSTRACT_RINGS.length,
    });
  }

  // First group's center is used for the glow + axis ticks. On a dual-
  // group template those are single-center decorations, so anchoring
  // them to group 0 is the intentional simplification.
  const primary = renderGroups[0];

  return (
    <div className="target-diagram" style={{ aspectRatio: "1/1" }}>
      {showPhoto && (
        <div className="target-photo-bg">
          <span className="ph-label">placeholder · target photo</span>
        </div>
      )}
      <svg viewBox="0 0 100 100" width="100%" height="100%" className="target-svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="ring-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="var(--accent-soft)" stopOpacity="0.4" />
            <stop offset="60%" stopColor="var(--accent-soft)" stopOpacity="0.1" />
            <stop offset="100%" stopColor="var(--accent-soft)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {animate && <circle cx={primary.centerX} cy={primary.centerY} r="44" fill="url(#ring-glow)" className="ring-pulse" />}

        {renderGroups.map((rg, gIdx) => (
          <g key={`rg-${gIdx}`}>
            {rg.rings.map((r, i) => (
              <circle
                key={i}
                cx={rg.centerX} cy={rg.centerY}
                r={r.r * 100}
                fill="none"
                stroke="var(--ink-2)"
                strokeOpacity={0.22 + (i / rg.rings.length) * 0.5}
                strokeWidth={0.25}
              />
            ))}

            {/* Ring number labels on all four axes (1..n-1) at the
                midpoint of each scoring-ring band — just like printed
                targets. Innermost ring (e.g. 10 on template_01) is the
                bullseye — unmarked. Skipped for the abstract render
                (rwPct === 0). */}
            {rg.rwPct > 0 && Array.from({ length: rg.numRings - 1 }, (_, j) => {
              const scoringRing = j + 1;
              const midR = (rg.numRings - scoringRing + 0.5) * rg.rwPct * 100;
              // Nudge y by +0.85 (≈ half the mono cap height at
              // fontSize 2.4) so labels sit visually centered on the
              // axis — without this, vertical labels ride up against
              // the upper ring line.
              const baselineShim = 0.85;
              return (
                <g
                  key={`lbl-${gIdx}-${scoringRing}`}
                  fontSize={2.4}
                  fontFamily="var(--mono)"
                  textAnchor="middle"
                  fill="var(--ink-2)"
                  opacity={0.7}
                >
                  <text x={rg.centerX + midR} y={rg.centerY + baselineShim}>{scoringRing}</text>
                  <text x={rg.centerX - midR} y={rg.centerY + baselineShim}>{scoringRing}</text>
                  <text x={rg.centerX} y={rg.centerY - midR + baselineShim}>{scoringRing}</text>
                  <text x={rg.centerX} y={rg.centerY + midR + baselineShim}>{scoringRing}</text>
                </g>
              );
            })}
          </g>
        ))}

        {/* Small ticks near the viewBox edges — positioned outside the outermost
            ring so they don't collide with the label on ring 1. Anchored
            to the primary group's center. */}
        <line x1={primary.centerX} y1="2" x2={primary.centerX} y2="5" stroke="var(--ink-3)" strokeWidth="0.18" />
        <line x1={primary.centerX} y1="95" x2={primary.centerX} y2="98" stroke="var(--ink-3)" strokeWidth="0.18" />
        <line x1="2" y1={primary.centerY} x2="5" y2={primary.centerY} stroke="var(--ink-3)" strokeWidth="0.18" />
        <line x1="95" y1={primary.centerY} x2="98" y2={primary.centerY} stroke="var(--ink-3)" strokeWidth="0.18" />

        {hits.map((h, i) => {
          const cx = h.x * 100;
          const cy = h.y * 100;
          const isHi = highlight === i || highlight === -1;
          if (minimalHits) {
            return (
              <g key={i} style={{ opacity: isHi ? 1 : 0.12, transition: "opacity 0.3s" }}>
                <circle cx={cx} cy={cy} r="1.4" fill="var(--accent)" />
                <circle
                  cx={cx} cy={cy} r="2.4"
                  fill="none" stroke="var(--accent)" strokeWidth="0.3"
                  strokeDasharray="1 0.8" opacity="0.7"
                  style={{ animation: animate ? "dash-flow 6s linear infinite" : "none" }}
                />
              </g>
            );
          }
          return (
            <g key={i} style={{ opacity: isHi ? 1 : 0.12, transition: "opacity 0.3s" }}>
              <circle
                cx={cx} cy={cy} r="3.2"
                fill="none" stroke="var(--accent)" strokeWidth="0.45" strokeDasharray="1.2 1"
                style={{ animation: animate ? "dash-flow 6s linear infinite" : "none" }}
              />
              <circle cx={cx} cy={cy} r="0.9" fill="var(--accent)" />
              <circle cx={cx} cy={cy} r="1.6" fill="none" stroke="var(--accent)" strokeWidth="0.2" opacity="0.5" />
              {showHitLabels && (
                <g transform={`translate(${cx + 3.5}, ${cy - 3.5})`}>
                  <rect x="-2" y="-2" width="4.5" height="3.2" rx="0.5" fill="var(--bg-elev)" stroke="var(--accent)" strokeWidth="0.12" />
                  <text x="0.25" y="0.25" textAnchor="middle" fontSize="2.2" fontFamily="var(--mono)" fill="var(--accent)">{h.i ?? i + 1}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
