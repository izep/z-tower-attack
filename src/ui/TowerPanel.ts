import { TowerState, UnitType, Faction } from '../types/index.js';
import { Button } from './Button.js';
import { gameEvents } from '../utils/EventBus.js';

export class TowerPanel {
  private width: number;
  private height: number = 160;
  private yOffset: number = 160;
  private targetYOffset: number = 160;
  private buttons: Map<UnitType, Button> = new Map();
  private deleteButton: Button;
  private tower: TowerState | null = null;
  private screenHeight: number;

  constructor(screenWidth: number, screenHeight: number) {
    this.width = screenWidth;
    this.screenHeight = screenHeight;

    const btnWidth = 80;
    const btnSpacing = 20;
    const startX = (screenWidth - (btnWidth * 3 + btnSpacing * 2)) / 2;
    
    this.buttons.set(UnitType.Scout, new Button({x: startX, y: screenHeight - 80, width: btnWidth, height: 44}, 'Scout', {background: '#333', color: '#fff', fontSize: 14}));
    this.buttons.set(UnitType.Soldier, new Button({x: startX + btnWidth + btnSpacing, y: screenHeight - 80, width: btnWidth, height: 44}, 'Soldier', {background: '#333', color: '#fff', fontSize: 14}));
    this.buttons.set(UnitType.Tank, new Button({x: startX + (btnWidth + btnSpacing) * 2, y: screenHeight - 80, width: btnWidth, height: 44}, 'Tank', {background: '#333', color: '#fff', fontSize: 14}));
    
    this.deleteButton = new Button({x: screenWidth - 100, y: screenHeight - 140, width: 80, height: 44}, 'Delete Path', {background: '#d50000', color: '#fff', fontSize: 12});
  }

  show(tower: TowerState) {
    this.tower = tower;
    this.targetYOffset = 0;
    this.updateButtons();
  }

  hide() {
    this.targetYOffset = this.height;
    this.tower = null;
  }

  update(dt: number) {
    this.yOffset += (this.targetYOffset - this.yOffset) * 10 * dt;
    if (this.tower) {
        this.updateButtons();
    }
  }

  private updateButtons() {
    if (!this.tower) return;
    for (const [type, btn] of this.buttons.entries()) {
      btn.setPressed(this.tower.enabledUnits.has(type));
    }
  }

  handleTouchStart(pos: {x: number, y: number}): boolean {
    if (this.yOffset > 10 || !this.tower) return false;
    
    if (pos.y < this.screenHeight - this.height) return false;

    if (this.tower.faction === Faction.Player) {
      for (const [type, btn] of this.buttons.entries()) {
        if (btn.hitTest(pos)) {
          const enabled = !this.tower.enabledUnits.has(type);
          gameEvents.emit('tower:toggle-unit', this.tower.id, type, enabled);
          return true;
        }
      }
      
      if (this.deleteButton.hitTest(pos)) {
        gameEvents.emit('ui:delete-path-mode');
        return true;
      }
    }
    return true; 
  }

  render(ctx: CanvasRenderingContext2D) {
    if (this.yOffset >= this.height - 1) return;

    ctx.save();
    ctx.translate(0, this.yOffset);
    
    const y = this.screenHeight - this.height;
    
    ctx.fillStyle = 'rgba(20, 20, 20, 0.9)';
    ctx.fillRect(0, y, this.width, this.height);
    
    ctx.fillStyle = '#00e5ff';
    ctx.fillRect(0, y, this.width, 2);

    if (this.tower) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(`Level ${this.tower.level} Tower`, 20, y + 15);
      
      ctx.font = '14px sans-serif';
      ctx.fillText(`HP: ${Math.floor(this.tower.hp)}/${this.tower.maxHp}`, 20, y + 40);
      ctx.fillText(`XP: ${Math.floor(this.tower.xp)}/${this.tower.xpToNextLevel}`, 140, y + 40);
      
      if (this.tower.faction === Faction.Player) {
        for (const btn of this.buttons.values()) {
          btn.render(ctx);
        }
        this.deleteButton.render(ctx);
      }
    }
    
    ctx.restore();
  }
}
