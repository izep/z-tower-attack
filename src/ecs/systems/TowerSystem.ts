import { EntityManager } from '../EntityManager.js';
import { EventBus, Events } from '../../utils/EventBus.js';
import { PASSIVE_XP_RATE, MAX_TOWER_LEVEL, TOWER_LEVEL_STATS, UNIT_TOWER_HEAL_ON_PRODUCE, UnitType, UNIT_STATS } from '../../types/index.js';

export class TowerSystem {
  constructor(private entityManager: EntityManager, private eventBus: EventBus) {}

  public update(dt: number): void {
    const towers = this.entityManager.getAllTowers();

    for (const tower of towers) {
      if (tower.level === 0) continue;

      // 1. Passive XP Gain
      if (tower.level < MAX_TOWER_LEVEL) {
        tower.xp += PASSIVE_XP_RATE * dt;

        // Level-up
        while (tower.level < MAX_TOWER_LEVEL && tower.xp >= tower.xpToNextLevel) {
          tower.xp -= tower.xpToNextLevel;
          tower.level += 1;
          const newStats = TOWER_LEVEL_STATS[tower.level];
          tower.maxHp = newStats.maxHp;
          tower.xpToNextLevel = newStats.xpRequired;
          this.eventBus.emit(Events.TOWER_LEVELED_UP, { towerId: tower.id, level: tower.level });
        }
        
        if (tower.level >= MAX_TOWER_LEVEL) {
          tower.xp = 0;
        }
      }

      // 2. Production
      const outgoingPaths = this.entityManager.getOutgoingPaths(tower.id).filter(p => p.active);
      
      if (outgoingPaths.length > 0) {
        tower.productionTimer -= dt;
        
        if (tower.productionTimer <= 0) {
          // Spawn unit
          const path = outgoingPaths[tower.pathIndex % outgoingPaths.length];
          tower.pathIndex = (tower.pathIndex + 1) % outgoingPaths.length;
          
          const unitTypes = [UnitType.Scout, UnitType.Soldier, UnitType.Tank];
          let typeToSpawn: UnitType | null = null;
          
          for (let i = 0; i < unitTypes.length; i++) {
            const typeIndex = (tower.productionIndex + i) % unitTypes.length;
            const candidateType = unitTypes[typeIndex];
            if (tower.enabledUnits.has(candidateType)) {
              typeToSpawn = candidateType;
              tower.productionIndex = (typeIndex + 1) % unitTypes.length;
              break;
            }
          }
          
          if (typeToSpawn) {
            const unitStats = UNIT_STATS[typeToSpawn];
            const unitId = this.entityManager.generateId('unit');
            
            this.entityManager.addUnit({
              id: unitId,
              type: typeToSpawn,
              faction: tower.faction,
              hp: unitStats.hp,
              maxHp: unitStats.hp,
              speed: unitStats.speed,
              damage: unitStats.damage,
              pathId: path.id,
              progress: 0.0,
              direction: 'forward',
              alive: true,
            });
            
            this.eventBus.emit(Events.UNIT_SPAWNED, { unitId, towerId: tower.id, pathId: path.id });
            
            // Heal tower
            tower.hp = Math.min(tower.hp + UNIT_TOWER_HEAL_ON_PRODUCE, tower.maxHp);
          }
          
          // Reset timer based on current level stats
          const stats = TOWER_LEVEL_STATS[tower.level];
          tower.productionTimer += stats.productionInterval;
        }
      }
    }
  }
}
