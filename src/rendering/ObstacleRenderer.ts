import { GameState, ObstacleState, ObstacleType } from '../types/index.js';

/**
 * Renders all obstacles on the map.
 * 
 * @param ctx The canvas 2D rendering context
 * @param state The current game state
 * @param time Current time in seconds
 */
export function renderObstacles(ctx: CanvasRenderingContext2D, state: GameState, time: number) {
  ctx.save();
  
  for (const obstacle of state.obstacles.values()) {
    renderObstacle(ctx, obstacle, time);
  }
  
  ctx.restore();
}

function renderObstacle(ctx: CanvasRenderingContext2D, obs: ObstacleState, time: number) {
  const { position, width, height, type } = obs;
  const { x, y } = position;
  
  ctx.save();
  ctx.translate(x, y);
  
  // Drop shadow for all obstacles
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 15;
  ctx.shadowOffsetY = 8;

  switch(type) {
    case ObstacleType.Rock:
      renderRock(ctx, width, height);
      break;
      
    case ObstacleType.Wall:
      renderWall(ctx, width, height);
      break;
      
    case ObstacleType.Mountain:
      renderMountain(ctx, width, height);
      break;

    case ObstacleType.Forest:
      renderForest(ctx, width, height);
      break;

    case ObstacleType.Water:
      renderWater(ctx, width, height, time);
      break;
  }
  
  ctx.restore();
}

function renderRock(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#4a5568';
  ctx.beginPath();
  // Rough polygon shape
  ctx.moveTo(-width/2, 0);
  ctx.lineTo(-width/3, -height/2);
  ctx.lineTo(width/4, -height/2.2);
  ctx.lineTo(width/2, height/4);
  ctx.lineTo(0, height/2);
  ctx.lineTo(-width/2.2, height/3);
  ctx.closePath();
  ctx.fill();
  
  // Lighter edge highlights
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#a0aec0';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function renderWall(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#2d3748';
  ctx.fillRect(-width/2, -height/2, width, height);
  
  // Brick-like texture lines
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#1a202c';
  ctx.lineWidth = 2;
  
  // Horizontal lines
  for (let i = -height/2 + 10; i < height/2; i += 10) {
    ctx.beginPath();
    ctx.moveTo(-width/2, i);
    ctx.lineTo(width/2, i);
    ctx.stroke();
  }
  
  // Vertical brick offsets (simplified)
  for (let i = -height/2; i < height/2; i += 10) {
    const isOffset = (Math.round((i + height/2)/10) % 2) === 0;
    const startX = isOffset ? -width/2 + 10 : -width/2 + 20;
    for (let j = startX; j < width/2; j += 20) {
      ctx.beginPath();
      ctx.moveTo(j, i);
      ctx.lineTo(j, i + 10);
      ctx.stroke();
    }
  }

  // Outer border
  ctx.strokeStyle = '#4a5568';
  ctx.strokeRect(-width/2, -height/2, width, height);
}

function renderMountain(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.fillStyle = '#4a5568';
  ctx.beginPath();
  // Triangular shape
  ctx.moveTo(-width/2, height/2);
  ctx.lineTo(0, -height/2);
  ctx.lineTo(width/2, height/2);
  ctx.closePath();
  ctx.fill();
  
  // Snow-cap effect
  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath();
  ctx.moveTo(-width/4, 0);
  ctx.lineTo(0, -height/2);
  ctx.lineTo(width/4, 0);
  ctx.lineTo(width/6, -height/6);
  ctx.lineTo(-width/6, -height/6);
  ctx.closePath();
  ctx.fill();
}

function renderForest(ctx: CanvasRenderingContext2D, width: number, height: number) {
  // Cluster of small tree shapes
  const trees = [
    { x: 0, y: 0, scale: 1 },
    { x: -width/4, y: height/4, scale: 0.8 },
    { x: width/4, y: height/4, scale: 0.9 },
    { x: -width/6, y: -height/4, scale: 0.7 },
    { x: width/5, y: -height/5, scale: 0.85 }
  ];
  
  // Trunks
  ctx.fillStyle = '#452c00';
  for (const tree of trees) {
    ctx.fillRect(tree.x - 2 * tree.scale, tree.y, 4 * tree.scale, 15 * tree.scale);
  }

  // Leaves
  ctx.fillStyle = '#22543d';
  for (const tree of trees) {
    ctx.beginPath();
    ctx.moveTo(tree.x - 12 * tree.scale, tree.y + 5 * tree.scale);
    ctx.lineTo(tree.x, tree.y - 20 * tree.scale);
    ctx.lineTo(tree.x + 12 * tree.scale, tree.y + 5 * tree.scale);
    ctx.closePath();
    ctx.fill();
  }
}

function renderWater(ctx: CanvasRenderingContext2D, width: number, height: number, time: number) {
  // Rounded rectangle
  ctx.fillStyle = '#2b6cb0';
  ctx.beginPath();
  ctx.roundRect(-width/2, -height/2, width, height, 15);
  ctx.fill();
  
  // Animated wave pattern (subtle sine distortion)
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#4299e1';
  ctx.lineWidth = 2;
  
  // Clip to bounds
  ctx.save();
  ctx.clip();
  
  ctx.beginPath();
  for (let waveY = -height/2 + 10; waveY < height/2; waveY += 15) {
    for (let x = -width/2; x < width/2; x += 5) {
      const yOffset = Math.sin(x * 0.1 + time * 2) * 3;
      if (x === -width/2) ctx.moveTo(x, waveY + yOffset);
      else ctx.lineTo(x, waveY + yOffset);
    }
  }
  ctx.stroke();
  ctx.restore();
}
