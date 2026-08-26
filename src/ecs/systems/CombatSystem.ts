import { EntityManager } from '../EntityManager.js';
import { EventBus, Events } from '../../utils/EventBus.js';
import { Faction, TOWER_LEVEL_STATS } from '../../types/index.js';

export class CombatSystem {
  constructor(private entityManager: EntityManager, private eventBus: EventBus) {}

  public update(_dt: number): void {
    this.handleMidpointCombat();
    this.handleTowerAssaults();
    this.checkWinLossConditions();
  }

  private handleMidpointCombat(): void {
    const paths = this.entityManager.getAllPaths();
    
    // Group paths by their two endpoints (source and target)
    const pairedPaths = new Map<string, string[]>(); // key: "towerA_towerB", value: [path1, path2]
    
    for (const path of paths) {
      const minId = path.sourceId < path.targetId ? path.sourceId : path.targetId;
      const maxId = path.sourceId > path.targetId ? path.sourceId : path.targetId;
      const key = `${minId}_${maxId}`;
      
      if (!pairedPaths.has(key)) {
        pairedPaths.set(key, []);
      }
      pairedPaths.get(key)!.push(path.id);
    }
    
    for (const pathIds of pairedPaths.values()) {
      if (pathIds.length > 1) {
        // Find pairs of paths going in opposite directions
        for (let i = 0; i < pathIds.length; i++) {
          for (let j = i + 1; j < pathIds.length; j++) {
            const p1 = this.entityManager.getPath(pathIds[i]);
            const p2 = this.entityManager.getPath(pathIds[j]);
            
            if (p1 && p2 && p1.sourceId === p2.targetId && p1.targetId === p2.sourceId) {
              this.resolveCombatBetweenPaths(p1.id, p2.id);
            }
          }
        }
      }
    }
  }

  private resolveCombatBetweenPaths(path1Id: string, path2Id: string): void {
    const units1 = this.entityManager.getUnitsOnPath(path1Id).filter(u => u.alive && u.direction === 'forward');
    const units2 = this.entityManager.getUnitsOnPath(path2Id).filter(u => u.alive && u.direction === 'forward');
    
    for (const u1 of units1) {
      if (!u1.alive) continue;
      
      for (const u2 of units2) {
        if (!u2.alive) continue;
        
        // Check if they overlap in physical space.
        // u1.progress + u2.progress >= 1.0 means they have crossed paths
        if (u1.progress + u2.progress >= 1.0) {
          // Combat happens
          u1.hp -= u2.damage;
          u2.hp -= u1.damage;
          
          this.eventBus.emit(Events.UNIT_COMBAT, { unit1Id: u1.id, unit2Id: u2.id });
          
          if (u1.hp <= 0) {
            u1.alive = false;
            this.eventBus.emit(Events.UNIT_DESTROYED, { unitId: u1.id });
          }
          if (u2.hp <= 0) {
            u2.alive = false;
            this.eventBus.emit(Events.UNIT_DESTROYED, { unitId: u2.id });
          }
          
          if (!u1.alive) break; // u1 is dead, move to next u1
        }
      }
    }
  }

  private handleTowerAssaults(): void {
    const units = this.entityManager.getAllUnits().filter(u => u.alive && u.direction === 'forward' && u.progress >= 1.0);
    
    for (const unit of units) {
      const path = this.entityManager.getPath(unit.pathId);
      if (!path) continue;
      
      const targetTower = this.entityManager.getTower(path.targetId);
      if (!targetTower) continue;
      
      if (targetTower.faction !== unit.faction) {
        // Assault!
        targetTower.hp -= unit.damage;
        unit.hp -= TOWER_LEVEL_STATS[targetTower.level].damage;
        
        unit.alive = false;
        this.eventBus.emit(Events.UNIT_DESTROYED, { unitId: unit.id });
        this.eventBus.emit(Events.TOWER_DAMAGED, { towerId: targetTower.id, damage: unit.damage });
        
        if (targetTower.hp <= 0) {
          // Capture tower
          targetTower.faction = unit.faction;
          targetTower.level = 0;
          
          const level0Stats = TOWER_LEVEL_STATS[0];
          targetTower.maxHp = level0Stats.maxHp;
          targetTower.hp = targetTower.maxHp;
          targetTower.xp = 0;
          targetTower.xpToNextLevel = level0Stats.xpRequired;
          targetTower.productionTimer = level0Stats.productionInterval;
          
          // Clear paths
          const allPaths = this.entityManager.getPathsForTower(targetTower.id);
          for (const p of allPaths) {
            // we could call PathSystem.removePath, but since this is CombatSystem, we'll mark active = false directly or emit
            // Actually, we must mark them active = false
            if (p.active) {
              p.active = false;
              this.eventBus.emit(Events.PATH_REMOVED, { pathId: p.id });
            }
          }
          
          this.eventBus.emit(Events.TOWER_CAPTURED, { towerId: targetTower.id, newFaction: targetTower.faction });
        }
      }
    }
  }

  private checkWinLossConditions(): void {
    const state = this.entityManager.getGameState();
    if (state.isGameOver) return;

    const towers = this.entityManager.getAllTowers();
    
    let playerHasTowers = false;
    let enemiesHaveTowers = false;
    
    for (const t of towers) {
      if (t.faction === Faction.Player) {
        playerHasTowers = true;
      } else if (t.faction !== Faction.Neutral) {
        enemiesHaveTowers = true;
      }
    }
    
    if (!playerHasTowers) {
      state.isGameOver = true;
      state.winner = null;
      this.eventBus.emit(Events.GAME_LOST, {});
    } else if (!enemiesHaveTowers) {
      state.isGameOver = true;
      state.winner = Faction.Player;
      this.eventBus.emit(Events.GAME_WON, {});
    }
  }
}
