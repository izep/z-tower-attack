import { GameState, TowerState, FACTION_COLORS, Faction, TOWER_LEVEL_STATS } from '../types/index.js';

/**
 * Renders all towers in the game state.
 * 
 * @param ctx The canvas 2D rendering context
 * @param state The current game state
 * @param time Current time in seconds
 */
export function renderTowers(ctx: CanvasRenderingContext2D, state: GameState, time: number) {
  for (const tower of state.towers.values()) {
    const isSelected = state.selectedTowerId === tower.id;
    renderTower(ctx, tower, isSelected, time);
  }
}

function renderTower(ctx: CanvasRenderingContext2D, tower: TowerState, isSelected: boolean, time: number) {
  const { position, level, faction, hp, maxHp, xp, xpToNextLevel } = tower;
  const colors = FACTION_COLORS[faction];
  
  // Base grows with level
  const baseRadius = 20 + level * 3;
  const isNeutral = faction === Faction.Neutral;
  
  ctx.save();
  ctx.translate(position.x, position.y);
  
  // Selection state: bright highlight ring
  if (isSelected) {
    ctx.beginPath();
    ctx.arc(0, 0, baseRadius + 15, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = -time * 20;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  
  // Glowing outer ring for active factions
  if (!isNeutral) {
    ctx.shadowColor = colors.glow;
    ctx.shadowBlur = 15;
  }
  
  // Hexagonal base shape
  drawHexagon(ctx, baseRadius);
  
  // Subtle 3D look with darker top gradient
  const grad = ctx.createLinearGradient(0, -baseRadius, 0, baseRadius);
  grad.addColorStop(0, colors.primary);
  grad.addColorStop(1, colors.dark);
  
  ctx.fillStyle = grad;
  ctx.fill();
  
  ctx.strokeStyle = colors.secondary;
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // Level indicator: concentric rings
  ctx.shadowBlur = 0;
  for (let i = 1; i <= level; i++) {
    drawHexagon(ctx, baseRadius - i * 4);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  
  // Pulsing animation when producing units
  if (!isNeutral && tower.enabledUnits.size > 0 && level > 0) {
    const stats = TOWER_LEVEL_STATS[level];
    if (stats.productionInterval < Infinity) {
      const progress = 1 - (tower.productionTimer / stats.productionInterval);
      if (progress > 0.8) {
        const pulseSize = (progress - 0.8) * 5 * baseRadius;
        ctx.beginPath();
        drawHexagon(ctx, baseRadius + pulseSize);
        ctx.strokeStyle = `rgba(255,255,255,${1 - (progress - 0.8) * 5})`;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  
  // XP progress ring (subtle arc around base)
  if (!isNeutral && xpToNextLevel < Infinity) {
    ctx.beginPath();
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (xp / xpToNextLevel) * Math.PI * 2;
    ctx.arc(0, 0, baseRadius + 6, startAngle, endAngle);
    ctx.strokeStyle = '#ffd600'; // Gold XP color
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  
  // HP bar above tower (only visible when damaged)
  if (hp < maxHp) {
    const hpPercent = Math.max(0, hp / maxHp);
    const barWidth = 30;
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(-barWidth/2, -baseRadius - 15, barWidth, 4);
    ctx.fillStyle = isNeutral ? '#aaaaaa' : '#00ff00';
    ctx.fillRect(-barWidth/2, -baseRadius - 15, barWidth * hpPercent, 4);
  }
  
  ctx.restore();
}

function drawHexagon(ctx: CanvasRenderingContext2D, radius: number) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = Math.cos(angle) * radius;
    const py = Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}
