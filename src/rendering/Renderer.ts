import { GameState } from '../types/index.js';
import { renderBackground } from './BackgroundRenderer.js';
import { renderObstacles } from './ObstacleRenderer.js';
import { renderPaths } from './PathRenderer.js';
import { renderUnits } from './UnitRenderer.js';
import { renderTowers } from './TowerRenderer.js';
import { ParticleSystem } from './ParticleSystem.js';

/**
 * Main rendering pipeline for Z Tower Attack.
 * Coordinates all sub-renderers and manages the particle system.
 */
export class Renderer {
  public particleSystem: ParticleSystem;

  constructor() {
    this.particleSystem = new ParticleSystem();
  }

  /**
   * Updates stateful rendering systems (like particles).
   * @param dt Delta time in seconds
   */
  public update(dt: number) {
    this.particleSystem.update(dt);
  }

  /**
   * Renders the complete game state.
   * @param ctx The canvas 2D rendering context
   * @param state The current game state
   * @param canvasWidth Width of the canvas
   * @param canvasHeight Height of the canvas
   * @param alpha Interpolation alpha for smooth movement
   */
  public render(ctx: CanvasRenderingContext2D, state: GameState, canvasWidth: number, canvasHeight: number, alpha: number) {
    const time = performance.now() / 1000; // Time in seconds for animations
    
    // Clear canvas completely
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // 1. Background (subtle dark grid)
    renderBackground(ctx, canvasWidth, canvasHeight, time);

    ctx.save();
    // Assuming camera transform is handled externally if needed,
    // or game logic fits within canvas dimensions.

    // 2. Obstacles (with shadows)
    renderObstacles(ctx, state, time);
    
    // 3. Paths (glowing lines with animated flow dots)
    renderPaths(ctx, state, time);
    
    // 4. Units (moving along paths)
    renderUnits(ctx, state, alpha, time);
    
    // 5. Towers (the main visual focus)
    renderTowers(ctx, state, time);
    
    // 6. Effects/particles
    this.particleSystem.render(ctx);
    
    ctx.restore();
    
    // 7. UI Overlay is generally handled by the DOM or a dedicated UI renderer,
    // but canvas-based UI overlays would go here.
  }
}
