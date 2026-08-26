import {
  GameState,
  TowerState,
  UnitState,
  PathState,
  ObstacleState,
  Faction,
  LevelData,
  TOWER_LEVEL_STATS,
  GameSpeed,
  UnitType,
} from '../types/index.js';
import { vec2 } from '../utils/Vec2.js';

export class EntityManager {
  private idCounters = {
    tower: 0,
    unit: 0,
    path: 0,
    obs: 0,
  };

  private state: GameState = {
    towers: new Map(),
    units: new Map(),
    paths: new Map(),
    obstacles: new Map(),
    selectedTowerId: null,
    pathPreview: null,
    gameSpeed: GameSpeed.Normal,
    gameTime: 0,
    isGameOver: false,
    winner: null,
    levelId: '',
  };

  public generateId(prefix: 'tower' | 'unit' | 'path' | 'obs'): string {
    this.idCounters[prefix]++;
    return `${prefix}-${this.idCounters[prefix]}`;
  }

  public getGameState(): GameState {
    return this.state;
  }

  public clearAll(): void {
    this.state.towers.clear();
    this.state.units.clear();
    this.state.paths.clear();
    this.state.obstacles.clear();
    this.state.selectedTowerId = null;
    this.state.pathPreview = null;
    this.state.gameTime = 0;
    this.state.isGameOver = false;
    this.state.winner = null;
    this.state.levelId = '';
    
    this.idCounters = { tower: 0, unit: 0, path: 0, obs: 0 };
  }

  public initFromLevel(levelData: LevelData): void {
    this.clearAll();
    this.state.levelId = levelData.id;

    for (const t of levelData.towers) {
      const stats = TOWER_LEVEL_STATS[t.level] || TOWER_LEVEL_STATS[0];
      const towerId = t.id || this.generateId('tower');
      const tower: TowerState = {
        id: towerId,
        position: vec2(t.x, t.y),
        faction: t.faction,
        level: t.level,
        hp: stats.maxHp,
        maxHp: stats.maxHp,
        xp: 0,
        xpToNextLevel: stats.xpRequired,
        enabledUnits: new Set([UnitType.Scout, UnitType.Soldier, UnitType.Tank]),
        productionTimer: stats.productionInterval,
        productionIndex: 0,
        pathIndex: 0,
      };
      this.state.towers.set(towerId, tower);
    }

    for (const o of levelData.obstacles) {
      const obsId = o.id || this.generateId('obs');
      const obs: ObstacleState = {
        id: obsId,
        position: vec2(o.x, o.y),
        width: o.width,
        height: o.height,
        type: o.type,
      };
      this.state.obstacles.set(obsId, obs);
    }
  }

  // --- Towers CRUD ---
  public addTower(tower: TowerState): void {
    this.state.towers.set(tower.id, tower);
  }

  public getTower(id: string): TowerState | undefined {
    return this.state.towers.get(id);
  }

  public updateTower(id: string, updates: Partial<TowerState>): void {
    const t = this.state.towers.get(id);
    if (t) {
      Object.assign(t, updates);
    }
  }

  public removeTower(id: string): void {
    this.state.towers.delete(id);
  }

  // --- Units CRUD ---
  public addUnit(unit: UnitState): void {
    this.state.units.set(unit.id, unit);
  }

  public getUnit(id: string): UnitState | undefined {
    return this.state.units.get(id);
  }

  public updateUnit(id: string, updates: Partial<UnitState>): void {
    const u = this.state.units.get(id);
    if (u) {
      Object.assign(u, updates);
    }
  }

  public removeUnit(id: string): void {
    this.state.units.delete(id);
  }

  // --- Paths CRUD ---
  public addPath(path: PathState): void {
    this.state.paths.set(path.id, path);
  }

  public getPath(id: string): PathState | undefined {
    return this.state.paths.get(id);
  }

  public updatePath(id: string, updates: Partial<PathState>): void {
    const p = this.state.paths.get(id);
    if (p) {
      Object.assign(p, updates);
    }
  }

  public removePath(id: string): void {
    this.state.paths.delete(id);
  }

  // --- Obstacles CRUD ---
  public addObstacle(obs: ObstacleState): void {
    this.state.obstacles.set(obs.id, obs);
  }

  public getObstacle(id: string): ObstacleState | undefined {
    return this.state.obstacles.get(id);
  }

  public removeObstacle(id: string): void {
    this.state.obstacles.delete(id);
  }

  // --- Queries ---
  public getTowersByFaction(faction: Faction): TowerState[] {
    return Array.from(this.state.towers.values()).filter(t => t.faction === faction);
  }

  public getPathsForTower(towerId: string): PathState[] {
    return Array.from(this.state.paths.values()).filter(p => p.sourceId === towerId || p.targetId === towerId);
  }

  public getOutgoingPaths(towerId: string): PathState[] {
    return Array.from(this.state.paths.values()).filter(p => p.sourceId === towerId);
  }

  public getUnitsOnPath(pathId: string): UnitState[] {
    return Array.from(this.state.units.values()).filter(u => u.pathId === pathId);
  }

  public getAllTowers(): TowerState[] {
    return Array.from(this.state.towers.values());
  }

  public getAllUnits(): UnitState[] {
    return Array.from(this.state.units.values());
  }

  public getAllPaths(): PathState[] {
    return Array.from(this.state.paths.values());
  }

  public getAllObstacles(): ObstacleState[] {
    return Array.from(this.state.obstacles.values());
  }
}
