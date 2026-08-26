import { describe, it, expect } from 'vitest';
import { EntityManager } from './EntityManager.js';
import { Faction, UnitType, ObstacleType } from '../types/index.js';

describe('EntityManager', () => {
  it('initializes from level data correctly', () => {
    const em = new EntityManager();
    em.initFromLevel({
      id: 'level-01',
      name: 'Level 1',
      description: 'Test level',
      gridWidth: 10,
      gridHeight: 16,
      difficulty: 'easy',
      aiDifficulty: 'easy',
      towers: [
        { id: 'p1', x: 5, y: 14, faction: Faction.Player, level: 1 },
        { id: 'e1', x: 5, y: 2, faction: Faction.Enemy1, level: 1 },
      ],
      obstacles: [
        { id: 'o1', x: 5, y: 8, width: 2, height: 2, type: ObstacleType.Rock },
      ],
    });

    expect(em.getAllTowers()).toHaveLength(2);
    expect(em.getAllObstacles()).toHaveLength(1);
    expect(em.getTowersByFaction(Faction.Player)).toHaveLength(1);
    expect(em.getTowersByFaction(Faction.Enemy1)).toHaveLength(1);
  });

  it('handles CRUD operations for units, towers, and paths', () => {
    const em = new EntityManager();
    
    const unitId = em.generateId('unit');
    em.addUnit({
      id: unitId,
      type: UnitType.Soldier,
      faction: Faction.Player,
      hp: 5,
      maxHp: 5,
      speed: 1.5,
      damage: 3,
      pathId: 'path-1',
      progress: 0.2,
      direction: 'forward',
      alive: true,
    });

    expect(em.getUnit(unitId)).toBeDefined();
    em.updateUnit(unitId, { progress: 0.5 });
    expect(em.getUnit(unitId)?.progress).toBe(0.5);

    em.removeUnit(unitId);
    expect(em.getUnit(unitId)).toBeUndefined();
  });
});
