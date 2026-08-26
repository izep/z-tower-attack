import { Faction, TowerState } from '../types/index.js';
import { distance } from '../utils/Vec2.js';
import { EntityManager } from '../ecs/EntityManager.js';

export class AIEvaluator {
  static scoreTower(tower: TowerState, _allTowers: TowerState[], faction: Faction): number {
    let score = 0;
    
    // Higher level = more valuable
    score += tower.level * 20;
    
    // Lower HP percentage = more vulnerable (easier to attack)
    const hpPercent = tower.hp / tower.maxHp;
    score += (1 - hpPercent) * 50;
    
    // Neutral towers are slightly preferred
    if (tower.faction === Faction.Neutral) {
      score += 30;
    }
    
    // Enemy towers are good targets too
    if (tower.faction !== faction && tower.faction !== Faction.Neutral) {
      score += 20;
    }
    
    return score;
  }
  
  static findBestTarget(faction: Faction, entityManager: EntityManager, sourceTower: TowerState): TowerState | null {
    let bestTarget: TowerState | null = null;
    let bestScore = -Infinity;
    
    const allTowers = entityManager.getAllTowers();
    for (const tower of allTowers) {
      if (tower.faction === faction) continue;
      
      let score = this.scoreTower(tower, allTowers, faction);
      
      // Closer distance = more accessible
      const dist = distance(sourceTower.position, tower.position);
      score -= dist * 0.1; // Penalty for distance
      
      if (score > bestScore) {
        bestScore = score;
        bestTarget = tower;
      }
    }
    
    return bestTarget;
  }

  static findBestReinforcement(faction: Faction, entityManager: EntityManager, sourceTower: TowerState): TowerState | null {
    let bestTarget: TowerState | null = null;
    let bestScore = -Infinity;
    
    const allTowers = entityManager.getAllTowers();
    for (const tower of allTowers) {
      if (tower.faction !== faction || tower.id === sourceTower.id) continue;
      
      // Reinforce weak towers
      const hpPercent = tower.hp / tower.maxHp;
      let score = (1 - hpPercent) * 100;
      
      // Reinforce high level towers
      score += tower.level * 20;
      
      const dist = distance(sourceTower.position, tower.position);
      score -= dist * 0.1;
      
      if (score > bestScore) {
        bestScore = score;
        bestTarget = tower;
      }
    }
    
    return bestTarget;
  }

  static getStrengthBalance(faction: Faction, entityManager: EntityManager): number {
    let ownStrength = 0;
    let enemyStrength = 0;
    
    const allTowers = entityManager.getAllTowers();
    for (const tower of allTowers) {
      const strength = tower.level * 10 + tower.hp;
      if (tower.faction === faction) {
        ownStrength += strength;
      } else if (tower.faction !== Faction.Neutral) {
        enemyStrength += strength;
      }
    }
    
    if (enemyStrength === 0) return 2.0; // Advantage
    return ownStrength / enemyStrength;
  }
}
