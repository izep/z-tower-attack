import { Scene, Vec2, SceneType } from '../../types/index.js';
import { Button } from '../../ui/Button.js';
import { SceneManager } from '../SceneManager.js';
import { SaveManager } from '../../utils/SaveManager.js';

export class MenuScene implements Scene {
  private startBtn!: Button;
  private soundBtn!: Button;
  private musicBtn!: Button;
  private saveManager: SaveManager;
  private sceneManager: SceneManager;
  private canvas: HTMLCanvasElement;
  private time = 0;

  constructor(sceneManager: SceneManager, saveManager: SaveManager, canvas: HTMLCanvasElement) {
    this.sceneManager = sceneManager;
    this.saveManager = saveManager;
    this.canvas = canvas;
  }

  private getSize(): { w: number; h: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }

  enter() {
    const { w, h } = this.getSize();
    
    this.startBtn = new Button(
      { x: w / 2 - 100, y: h / 2, width: 200, height: 50 },
      'START GAME',
      { background: '#00e5ff', color: '#000', fontSize: 20 }
    );
    this.soundBtn = new Button(
      { x: w / 2 - 100, y: h / 2 + 70, width: 90, height: 44 },
      'Sound',
      { background: '#333', color: '#fff', fontSize: 16 }
    );
    this.musicBtn = new Button(
      { x: w / 2 + 10, y: h / 2 + 70, width: 90, height: 44 },
      'Music',
      { background: '#333', color: '#fff', fontSize: 16 }
    );

    const settings = this.saveManager.getSettings();
    this.soundBtn.setPressed(settings.soundEnabled);
    this.musicBtn.setPressed(settings.musicEnabled);
  }

  exit() {}

  update(dt: number) {
    this.time += dt;
  }

  render(ctx: CanvasRenderingContext2D, _alpha: number) {
    const { w, h } = this.getSize();

    // Background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, w, h);

    // Glowing title
    ctx.save();
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#00e5ff';
    ctx.shadowBlur = 10 + Math.sin(this.time * 2) * 5;
    ctx.fillText('Z TOWER ATTACK', w / 2, h / 3);
    ctx.restore();

    // Subtitle
    ctx.fillStyle = '#546e7a';
    ctx.font = '16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Strategic Tower Offense', w / 2, h / 3 + 40);

    this.startBtn.render(ctx);
    this.soundBtn.render(ctx);
    this.musicBtn.render(ctx);
  }

  handleTouchStart(pos: Vec2) {
    if (this.startBtn.hitTest(pos)) {
      this.sceneManager.switchTo(SceneType.LevelSelect);
    }
    if (this.soundBtn.hitTest(pos)) {
      const s = this.saveManager.getSettings();
      this.saveManager.updateSettings({ soundEnabled: !s.soundEnabled });
      this.soundBtn.setPressed(!s.soundEnabled);
    }
    if (this.musicBtn.hitTest(pos)) {
      const s = this.saveManager.getSettings();
      this.saveManager.updateSettings({ musicEnabled: !s.musicEnabled });
      this.musicBtn.setPressed(!s.musicEnabled);
    }
  }

  handleTouchMove(_pos: Vec2) {}
  handleTouchEnd(_pos: Vec2) {}
}
