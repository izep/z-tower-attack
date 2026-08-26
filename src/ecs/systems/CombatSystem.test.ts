import { describe, it, expect } from 'vitest';
import { EntityManager } from '../EntityManager.js';
import { CombatSystem } from './CombatSystem.js';
import { EventBus, Events } from '../../utils/EventBus.js';
import { Faction, UnitType } from '../../types/index.js';

describe('CombatSystem', () => {
  it('handles tower assault and capture', () => {
    const em = new EntityManager();
    const eventBus = new EventBus();
    const combat = new CombatSystem(em, eventBus);

    // Setup towers
    em.addTower({
      id: 'tower-player',
      position: { x: 100, y: 100 },
      faction: Faction.Player,
      level: 1,
      hp: 20,
      maxHp: 20,
      xp: 0,
      xpToNextLevel: 45,
      enabledUnits: new Set([UnitType.Soldier]),
      productionTimer: 4.0,
      productionIndex: 0,
      pathIndex: 0,
    });

    em.addTower({
      id: 'tower-enemy',
      position: { x: 100, y: 300 },
      faction: Faction.Enemy1,
      level: 1,
      hp: 3, // Low HP so it gets captured
      maxHp: 20,
      xp: 0,
      xpToNextLevel: 45,
      enabledUnits: new Set([UnitType.Soldier]),
      productionTimer: 4.0,
      productionIndex: 0,
      pathIndex: 0,
    });

    em.addPath({
      id: 'path-1',
      sourceId: 'tower-player',
      targetId: 'tower-enemy',
      faction: Faction.Player,
      active: true,
    });

    // Add attacking unit reaching target
    em.addUnit({
      id: 'unit-1',
      type: UnitType.Soldier,
      faction: Faction.Player,
      hp: 5,
      maxHp: 5,
      speed: 1.5,
      damage: 3,
      pathId: 'path-1',
      progress: 1.0,
      direction: 'forward',
      alive: true,
    });

    let captured = false;
    eventBus.on(Events.TOWER_CAPTURED, () => {
      captured = true;
    });

    combat.update(0.016);

    const enemyTower = em.getTower('tower-enemy');
    expect(enemyTower?.faction).toBe(Faction.Player);
    expect(captured).toBe(true);
  });
});
