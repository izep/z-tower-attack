import { Rect, Vec2 } from '../types/index.js';

export interface ButtonStyle {
  background: string;
  color: string;
  fontSize: number;
  borderRadius?: number;
}

export class Button {
  private rect: Rect;
  private label: string;
  private style: ButtonStyle;
  private disabled: boolean = false;
  private pressed: boolean = false;

  constructor(rect: Rect, label: string, style: ButtonStyle) {
    this.rect = rect;
    this.label = label;
    this.style = style;
  }

  setDisabled(disabled: boolean) {
    this.disabled = disabled;
  }

  setPressed(pressed: boolean) {
    this.pressed = pressed;
  }

  hitTest(pos: Vec2): boolean {
    return (
      !this.disabled &&
      pos.x >= this.rect.x &&
      pos.x <= this.rect.x + this.rect.width &&
      pos.y >= this.rect.y &&
      pos.y <= this.rect.y + this.rect.height
    );
  }

  render(ctx: CanvasRenderingContext2D) {
    ctx.save();
    
    // Draw background
    ctx.globalAlpha = this.disabled ? 0.5 : 1.0;
    ctx.fillStyle = this.pressed ? '#555' : this.style.background;
    
    const r = this.style.borderRadius || 8;
    ctx.beginPath();
    ctx.roundRect(this.rect.x, this.rect.y, this.rect.width, this.rect.height, r);
    ctx.fill();

    // Draw text
    ctx.fillStyle = this.style.color;
    ctx.font = `bold ${this.style.fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      this.label,
      this.rect.x + this.rect.width / 2,
      this.rect.y + this.rect.height / 2
    );

    ctx.restore();
  }
}
