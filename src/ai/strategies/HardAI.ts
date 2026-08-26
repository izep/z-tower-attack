import { Faction, UnitType, TowerState } from '../../types/index.js';
import { AIEvaluator } from '../AIEvaluator.js';
import { EntityManager } from '../../ecs/EntityManager.js';
import { PathSystem } from '../../ecs/systems/PathSystem.js';

export class HardAI {
  execute(faction: Faction, entityManager: EntityManager, pathSystem: PathSystem): void {
    const towers = entityManager.getAllTowers();
    const myTowers = towers.filter(t => t.faction === faction);
    
    if (myTowers.length === 0) return;
    
    const balance = AIEvaluator.getStrengthBalance(faction, entityManager);
    
    for (const source of myTowers) {
      const myPaths = entityManager.getOutgoingPaths(source.id).filter(p => p.active);
      
      let target: TowerState | null = null;
      if (balance < 0.8) {
        // Defensive: reinforce weak allied towers
        target = AIEvaluator.findBestReinforcement(faction, entityManager, source) || AIEvaluator.findBestTarget(faction, entityManager, source);
      } else {
        // Offensive: coordinate attacks
        target = AIEvaluator.findBestTarget(faction, entityManager, source);
      }
      
      if (target) {
        if (myPaths.length < source.level) {
          if (pathSystem.canCreatePath(source.id, target.id, faction)) {
            pathSystem.createPath(source.id, target.id, faction);
          }
        } else {
          // Actively manage paths
          let worstScore = Infinity;
          let worstPathId: string | null = null;
          
          for (const p of myPaths) {
            const tTarget = entityManager.getTower(p.targetId);
            const score = tTarget ? AIEvaluator.scoreTower(tTarget, towers, faction) : -1;
            if (score < worstScore) {
              worstScore = score;
              worstPathId = p.id;
            }
          }
          
          const newTargetScore = AIEvaluator.scoreTower(target, towers, faction);
          if (worstPathId && newTargetScore > worstScore + 15) {
            pathSystem.removePath(worstPathId);
            if (pathSystem.canCreatePath(source.id, target.id, faction)) {
              pathSystem.createPath(source.id, target.id, faction);
            }
          }
        }
        
        // Counter unit types smartly
        const tower = entityManager.getTower(source.id);
        if (tower) {
          if (target.faction === faction) {
            // Reinforcing: use scouts for speed
            tower.enabledUnits.add(UnitType.Scout);
          } else {
            // Attacking
            if (target.level >= 3) {
              tower.enabledUnits.add(UnitType.Tank);
            } else {
              tower.enabledUnits.add(UnitType.Soldier);
            }
          }
        }
      }
    }
  }
}
