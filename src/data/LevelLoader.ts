import { LevelData } from '../types/index.js';
import { levels } from './levels/index.js';

export class LevelLoader {
  static getLevelById(id: string): LevelData | undefined {
    return levels.find((l) => l.id === id);
  }

  static getAllLevels(): LevelData[] {
    return levels;
  }

  static getLevelsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): LevelData[] {
    return levels.filter((l) => l.difficulty === difficulty);
  }
}
