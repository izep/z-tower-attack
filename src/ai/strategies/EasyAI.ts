import { Faction } from '../../types/index.js';
import { EntityManager } from '../../ecs/EntityManager.js';
import { PathSystem } from '../../ecs/systems/PathSystem.js';

export class EasyAI {
  execute(faction: Faction, entityManager: EntityManager, pathSystem: PathSystem): void {
    const towers = entityManager.getAllTowers();
    const myTowers = towers.filter(t => t.faction === faction);
    
    if (myTowers.length === 0) return;
    
    // Pick random allied tower
    const source = myTowers[Math.floor(Math.random() * myTowers.length)];
    
    // Check path count
    const myPaths = entityManager.getOutgoingPaths(source.id).filter(p => p.active);
    if (myPaths.length >= source.level) return; // Simple max paths check
    
    // Pick random target (neutral or enemy)
    const targets = towers.filter(t => t.id !== source.id);
    if (targets.length === 0) return;
    
    const target = targets[Math.floor(Math.random() * targets.length)];
    
    if (pathSystem.canCreatePath(source.id, target.id, faction)) {
      pathSystem.createPath(source.id, target.id, faction);
    }
  }
}
