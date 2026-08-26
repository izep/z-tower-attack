import { Scene, Vec2, SceneType } from '../../types/index.js';
import { Button } from '../../ui/Button.js';
import { SceneManager } from '../SceneManager.js';
import { SaveManager } from '../../utils/SaveManager.js';
import { LevelLoader } from '../../data/LevelLoader.js';

interface ResultData {
  won: boolean;
  levelId: string;
  time: number;
}

export class ResultsScene implements Scene {
  private nextBtn!: Button;
  private retryBtn!: Button;
  private menuBtn!: Button;
  private sceneManager: SceneManager;
  private saveManager: SaveManager;
  private canvas: HTMLCanvasElement;
  private resultData: ResultData | null = null;

  constructor(sceneManager: SceneManager, saveManager: SaveManager, canvas: HTMLCanvasElement) {
    this.sceneManager = sceneManager;
    this.saveManager = saveManager;
    this.canvas = canvas;
  }

  private getSize(): { w: number; h: number } {
    const rect = this.canvas.getBoundingClientRect();
    return { w: rect.width, h: rect.height };
  }

  enter(data?: unknown) {
    this.resultData = data as ResultData;
    const { w, h } = this.getSize();

    this.nextBtn = new Button(
      { x: w / 2 - 100, y: h / 2, width: 200, height: 44 },
      'Next Level',
      { background: '#00e5ff', color: '#000', fontSize: 18 }
    );
    this.retryBtn = new Button(
      { x: w / 2 - 100, y: h / 2 + 60, width: 200, height: 44 },
      'Retry',
      { background: '#555', color: '#fff', fontSize: 18 }
    );
    this.menuBtn = new Button(
      { x: w / 2 - 100, y: h / 2 + 120, width: 200, height: 44 },
      'Level Select',
      { background: '#333', color: '#fff', fontSize: 18 }
    );

    if (this.resultData?.won) {
      this.saveManager.setLevelResult(this.resultData.levelId, {
        completed: true,
        stars: 3,
        bestTime: this.resultData.time,
      });
    }
  }

  exit() {}
  update(_dt: number) {}

  render(ctx: CanvasRenderingContext2D, _alpha: number) {
    const { w, h } = this.getSize();

    ctx.fillStyle = 'rgba(10, 10, 26, 0.95)';
    ctx.fillRect(0, 0, w, h);

    // Title
    ctx.save();
    ctx.fillStyle = this.resultData?.won ? '#00e5ff' : '#ff1744';
    ctx.font = 'bold 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = this.resultData?.won ? '#00e5ff' : '#ff1744';
    ctx.shadowBlur = 15;
    ctx.fillText(this.resultData?.won ? 'VICTORY' : 'DEFEAT', w / 2, h / 3);
    ctx.restore();

    // Stats
    ctx.fillStyle = '#fff';
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Time: ${Math.floor(this.resultData?.time || 0)}s`, w / 2, h / 3 + 50);

    if (this.resultData?.won) {
      this.nextBtn.render(ctx);
    }
    this.retryBtn.render(ctx);
    this.menuBtn.render(ctx);
  }

  handleTouchStart(pos: Vec2) {
    if (this.resultData?.won && this.nextBtn.hitTest(pos)) {
      this.sceneManager.switchTo(SceneType.LevelSelect);
    }
    if (this.retryBtn.hitTest(pos)) {
      if (this.resultData) {
        const levelData = LevelLoader.getLevelById(this.resultData.levelId);
        if (levelData) {
          this.sceneManager.switchTo(SceneType.Game, levelData);
        }
      }
    }
    if (this.menuBtn.hitTest(pos)) {
      this.sceneManager.switchTo(SceneType.LevelSelect);
    }
  }

  handleTouchMove(_pos: Vec2) {}
  handleTouchEnd(_pos: Vec2) {}
}
