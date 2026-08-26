import { describe, it, expect } from 'vitest';
import { segmentIntersectsRect, segmentIntersectsCircle, pointToSegmentDistanceSq } from './LineOfSight.js';

describe('LineOfSight Utilities', () => {
  it('detects segment intersecting rectangle', () => {
    const rect = { x: 10, y: 10, width: 20, height: 20 };
    
    // Segment passes directly through the rect
    expect(segmentIntersectsRect({ x: 0, y: 20 }, { x: 40, y: 20 }, rect)).toBe(true);

    // Segment is completely outside to the left
    expect(segmentIntersectsRect({ x: 0, y: 0 }, { x: 5, y: 30 }, rect)).toBe(false);

    // Segment starts inside rect
    expect(segmentIntersectsRect({ x: 15, y: 15 }, { x: 50, y: 50 }, rect)).toBe(true);
  });

  it('detects segment intersecting circle', () => {
    const center = { x: 50, y: 50 };
    const radius = 20;

    // Direct center pass
    expect(segmentIntersectsCircle({ x: 0, y: 50 }, { x: 100, y: 50 }, center, radius)).toBe(true);

    // Misses circle
    expect(segmentIntersectsCircle({ x: 0, y: 10 }, { x: 100, y: 10 }, center, radius)).toBe(false);
  });

  it('computes squared distance from point to segment', () => {
    const start = { x: 0, y: 0 };
    const end = { x: 10, y: 0 };
    
    // Point directly above midpoint
    expect(pointToSegmentDistanceSq({ x: 5, y: 5 }, start, end)).toBe(25);

    // Point before start
    expect(pointToSegmentDistanceSq({ x: -3, y: 4 }, start, end)).toBe(25);
  });
});
