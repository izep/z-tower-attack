// ============================================================
// SaveManager — localStorage Persistence
// ============================================================

import type { SaveData, LevelResult, GameSettings } from '../types/index.js';

const SAVE_KEY = 'z-tower-attack-save';
const SAVE_VERSION = 1;

function defaultSettings(): GameSettings {
  return {
    soundEnabled: true,
    musicEnabled: true,
  };
}

function defaultSave(): SaveData {
  return {
    version: SAVE_VERSION,
    levels: {},
    settings: defaultSettings(),
  };
}

export class SaveManager {
  private data: SaveData;

  constructor() {
    this.data = this.load();
  }

  private load(): SaveData {
    try {
      if (typeof localStorage === 'undefined') return defaultSave();
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const parsed = JSON.parse(raw) as SaveData;
      if (parsed.version !== SAVE_VERSION) {
        // Could add migration logic here
        return defaultSave();
      }
      return parsed;
    } catch {
      return defaultSave();
    }
  }

  save(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(SAVE_KEY, JSON.stringify(this.data));
      }
    } catch {
      console.warn('Failed to save game data');
    }
  }

  getLevelResult(levelId: string): LevelResult | undefined {
    return this.data.levels[levelId];
  }

  setLevelResult(levelId: string, result: LevelResult): void {
    const existing = this.data.levels[levelId];
    if (!existing || result.stars > existing.stars || result.bestTime < existing.bestTime) {
      this.data.levels[levelId] = {
        completed: result.completed,
        stars: existing ? Math.max(existing.stars, result.stars) : result.stars,
        bestTime: existing ? Math.min(existing.bestTime, result.bestTime) : result.bestTime,
      };
    }
    this.save();
  }

  isLevelUnlocked(_levelId: string, levelIndex: number): boolean {
    if (levelIndex === 0) return true;
    // A level is unlocked if the previous level is completed
    const prevLevelId = `level-${String(levelIndex).padStart(2, '0')}`;
    return this.data.levels[prevLevelId]?.completed ?? false;
  }

  getSettings(): GameSettings {
    return { ...this.data.settings };
  }

  updateSettings(settings: Partial<GameSettings>): void {
    this.data.settings = { ...this.data.settings, ...settings };
    this.save();
  }

  resetAll(): void {
    this.data = defaultSave();
    this.save();
  }
}
