import { z } from "zod";

// Schema for fixture.json, the contract between this page and the Python
// script in the scoring project that saved the shot (the "baker" below).
// Parsed at build time so a drift in field names/types fails loud instead
// of rendering subtly-wrong data. Keep this schema and the baker's JSON
// output in sync; prefer widening types (`.optional()`) on the consumer
// side rather than loosening the schema.
const RoiSchema = z.object({
  x_min: z.number(),
  y_min: z.number(),
  x_max: z.number(),
  y_max: z.number(),
});

const PointSchema = z.object({ x: z.number(), y: z.number() });

export const DemoFixtureSchema = z.object({
  generated_at: z.string(),
  source: z.object({
    group: z.string(),
    template: z.string(),
    shot_index: z.number(),
  }),
  template: z.object({
    id: z.string(),
    width: z.number(),
    height: z.number(),
    paper_width_cm: z.number(),
    ring_groups: z.array(z.object({
      center_x: z.number(),
      center_y: z.number(),
      ring_width_pixels: z.number(),
      outer_radius_pixels: z.number(),
    })).min(1),
    num_rings: z.number(),
  }),
  scout: z.object({
    roi: RoiSchema,
    padded_roi: RoiSchema,
    reasoning: z.string(),
    confidence: z.string(),
    latency_ms: z.number(),
    model: z.string(),
  }),
  measurement: z.object({
    centroid_px: PointSchema,
    distance_px: z.number(),
    ring: z.number(),
    score: z.number(),
    position_norm: PointSchema,
    blob: z
      .object({
        bbox_px: z.object({
          x: z.number(),
          y: z.number(),
          w: z.number(),
          h: z.number(),
        }),
        area_px: z.number(),
      })
      .nullable(),
  }),
  alignment: z.object({ method: z.string() }),
  images: z.object({
    aligned_before: z.string(),
    aligned_after: z.string(),
    inliers: z.string(),
  }),
});

export type DemoFixture = z.infer<typeof DemoFixtureSchema>;
