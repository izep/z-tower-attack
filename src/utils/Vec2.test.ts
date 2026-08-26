import { describe, it, expect } from 'vitest';
import { vec2, add, sub, scale, length, lengthSq, normalize, dot, distance, distanceSq, lerp, clamp } from './Vec2.js';

describe('Vec2 Math Utils', () => {
  it('creates vectors correctly', () => {
    const v = vec2(3, 4);
    expect(v).toEqual({ x: 3, y: 4 });
  });

  it('adds and subtracts vectors', () => {
    const a = vec2(5, 10);
    const b = vec2(2, 3);
    expect(add(a, b)).toEqual({ x: 7, y: 13 });
    expect(sub(a, b)).toEqual({ x: 3, y: 7 });
  });

  it('scales vector', () => {
    const v = vec2(2, -3);
    expect(scale(v, 3)).toEqual({ x: 6, y: -9 });
  });

  it('calculates length and distance', () => {
    const v = vec2(3, 4);
    expect(lengthSq(v)).toBe(25);
    expect(length(v)).toBe(5);

    const a = vec2(1, 1);
    const b = vec2(4, 5);
    expect(distanceSq(a, b)).toBe(25);
    expect(distance(a, b)).toBe(5);
  });

  it('normalizes vector', () => {
    const v = vec2(0, 5);
    expect(normalize(v)).toEqual({ x: 0, y: 1 });
    expect(normalize(vec2(0, 0))).toEqual({ x: 0, y: 0 });
  });

  it('calculates dot product', () => {
    expect(dot(vec2(1, 2), vec2(3, 4))).toBe(11);
  });

  it('interpolates and clamps values', () => {
    const a = vec2(0, 0);
    const b = vec2(10, 20);
    expect(lerp(a, b, 0.5)).toEqual({ x: 5, y: 10 });
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(5, 0, 10)).toBe(5);
  });
});
