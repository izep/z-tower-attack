import { GameState, PathState, FACTION_COLORS, Vec2, Faction } from '../types/index.js';

/**
 * Renders all paths between towers and path previews.
 * 
 * @param ctx The canvas 2D rendering context
 * @param state The current game state
 * @param time Current time in seconds
 */
export function renderPaths(ctx: CanvasRenderingContext2D, state: GameState, time: number) {
  ctx.save();
  
  // Render active and fading paths
  for (const path of state.paths.values()) {
    renderPath(ctx, path, state, time);
  }

  // Render path preview when player is selecting a target
  if (state.pathPreview) {
    const { sourceId, targetPos } = state.pathPreview;
    const source = state.towers.get(sourceId);
    if (source) {
      // Basic check for invalidity can be expanded based on game logic
      // In this stateless rendering we assume it's valid unless passed explicitly,
      // but if we don't have that info here, we'll draw it as valid or invalid based on logic.
      // Currently, pathPreview doesn't store 'isValid', so we assume valid.
      renderPreviewPath(ctx, source.position, targetPos, source.faction, time, false);
    }
  }
  
  ctx.restore();
}

function renderPath(ctx: CanvasRenderingContext2D, path: PathState, state: GameState, time: number) {
  const source = state.towers.get(path.sourceId);
  const target = state.towers.get(path.targetId);
  if (!source || !target) return;
  
  const colors = FACTION_COLORS[path.faction];
  
  ctx.beginPath();
  ctx.moveTo(source.position.x, source.position.y);
  ctx.lineTo(target.position.x, target.position.y);
  
  // Thicker line for higher-level source towers
  const baseWidth = 2 + source.level;
  
  ctx.lineWidth = baseWidth;
  ctx.strokeStyle = path.active ? colors.primary : colors.secondary;
  // Fading/dimming for inactive paths
  ctx.globalAlpha = path.active ? 0.6 : 0.2;
  
  // Glowing line
  ctx.shadowColor = colors.glow;
  ctx.shadowBlur = path.active ? 15 : 5;
  
  ctx.stroke();
  
  if (path.active) {
    // Animated dashes that flow in the direction units travel
    ctx.shadowBlur = 0;
    ctx.setLineDash([12, 18]);
    ctx.lineDashOffset = -time * 60; // flow speed
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1, baseWidth * 0.4);
    ctx.globalAlpha = 0.8;
    ctx.stroke();
    ctx.setLineDash([]);
  }
  
  ctx.globalAlpha = 1.0;
}

/**
 * Renders a dashed preview line.
 */
export function renderPreviewPath(ctx: CanvasRenderingContext2D, start: Vec2, end: Vec2, faction: Faction, time: number, isInvalid: boolean) {
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  
  ctx.lineWidth = 3;
  ctx.strokeStyle = isInvalid ? '#ff1744' : (FACTION_COLORS[faction]?.primary || '#ffffff');
  
  // Dashed line
  ctx.setLineDash([10, 10]);
  ctx.lineDashOffset = -time * 40;
  
  if (isInvalid) {
    ctx.shadowColor = 'rgba(255, 23, 68, 0.6)';
  } else {
    ctx.shadowColor = FACTION_COLORS[faction]?.glow || 'rgba(255,255,255,0.4)';
  }
  ctx.shadowBlur = 10;
  
  ctx.stroke();
  
  // Reset context states
  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
}
