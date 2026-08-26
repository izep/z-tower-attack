import { Scene, Vec2, SceneType, LevelData, GameSpeed, Faction, UnitType } from '../../types/index.js';
import { SceneManager } from '../SceneManager.js';
import { HUD } from '../../ui/HUD.js';
import { TowerPanel } from '../../ui/TowerPanel.js';
import { AIController } from '../../ai/AIController.js';
import { EntityManager } from '../../ecs/EntityManager.js';
import { Renderer } from '../../rendering/Renderer.js';
import { GameStateSystem } from '../../ecs/systems/GameStateSystem.js';
import { gameEvents } from '../../utils/EventBus.js';

export class GameScene implements Scene {
  private sceneManager: SceneManager;
  private canvas: HTMLCanvasElement;
  private entityManager!: EntityManager;
  private renderer!: Renderer;
  private gameStateSystem!: GameStateSystem;
  private aiControllers: AIController[] = [];
  
  private hud!: HUD;
  private towerPanel!: TowerPanel;
  
  private levelData!: LevelData;
  private isPaused = false;
  private speed = GameSpeed.Normal;

  constructor(sceneManager: SceneManager, canvas: HTMLCanvasElement) {
    this.sceneManager = sceneManager;
    this.canvas = canvas;
  }

  enter(data?: unknown) {
    this.levelData = data as LevelData;
    const w = this.canvas.width / (window.devicePixelRatio || 1);
    const h = this.canvas.height / (window.devicePixelRatio || 1);

    this.entityManager = new EntityManager();
    this.entityManager.initFromLevel(this.levelData);
    
    // Convert grid coordinates to screen coordinates
    const GRID_W = 10;
    const GRID_H = 16;
    const cellW = w / GRID_W;
    const cellH = h / GRID_H;

    for (const t of this.entityManager.getAllTowers()) {
      t.position.x = t.position.x * cellW + cellW / 2;
      t.position.y = t.position.y * cellH + cellH / 2;
    }
    
    for (const o of this.entityManager.getAllObstacles()) {
      o.position.x = o.position.x * cellW + cellW / 2;
      o.position.y = o.position.y * cellH + cellH / 2;
      o.width *= cellW;
      o.height *= cellH;
    }

    this.renderer = new Renderer();
    this.gameStateSystem = new GameStateSystem(this.entityManager, gameEvents);
    
    this.hud = new HUD(w, this.levelData.name);
    this.towerPanel = new TowerPanel(w, h);

    this.aiControllers = [];
    const factions = new Set<Faction>();
    for (const t of this.levelData.towers) {
      if (t.faction !== Faction.Player && t.faction !== Faction.Neutral) {
        factions.add(t.faction);
      }
    }
    
    for (const f of factions) {
      this.aiControllers.push(new AIController(f, this.levelData.aiDifficulty, this.entityManager, this.gameStateSystem.pathSystem));
    }

    gameEvents.on('ui:pause', this.onPause);
    gameEvents.on('ui:speed', this.onSpeed);
    gameEvents.on('tower:selected', this.onTowerSelected);
    gameEvents.on('tower:deselected', this.onTowerDeselected);
    gameEvents.on('tower:toggle-unit', this.onToggleUnit);
    gameEvents.on('ui:delete-path-mode', this.onDeletePath);
    gameEvents.on('game:won', this.onGameWon);
    gameEvents.on('game:lost', this.onGameLost);
    
    this.speed = GameSpeed.Normal;
    this.isPaused = false;
  }

  exit() {
    gameEvents.off('ui:pause', this.onPause);
    gameEvents.off('ui:speed', this.onSpeed);
    gameEvents.off('tower:selected', this.onTowerSelected);
    gameEvents.off('tower:deselected', this.onTowerDeselected);
    gameEvents.off('tower:toggle-unit', this.onToggleUnit);
    gameEvents.off('ui:delete-path-mode', this.onDeletePath);
    gameEvents.off('game:won', this.onGameWon);
    gameEvents.off('game:lost', this.onGameLost);
  }

