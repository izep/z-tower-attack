// ============================================================
// SceneManager — Manages Scene Lifecycle & Transitions
// ============================================================

import type { Scene, Vec2 } from '../types/index.js';
import { SceneType } from '../types/index.js';

export class SceneManager {
  private scenes = new Map<SceneType, Scene>();
  private currentScene: Scene | null = null;
  private currentSceneType: SceneType | null = null;

  register(type: SceneType, scene: Scene): void {
    this.scenes.set(type, scene);
  }

  switchTo(type: SceneType, data?: unknown): void {
    if (this.currentScene) {
      this.currentScene.exit();
    }
    const scene = this.scenes.get(type);
    if (!scene) {
      throw new Error(`Scene not registered: ${type}`);
    }
    this.currentScene = scene;
    this.currentSceneType = type;
    scene.enter(data);
  }

  getCurrentSceneType(): SceneType | null {
    return this.currentSceneType;
  }

  update(dt: number): void {
    this.currentScene?.update(dt);
  }

  render(ctx: CanvasRenderingContext2D, alpha: number): void {
    this.currentScene?.render(ctx, alpha);
  }

  handleTouchStart(pos: Vec2): void {
    this.currentScene?.handleTouchStart(pos);
  }

  handleTouchMove(pos: Vec2): void {
    this.currentScene?.handleTouchMove(pos);
  }

  handleTouchEnd(pos: Vec2): void {
    this.currentScene?.handleTouchEnd(pos);
  }
}
