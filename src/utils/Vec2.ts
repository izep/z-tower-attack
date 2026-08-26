// ============================================================
// Vec2 — 2D Vector Utilities
// ============================================================

import type { Vec2 as Vec2Type } from '../types/index.js';

export function vec2(x: number, y: number): Vec2Type {
  return { x, y };
}

export function add(a: Vec2Type, b: Vec2Type): Vec2Type {
  return { x: a.x + b.x, y: a.y + b.y };
}

export function sub(a: Vec2Type, b: Vec2Type): Vec2Type {
  return { x: a.x - b.x, y: a.y - b.y };
}

export function scale(v: Vec2Type, s: number): Vec2Type {
  return { x: v.x * s, y: v.y * s };
}

export function length(v: Vec2Type): number {
  return Math.sqrt(v.x * v.x + v.y * v.y);
}

export function lengthSq(v: Vec2Type): number {
  return v.x * v.x + v.y * v.y;
}

export function normalize(v: Vec2Type): Vec2Type {
  const len = length(v);
  if (len === 0) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

export function dot(a: Vec2Type, b: Vec2Type): number {
  return a.x * b.x + a.y * b.y;
}

export function distance(a: Vec2Type, b: Vec2Type): number {
  return length(sub(a, b));
}

export function distanceSq(a: Vec2Type, b: Vec2Type): number {
  return lengthSq(sub(a, b));
}

export function lerp(a: Vec2Type, b: Vec2Type, t: number): Vec2Type {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
  };
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function perpendicular(v: Vec2Type): Vec2Type {
  return { x: -v.y, y: v.x };
}

export function rotate(v: Vec2Type, angle: number): Vec2Type {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return {
    x: v.x * cos - v.y * sin,
    y: v.x * sin + v.y * cos,
  };
}

export function angleBetween(a: Vec2Type, b: Vec2Type): number {
  return Math.atan2(b.y - a.y, b.x - a.x);
}