  private onDeletePath = () => {
    const selectedTowerId = this.entityManager.getGameState().selectedTowerId;
    if (selectedTowerId) {
      const paths = this.entityManager.getOutgoingPaths(selectedTowerId).filter(p => p.active);
      if (paths.length > 0) {
        // Remove the last active outgoing path
        const lastPath = paths[paths.length - 1];
        this.gameStateSystem.pathSystem.removePath(lastPath.id);
      }
    }
  };

  private onPause = () => {
    this.isPaused = !this.isPaused;
    this.hud.setSpeed(this.isPaused ? GameSpeed.Paused : this.speed);
  };

  private onSpeed = (...args: unknown[]) => {
    const speed = args[0] as GameSpeed;
    this.speed = speed;
    this.hud.setSpeed(speed);
  };

  private onTowerSelected = (...args: unknown[]) => {
    const towerId = args[0] as string;
    this.entityManager.getGameState().selectedTowerId = towerId;
    const tower = this.entityManager.getTower(towerId);
    if (tower) {
      this.towerPanel.show(tower);
    }
  };

  private onTowerDeselected = () => {
    this.entityManager.getGameState().selectedTowerId = null;
    this.towerPanel.hide();
  };

  private onToggleUnit = (...args: unknown[]) => {
    const towerId = args[0] as string;
    const unitType = args[1] as UnitType;
    const enabled = args[2] as boolean;
    const tower = this.entityManager.getTower(towerId);
    if (tower) {
      if (enabled) {
        tower.enabledUnits.add(unitType);
      } else {
        tower.enabledUnits.delete(unitType);
      }
    }
  };

  private onGameWon = () => {
    this.sceneManager.switchTo(SceneType.Results, { won: true, levelId: this.levelData.id, time: this.entityManager.getGameState().gameTime });
  };

  private onGameLost = () => {
    this.sceneManager.switchTo(SceneType.Results, { won: false, levelId: this.levelData.id, time: this.entityManager.getGameState().gameTime });
  };

  update(dt: number) {
    if (this.isPaused) return;

    let timeStep = dt;
    if (this.speed === GameSpeed.Fast) timeStep *= 2;
    if (this.speed === GameSpeed.UltraFast) timeStep *= 3;

    this.gameStateSystem.update(timeStep);
    this.renderer.update(timeStep);
    
    for (const ai of this.aiControllers) {
      ai.update(timeStep);
    }
    
    this.towerPanel.update(dt);
  }

  render(ctx: CanvasRenderingContext2D, alpha: number) {
    const w = this.canvas.width / (window.devicePixelRatio || 1);
    const h = this.canvas.height / (window.devicePixelRatio || 1);
    this.renderer.render(ctx, this.entityManager.getGameState(), w, h, alpha);
    this.hud.render(ctx);
    this.towerPanel.render(ctx);
  }

  handleTouchStart(pos: Vec2) {
    if (this.hud.handleTouchStart(pos)) return;
    if (this.towerPanel.handleTouchStart(pos)) return;
    
    const state = this.entityManager.getGameState();
    const TOWER_RADIUS = 30; // Approx tap area
    let tappedTower = null;

    for (const t of this.entityManager.getAllTowers()) {
      const dx = t.position.x - pos.x;
      const dy = t.position.y - pos.y;
      if (dx * dx + dy * dy <= TOWER_RADIUS * TOWER_RADIUS) {
        tappedTower = t;
        break;
      }
    }

    if (tappedTower) {
      if (state.selectedTowerId && state.selectedTowerId !== tappedTower.id) {
        // Try to create path
        const sourceTower = this.entityManager.getTower(state.selectedTowerId);
        if (sourceTower && sourceTower.faction === Faction.Player) {
          this.gameStateSystem.pathSystem.createPath(sourceTower.id, tappedTower.id, sourceTower.faction);
        }
        gameEvents.emit('tower:deselected');
      } else {
        gameEvents.emit('tower:selected', tappedTower.id);
      }
    } else {
      gameEvents.emit('tower:deselected');
    }
  }

  handleTouchMove(_pos: Vec2) {
    // Optional: add path dragging visual
  }

  handleTouchEnd(_pos: Vec2) {
    // Optional: finish path drag
  }
}
