import { Faction, UnitType, TowerState } from '../../types/index.js';
import { AIEvaluator } from '../AIEvaluator.js';
import { EntityManager } from '../../ecs/EntityManager.js';
import { PathSystem } from '../../ecs/systems/PathSystem.js';

export class MediumAI {
  execute(faction: Faction, entityManager: EntityManager, pathSystem: PathSystem): void {
    const towers = entityManager.getAllTowers();
    const myTowers = towers.filter(t => t.faction === faction);
    
    if (myTowers.length === 0) return;
    
    for (const source of myTowers) {
      const myPaths = entityManager.getOutgoingPaths(source.id).filter(p => p.active);
      
      // Determine if we should attack or reinforce
      const target = AIEvaluator.findBestTarget(faction, entityManager, source);
      
      if (target && myPaths.length < source.level) {
        if (pathSystem.canCreatePath(source.id, target.id, faction)) {
          pathSystem.createPath(source.id, target.id, faction);
        }
        
        // Switch to tanks for attacking sometimes
        if (Math.random() > 0.5 && source.level >= 3) {
          const tower = entityManager.getTower(source.id);
          if (tower) {
            tower.enabledUnits.add(UnitType.Tank);
            tower.enabledUnits.delete(UnitType.Scout);
          }
        }
      } else if (myPaths.length >= source.level && target) {
        // Evaluate if we should redirect a path
        const currentTargets = myPaths
          .map(p => entityManager.getTower(p.targetId))
          .filter((t): t is TowerState => t !== undefined);
          
        const worstCurrentTarget = currentTargets.sort((a, b) => 
          AIEvaluator.scoreTower(a, towers, faction) - 
          AIEvaluator.scoreTower(b, towers, faction)
        )[0];
        
        if (worstCurrentTarget && AIEvaluator.scoreTower(target, towers, faction) > AIEvaluator.scoreTower(worstCurrentTarget, towers, faction) + 20) {
          const pathToRemove = myPaths.find(p => p.targetId === worstCurrentTarget.id);
          if (pathToRemove) {
            pathSystem.removePath(pathToRemove.id);
          }
        }
      }
    }
  }
}
