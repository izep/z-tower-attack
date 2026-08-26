import { EntityManager } from '../EntityManager.js';
import { EventBus, Events } from '../../utils/EventBus.js';
import { BASE_UNIT_SPEED, UNIT_PASS_XP, UNIT_HEAL_AMOUNT, MAX_TOWER_LEVEL, TOWER_LEVEL_STATS } from '../../types/index.js';
import { distance } from '../../utils/Vec2.js';

export class UnitSystem {
  constructor(private entityManager: EntityManager, private eventBus: EventBus) {}

  public update(dt: number): void {
    const units = this.entityManager.getAllUnits();
    
    for (const unit of units) {
      if (!unit.alive) {
        this.entityManager.removeUnit(unit.id);
        continue;
      }
      
      const path = this.entityManager.getPath(unit.pathId);
      if (!path) {
        this.entityManager.removeUnit(unit.id);
        continue;
      }
      
      const sourceTower = this.entityManager.getTower(path.sourceId);
      const targetTower = this.entityManager.getTower(path.targetId);
      
      if (!sourceTower || !targetTower) {
        this.entityManager.removeUnit(unit.id);
        continue;
      }
      
      const pathLength = distance(sourceTower.position, targetTower.position);
      const progressDelta = (unit.speed * BASE_UNIT_SPEED * dt) / pathLength;
      
      if (unit.direction === 'forward') {
        unit.progress += progressDelta;
      } else {
        unit.progress -= progressDelta;
      }
      
      // End of path logic
      if (unit.progress >= 1.0 && unit.direction === 'forward') {
        if (targetTower.faction === unit.faction) {
          // Allied tower
          if (targetTower.level < MAX_TOWER_LEVEL) {
            targetTower.xp += UNIT_PASS_XP;
            while (targetTower.level < MAX_TOWER_LEVEL && targetTower.xp >= targetTower.xpToNextLevel) {
              targetTower.xp -= targetTower.xpToNextLevel;
              targetTower.level += 1;
              const newStats = TOWER_LEVEL_STATS[targetTower.level];
              targetTower.maxHp = newStats.maxHp;
              targetTower.xpToNextLevel = newStats.xpRequired;
              this.eventBus.emit(Events.TOWER_LEVELED_UP, { towerId: targetTower.id, level: targetTower.level });
            }
          }
          
          targetTower.hp = Math.min(targetTower.hp + UNIT_HEAL_AMOUNT, targetTower.maxHp);
          
          unit.alive = false;
          this.entityManager.removeUnit(unit.id);
        } else {
          // Handled by CombatSystem
          unit.progress = 1.0; 
        }
      } else if (unit.progress <= 0.0 && unit.direction === 'backward') {
        unit.alive = false;
        this.entityManager.removeUnit(unit.id);
      }
    }
  }
}
