import { GameState, UnitState, UnitType, FACTION_COLORS, Vec2 } from '../types/index.js';

/**
 * Renders all units moving along paths.
 * 
 * @param ctx The canvas 2D rendering context
 * @param state The current game state
 * @param alpha Interpolation parameter for smooth movement
 * @param time Current time in seconds
 */
export function renderUnits(ctx: CanvasRenderingContext2D, state: GameState, _alpha: number, _time: number) {
  ctx.save();
  
  for (const unit of state.units.values()) {
    if (!unit.alive) continue;
    
    const path = state.paths.get(unit.pathId);
    if (!path) continue;
    
    const source = state.towers.get(path.sourceId);
    const target = state.towers.get(path.targetId);
    if (!source || !target) continue;
    
    // Position interpolation along path
    const dx = target.position.x - source.position.x;
    const dy = target.position.y - source.position.y;
    
    const p = unit.progress;
    
    const pos = {
      x: source.position.x + dx * p,
      y: source.position.y + dy * p
    };
    
    // Determine angle based on movement direction
    const angle = Math.atan2(dy, dx) + (unit.direction === 'backward' ? Math.PI : 0);
    
    renderUnit(ctx, unit, pos, angle, _time);
  }
  
  ctx.restore();
}

function renderUnit(ctx: CanvasRenderingContext2D, unit: UnitState, pos: Vec2, angle: number, _time: number) {
  const colors = FACTION_COLORS[unit.faction];
  
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(angle);
  
  // Subtle glow matching faction
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  
  ctx.fillStyle = colors.primary;
  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 1.5;
  
  ctx.beginPath();
  switch (unit.type) {
    case UnitType.Scout:
      // Small diamond shape
      ctx.moveTo(10, 0);
      ctx.lineTo(0, 6);
      ctx.lineTo(-10, 0);
      ctx.lineTo(0, -6);
      break;
    case UnitType.Soldier:
      // Small square shape
      ctx.rect(-6, -6, 12, 12);
      break;
    case UnitType.Tank:
      // Larger pentagon/hexagon shape, heavy look
      ctx.moveTo(12, 0);
      ctx.lineTo(6, 8);
      ctx.lineTo(-10, 8);
      ctx.lineTo(-10, -8);
      ctx.lineTo(6, -8);
      break;
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  
  // Faint trail for scout could be managed by particle system,
  // or drawn statically based on direction here if desired.
  if (unit.type === UnitType.Scout) {
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-20, 0);
    ctx.strokeStyle = `rgba(${hexToRgb(colors.primary)}, 0.5)`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  
  // HP Bar (only visible when damaged)
  if (unit.hp < unit.maxHp) {
    ctx.rotate(-angle); // unrotate to keep HP bar horizontal
    ctx.shadowBlur = 0;
    const hpPercent = Math.max(0, unit.hp / unit.maxHp);
    const w = 14;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(-w/2, -15, w, 3);
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(-w/2, -15, w * hpPercent, 3);
  }
  
  ctx.restore();
}

/** Helper to convert hex to rgb string for rgba usage */
function hexToRgb(hex: string): string {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) {
    return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
  }
  return '255, 255, 255';
}
