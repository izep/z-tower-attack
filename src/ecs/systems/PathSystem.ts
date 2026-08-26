import { EntityManager } from '../EntityManager.js';
import { EventBus, Events } from '../../utils/EventBus.js';
import { Faction, TOWER_LEVEL_STATS } from '../../types/index.js';
import { segmentIntersectsRect } from '../../utils/LineOfSight.js';
import { distance } from '../../utils/Vec2.js';

export class PathSystem {
  constructor(private entityManager: EntityManager, private eventBus: EventBus) {}

  public canCreatePath(sourceId: string, targetId: string, requesterFaction: Faction): boolean {
    if (sourceId === targetId) return false;
    
    const sourceTower = this.entityManager.getTower(sourceId);
    const targetTower = this.entityManager.getTower(targetId);
    
    if (!sourceTower || !targetTower) return false;
    
    if (sourceTower.faction !== requesterFaction) return false;
    if (sourceTower.level === 0) return false;
    
    const maxPaths = TOWER_LEVEL_STATS[sourceTower.level].maxPaths;
    const activeOutgoingPaths = this.entityManager.getOutgoingPaths(sourceId).filter(p => p.active);
    
    if (activeOutgoingPaths.length >= maxPaths) return false;
    
    // Check if path already exists
    if (activeOutgoingPaths.some(p => p.targetId === targetId)) return false;
    
    // Check line of sight
    const obstacles = this.entityManager.getAllObstacles();
    for (const obs of obstacles) {
      
      // Let's check how LevelObstacleDef is handled. Usually x,y is center if width/height are provided, or top left. Let's assume top-left for now:
      // Wait, let's look at LineOfSight.ts segmentIntersectsRect. It uses rect.x and rect.y as top-left.
      // Obstacles are positioned at their center; adjust rect bounds accordingly
      const obsRect = {
        x: obs.position.x - obs.width / 2, 
        y: obs.position.y - obs.height / 2,
        width: obs.width,
        height: obs.height
      };
      
      if (segmentIntersectsRect(sourceTower.position, targetTower.position, obsRect)) {
        return false;
      }
    }
    
    return true;
  }

  public createPath(sourceId: string, targetId: string, faction: Faction): void {
    if (!this.canCreatePath(sourceId, targetId, faction)) return;
    
    const pathId = this.entityManager.generateId('path');
    this.entityManager.addPath({
      id: pathId,
      sourceId,
      targetId,
      faction,
      active: true,
    });
    
    this.eventBus.emit(Events.PATH_CREATED, { pathId, sourceId, targetId });
  }

  public removePath(pathId: string): void {
    const path = this.entityManager.getPath(pathId);
    if (path && path.active) {
      path.active = false;
      this.eventBus.emit(Events.PATH_REMOVED, { pathId });
    }
  }

  public cleanupInactivePaths(): void {
    const paths = this.entityManager.getAllPaths();
    for (const path of paths) {
      if (!path.active) {
        const unitsOnPath = this.entityManager.getUnitsOnPath(path.id);
        if (unitsOnPath.length === 0) {
          this.entityManager.removePath(path.id);
        }
      }
    }
  }

  public getPathLength(pathId: string): number {
    const path = this.entityManager.getPath(pathId);
    if (!path) return 0;
    
    const sourceTower = this.entityManager.getTower(path.sourceId);
    const targetTower = this.entityManager.getTower(path.targetId);
    
    if (!sourceTower || !targetTower) return 0;
    
    return distance(sourceTower.position, targetTower.position);
  }
}
