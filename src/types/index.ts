// ============================================================
// Z Tower Attack — Core Type Definitions
// ============================================================

// --- Enums ---

export enum Faction {
  Player = 'player',
  Enemy1 = 'enemy-1',
  Enemy2 = 'enemy-2',
  Enemy3 = 'enemy-3',
  Enemy4 = 'enemy-4',
  Enemy5 = 'enemy-5',
  Neutral = 'neutral',
}

export enum UnitType {
  Scout = 'scout',
  Soldier = 'soldier',
  Tank = 'tank',
}

export enum ObstacleType {
  Rock = 'rock',
  Wall = 'wall',
  Mountain = 'mountain',
  Forest = 'forest',
  Water = 'water',
}

export enum SceneType {
  Menu = 'menu',
  LevelSelect = 'level-select',
  Game = 'game',
  Results = 'results',
}

export enum GameSpeed {
  Paused = 0,
  Normal = 1,
  Fast = 2,
  UltraFast = 3,
}

// --- Interfaces ---

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Circle {
  x: number;
  y: number;
  radius: number;
}

export interface UnitStats {
  hp: number;
  speed: number;       // multiplier (1.0 = base speed)
  damage: number;
}

export interface TowerLevelStats {
  maxPaths: number;
  productionInterval: number;  // seconds
  maxHp: number;
  damage: number;              // damage dealt to arriving enemy units
  xpRequired: number;          // XP to reach NEXT level
}

// --- Game Entity Interfaces ---

export interface TowerState {
  id: string;
  position: Vec2;
  faction: Faction;
  level: number;
  hp: number;
  maxHp: number;
  xp: number;
  xpToNextLevel: number;
  enabledUnits: Set<UnitType>;
  productionTimer: number;
  productionIndex: number;    // round-robin index for unit types
  pathIndex: number;          // round-robin index for paths
}

export interface UnitState {
  id: string;
  type: UnitType;
  faction: Faction;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  pathId: string;
  progress: number;           // 0.0 (source) → 1.0 (target)
  direction: 'forward' | 'backward';
  alive: boolean;
}

export interface PathState {
  id: string;
  sourceId: string;
  targetId: string;
  faction: Faction;
  active: boolean;            // false = no new units, existing continue
}

export interface ObstacleState {
  id: string;
  position: Vec2;
  width: number;
  height: number;
  type: ObstacleType;
}

// --- Level Data ---

export interface LevelTowerDef {
  id: string;
  x: number;
  y: number;
  faction: Faction;
  level: number;
}

export interface LevelObstacleDef {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: ObstacleType;
}

export interface TutorialStep {
  trigger: string;
  message: string;
  highlightId?: string;
}

export interface LevelData {
  id: string;
  name: string;
  description: string;
  gridWidth: number;
  gridHeight: number;
  difficulty: 'easy' | 'medium' | 'hard';
  aiDifficulty: 'easy' | 'medium' | 'hard';
  towers: LevelTowerDef[];
  obstacles: LevelObstacleDef[];
  tutorial?: {
    enabled: boolean;
    steps: TutorialStep[];
  };
}

// --- Game State ---

export interface GameState {
  towers: Map<string, TowerState>;
  units: Map<string, UnitState>;
  paths: Map<string, PathState>;
  obstacles: Map<string, ObstacleState>;
  selectedTowerId: string | null;
  pathPreview: { sourceId: string; targetPos: Vec2 } | null;
  gameSpeed: GameSpeed;
  gameTime: number;
  isGameOver: boolean;
  winner: Faction | null;
  levelId: string;
}

// --- Save Data ---

export interface LevelResult {
  stars: number;        // 1-3
  bestTime: number;     // seconds
  completed: boolean;
}

export interface SaveData {
  version: number;
  levels: Record<string, LevelResult>;
  settings: GameSettings;
}

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
}

// --- Scene Interface ---

export interface Scene {
  enter(data?: unknown): void;
  exit(): void;
  update(dt: number): void;
  render(ctx: CanvasRenderingContext2D, alpha: number): void;
  handleTouchStart(pos: Vec2): void;
  handleTouchMove(pos: Vec2): void;
  handleTouchEnd(pos: Vec2): void;
}

// --- Faction Colors ---

export const FACTION_COLORS: Record<Faction, { primary: string; secondary: string; glow: string; dark: string }> = {
  [Faction.Player]:  { primary: '#00e5ff', secondary: '#00b8d4', glow: 'rgba(0, 229, 255, 0.4)',  dark: '#006064' },
  [Faction.Enemy1]:  { primary: '#ff1744', secondary: '#d50000', glow: 'rgba(255, 23, 68, 0.4)',   dark: '#7f0000' },
  [Faction.Enemy2]:  { primary: '#ff9100', secondary: '#e65100', glow: 'rgba(255, 145, 0, 0.4)',   dark: '#7f2800' },
  [Faction.Enemy3]:  { primary: '#76ff03', secondary: '#64dd17', glow: 'rgba(118, 255, 3, 0.4)',   dark: '#1b5e20' },
  [Faction.Enemy4]:  { primary: '#e040fb', secondary: '#aa00ff', glow: 'rgba(224, 64, 251, 0.4)',  dark: '#4a0072' },
  [Faction.Enemy5]:  { primary: '#ffea00', secondary: '#ffd600', glow: 'rgba(255, 234, 0, 0.4)',   dark: '#7f7200' },
  [Faction.Neutral]: { primary: '#78909c', secondary: '#546e7a', glow: 'rgba(120, 144, 156, 0.3)', dark: '#37474f' },
};

// --- Unit Stats Table ---

export const UNIT_STATS: Record<UnitType, UnitStats> = {
  [UnitType.Scout]:   { hp: 2,  speed: 3.0, damage: 1 },
  [UnitType.Soldier]: { hp: 5,  speed: 1.5, damage: 3 },
  [UnitType.Tank]:    { hp: 12, speed: 0.75, damage: 5 },
};

// --- Tower Level Stats Table ---

export const TOWER_LEVEL_STATS: TowerLevelStats[] = [
  // Level 0
  { maxPaths: 0, productionInterval: Infinity, maxHp: 10,  damage: 1,  xpRequired: 30 },
  // Level 1
  { maxPaths: 1, productionInterval: 4.0,      maxHp: 20,  damage: 2,  xpRequired: 45 },
  // Level 2
  { maxPaths: 2, productionInterval: 3.0,      maxHp: 35,  damage: 3,  xpRequired: 60 },
  // Level 3
  { maxPaths: 3, productionInterval: 2.2,      maxHp: 55,  damage: 5,  xpRequired: 90 },
  // Level 4
  { maxPaths: 4, productionInterval: 1.6,      maxHp: 80,  damage: 7,  xpRequired: 120 },
  // Level 5
  { maxPaths: 5, productionInterval: 1.0,      maxHp: 110, damage: 10, xpRequired: Infinity },
];

// --- Constants ---

export const PASSIVE_XP_RATE = 1.0;           // XP per second (passive)
export const UNIT_PASS_XP = 3.0;              // XP per unit passing through
export const UNIT_HEAL_AMOUNT = 1;            // HP healed per unit passing through allied tower
export const BASE_UNIT_SPEED = 80;            // pixels per second (base, before multiplier)
export const MAX_TOWER_LEVEL = 5;
export const UNIT_TOWER_HEAL_ON_PRODUCE = 1;  // HP healed when tower produces a unit
