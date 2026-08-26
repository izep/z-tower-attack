// ============================================================
// Game — Main Game Loop with Fixed Timestep
// ============================================================

import { SceneManager } from './SceneManager.js';
import type { Vec2 } from '../types/index.js';

export class Game {
  private lastTime = 0;
  private accumulator = 0;
  private running = false;
  private readonly TICK_RATE = 1000 / 60; // 60Hz logic update
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private sceneManager: SceneManager;
  private _width = 0;
  private _height = 0;
  private dpr = 1;

  constructor(canvas: HTMLCanvasElement, sceneManager: SceneManager) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context not available');
    this.ctx = ctx;
    this.sceneManager = sceneManager;

    this.setupCanvas();
    this.setupInputHandlers();
    window.addEventListener('resize', () => this.setupCanvas());
  }

  get width(): number {
    return this._width;
  }

  get height(): number {
    return this._height;
  }

  private setupCanvas(): void {
    this.dpr = window.devicePixelRatio || 1;
    const rect = this.canvas.getBoundingClientRect();
    this._width = rect.width;
    this._height = rect.height;
    this.canvas.width = rect.width * this.dpr;
    this.canvas.height = rect.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private screenToGame(clientX: number, clientY: number): Vec2 {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  private setupInputHandlers(): void {
    // Touch events
    this.canvas.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.sceneManager.handleTouchStart(this.screenToGame(touch.clientX, touch.clientY));
    }, { passive: false });

    this.canvas.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.sceneManager.handleTouchMove(this.screenToGame(touch.clientX, touch.clientY));
    }, { passive: false });

    this.canvas.addEventListener('touchend', (e) => {
      e.preventDefault();
      const touch = e.changedTouches[0];
      this.sceneManager.handleTouchEnd(this.screenToGame(touch.clientX, touch.clientY));
    }, { passive: false });

    // Mouse fallback for dev
    let mouseDown = false;
    this.canvas.addEventListener('mousedown', (e) => {
      mouseDown = true;
      this.sceneManager.handleTouchStart(this.screenToGame(e.clientX, e.clientY));
    });

    this.canvas.addEventListener('mousemove', (e) => {
      if (mouseDown) {
        this.sceneManager.handleTouchMove(this.screenToGame(e.clientX, e.clientY));
      }
    });

    this.canvas.addEventListener('mouseup', (e) => {
      mouseDown = false;
      this.sceneManager.handleTouchEnd(this.screenToGame(e.clientX, e.clientY));
    });
  }

  start(): void {
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  }

  stop(): void {
    this.running = false;
  }

  private loop(currentTime: number): void {
    if (!this.running) return;

    const deltaMs = Math.min(currentTime - this.lastTime, 100); // Cap to prevent spiral of death
    this.lastTime = currentTime;
    this.accumulator += deltaMs;

    // Fixed timestep logic updates
    while (this.accumulator >= this.TICK_RATE) {
      this.sceneManager.update(this.TICK_RATE / 1000);
      this.accumulator -= this.TICK_RATE;
    }

    // Render at screen refresh rate
    const alpha = this.accumulator / this.TICK_RATE;
    this.ctx.clearRect(0, 0, this._width, this._height);
    this.sceneManager.render(this.ctx, alpha);

    requestAnimationFrame((t) => this.loop(t));
  }

  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }
}
