import { Scene, Vec2, SceneType } from '../../types/index.js';
import { Button } from '../../ui/Button.js';
import { SceneManager } from '../SceneManager.js';
import { SaveManager } from '../../utils/SaveManager.js';
import { LevelLoader } from '../../data/LevelLoader.js';

export class LevelSelectScene implements Scene {
  private backBtn!: Button;
  private levelBtns: {btn: Button, id: string, unlocked: boolean}[] = [];
  private sceneManager: SceneManager;
  private saveManager: SaveManager;
  private canvas: HTMLCanvasElement;
  private scrollY = 0;
  private lastTouchY = 0;

  constructor(sceneManager: SceneManager, saveManager: SaveManager, canvas: HTMLCanvasElement) {
    this.sceneManager = sceneManager;
    this.saveManager = saveManager;
    this.canvas = canvas;
  }

  /** Get the CSS pixel dimensions of the canvas */
  private getSize(): { w: number; h: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }

  enter() {
    const { w } = this.getSize();
    this.scrollY = 0;
    
    this.backBtn = new Button(
      { x: 20, y: 20, width: 80, height: 44 },
      'Back',
      { background: '#333', color: '#fff', fontSize: 16 }
    );

    this.levelBtns = [];
    const levels = LevelLoader.getAllLevels();
    const btnWidth = Math.min(300, w - 40);

    let y = 100;
    levels.forEach((l, index) => {
      const unlocked = this.saveManager.isLevelUnlocked(l.id, index);
      const btn = new Button(
        { x: w / 2 - btnWidth / 2, y, width: btnWidth, height: 60 },
        `${l.name}${unlocked ? '' : ' 🔒'}`,
        {
          background: unlocked ? '#00e5ff' : '#555',
          color: unlocked ? '#000' : '#888',
          fontSize: 18,
        }
      );
      this.levelBtns.push({ btn, id: l.id, unlocked });
      y += 80;
    });
  }

  exit() {}
  update(_dt: number) {}

  render(ctx: CanvasRenderingContext2D, _alpha: number) {
    const { w, h } = this.getSize();

    // Background
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SELECT LEVEL', w / 2, 50);

    this.backBtn.render(ctx);

    // Scrollable level list
    ctx.save();
    ctx.translate(0, this.scrollY);
    for (const lb of this.levelBtns) {
      lb.btn.render(ctx);
    }
    ctx.restore();
  }

  handleTouchStart(pos: Vec2) {
    this.lastTouchY = pos.y;

    if (this.backBtn.hitTest(pos)) {
      this.sceneManager.switchTo(SceneType.Menu);
      return;
    }

    const adjustedPos = { x: pos.x, y: pos.y - this.scrollY };
    for (const lb of this.levelBtns) {
      if (lb.btn.hitTest(adjustedPos) && lb.unlocked) {
        const levelData = LevelLoader.getLevelById(lb.id);
        if (levelData) {
          this.sceneManager.switchTo(SceneType.Game, levelData);
        }
        return;
      }
    }
  }

  handleTouchMove(pos: Vec2) {
    const dy = pos.y - this.lastTouchY;
    this.scrollY += dy;
    this.lastTouchY = pos.y;
  }

  handleTouchEnd(_pos: Vec2) {
  }
}
