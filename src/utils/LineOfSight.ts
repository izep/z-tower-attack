// ============================================================
// LineOfSight — Segment vs Shape Intersection Tests
// ============================================================

import type { Vec2, Rect } from '../types/index.js';
import { sub, dot, lengthSq } from './Vec2.js';

/**
 * Tests if a line segment (p1→p2) intersects a rectangle.
 * Uses the separating axis theorem (SAT) simplified for axis-aligned rects.
 */
export function segmentIntersectsRect(p1: Vec2, p2: Vec2, rect: Rect): boolean {
  // Liang-Barsky algorithm for line-segment vs AABB
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;

  const p = [-dx, dx, -dy, dy];
  const q = [
    p1.x - rect.x,
    rect.x + rect.width - p1.x,
    p1.y - rect.y,
    rect.y + rect.height - p1.y,
  ];

  let tMin = 0;
  let tMax = 1;

  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) {
      // Line is parallel to this slab
      if (q[i] < 0) return false;
    } else {
      const t = q[i] / p[i];
      if (p[i] < 0) {
        tMin = Math.max(tMin, t);
      } else {
        tMax = Math.min(tMax, t);
      }
      if (tMin > tMax) return false;
    }
  }

  return true;
}

/**
 * Tests if a line segment (p1→p2) intersects a circle.
 */
export function segmentIntersectsCircle(
  p1: Vec2,
  p2: Vec2,
  center: Vec2,
  radius: number,
): boolean {
  const d = sub(p2, p1);
  const f = sub(p1, center);

  const a = dot(d, d);
  const b = 2 * dot(f, d);
  const c = dot(f, f) - radius * radius;

  let discriminant = b * b - 4 * a * c;
  if (discriminant < 0) return false;

  discriminant = Math.sqrt(discriminant);
  const t1 = (-b - discriminant) / (2 * a);
  const t2 = (-b + discriminant) / (2 * a);

  // Check if either intersection point is within the segment [0, 1]
  if (t1 >= 0 && t1 <= 1) return true;
  if (t2 >= 0 && t2 <= 1) return true;

  // Check if the segment is entirely inside the circle
  if (t1 < 0 && t2 > 1) return true;

  return false;
}

/**
 * Tests if a point is within a given distance of a line segment.
 */
export function pointToSegmentDistanceSq(
  point: Vec2,
  segStart: Vec2,
  segEnd: Vec2,
): number {
  const d = sub(segEnd, segStart);
  const lenSq = lengthSq(d);

  if (lenSq === 0) {
    return lengthSq(sub(point, segStart));
  }

  let t = dot(sub(point, segStart), d) / lenSq;
  t = Math.max(0, Math.min(1, t));

  const projection: Vec2 = {
    x: segStart.x + t * d.x,
    y: segStart.y + t * d.y,
  };

  return lengthSq(sub(point, projection));
}
