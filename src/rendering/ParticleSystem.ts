import { Vec2 } from '../types/index.js';

export interface Particle {
  pos: Vec2;
  vel: Vec2;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  alphaMultiplier: number;
  type: 'spark' | 'explosion' | 'heal' | 'ring';
}

/**
 * Manages simple particle system for visual effects.
 */
export class ParticleSystem {
  private particles: Particle[] = [];

  /**
   * Updates all particles.
   * @param dt Delta time in seconds
   */
  public update(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.pos.x += p.vel.x * dt;
      p.pos.y += p.vel.y * dt;

      // Friction / slowdown for explosions
      if (p.type === 'explosion' || p.type === 'spark') {
        p.vel.x *= Math.pow(0.5, dt); // frame-independent decay
        p.vel.y *= Math.pow(0.5, dt);
      }
    }
  }

  /**
   * Renders all active particles.
   * @param ctx Canvas 2D context
   */
  public render(ctx: CanvasRenderingContext2D) {
    ctx.save();
    for (const p of this.particles) {
      // Fade out over lifetime
      const alpha = Math.max(0, p.life / p.maxLife) * p.alphaMultiplier;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      ctx.beginPath();
      if (p.type === 'heal') {
        // Floating '+' shape
        const s = p.size;
        ctx.fillRect(p.pos.x - s/2, p.pos.y - s/6, s, s/3);
        ctx.fillRect(p.pos.x - s/6, p.pos.y - s/2, s/3, s);
      } else if (p.type === 'ring') {
        // Expanding ring
        const progress = 1 - (p.life / p.maxLife);
        ctx.arc(p.pos.x, p.pos.y, p.size * progress, 0, Math.PI * 2);
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        // Circles for sparks and explosion particles
        ctx.arc(p.pos.x, p.pos.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  /** Tower capture explosion */
  public emitExplosion(pos: Vec2, color: string, count: number = 30) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 150 + 50;
      this.particles.push({
        pos: { x: pos.x, y: pos.y },
        vel: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        life: 0.5 + Math.random() * 0.5,
        maxLife: 1.0,
        color,
        size: 2 + Math.random() * 4,
        alphaMultiplier: 1.0,
        type: 'explosion'
      });
    }
  }

  /** Level-up ring expansion */
  public emitRing(pos: Vec2, color: string, finalSize: number = 60) {
    this.particles.push({
      pos: { x: pos.x, y: pos.y },
      vel: { x: 0, y: 0 },
      life: 0.8,
      maxLife: 0.8,
      color,
      size: finalSize,
      alphaMultiplier: 1.0,
      type: 'ring'
    });
  }

  /** Tower healing plus signs */
  public emitHeal(pos: Vec2) {
    this.particles.push({
      pos: { x: pos.x, y: pos.y },
      vel: { x: (Math.random() - 0.5) * 30, y: -40 - Math.random() * 30 },
      life: 1.5,
      maxLife: 1.5,
      color: '#00ff00',
      size: 10,
      alphaMultiplier: 0.8,
      type: 'heal'
    });
  }

  /** Combat collision sparks */
  public emitSpark(pos: Vec2, color: string, count: number = 5) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 80 + 30;
      this.particles.push({
        pos: { x: pos.x, y: pos.y },
        vel: { x: Math.cos(angle) * speed, y: Math.sin(angle) * speed },
        life: 0.2 + Math.random() * 0.2,
        maxLife: 0.4,
        color,
        size: 1.5 + Math.random() * 2,
        alphaMultiplier: 1.0,
        type: 'spark'
      });
    }
  }
}
