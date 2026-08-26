import { Button } from './Button.js';
import { GameSpeed, Faction } from '../types/index.js';
import { gameEvents } from '../utils/EventBus.js';

export class HUD {
  private pauseBtn: Button;
  private speedBtn: Button;
  private speed: GameSpeed = GameSpeed.Normal;
  private width: number;
  private levelName: string;

  constructor(width: number, levelName: string) {
    this.width = width;
    this.levelName = levelName;
    
    this.pauseBtn = new Button({x: 20, y: 20, width: 44, height: 44}, '||', {background: '#333', color: '#fff', fontSize: 16});
    this.speedBtn = new Button({x: width - 64, y: 20, width: 44, height: 44}, '1x', {background: '#333', color: '#fff', fontSize: 16});
  }

  setSpeed(speed: GameSpeed) {
    this.speed = speed;
    let label = '1x';
    if (speed === GameSpeed.Fast) label = '2x';
    if (speed === GameSpeed.UltraFast) label = '3x';
    if (speed === GameSpeed.Paused) label = '||';
    this.speedBtn = new Button({x: this.width - 64, y: 20, width: 44, height: 44}, label, {background: '#333', color: '#fff', fontSize: 16});
  }

  handleTouchStart(pos: {x: number, y: number}): boolean {
    if (this.pauseBtn.hitTest(pos)) {
      gameEvents.emit('ui:pause');
      return true;
    }
    if (this.speedBtn.hitTest(pos)) {
      let next = GameSpeed.Normal;
      if (this.speed === GameSpeed.Normal) next = GameSpeed.Fast;
      else if (this.speed === GameSpeed.Fast) next = GameSpeed.UltraFast;
      else if (this.speed === GameSpeed.UltraFast) next = GameSpeed.Normal;
      gameEvents.emit('ui:speed', next);
      return true;
    }
    return false;
  }

  render(ctx: CanvasRenderingContext2D, towerCounts?: Map<Faction, number>) {
    this.pauseBtn.render(ctx);
    this.speedBtn.render(ctx);

    ctx.fillStyle = '#fff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.levelName, this.width / 2, 42);
    
    if (towerCounts) {
       // Draw counts maybe? Not strictly required in MVP
    }
  }
}
