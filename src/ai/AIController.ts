import { Faction } from '../types/index.js';
import { EasyAI } from './strategies/EasyAI.js';
import { MediumAI } from './strategies/MediumAI.js';
import { HardAI } from './strategies/HardAI.js';
import { EntityManager } from '../ecs/EntityManager.js';
import { PathSystem } from '../ecs/systems/PathSystem.js';

export class AIController {
  private faction: Faction;
  
  private entityManager: EntityManager;
  private pathSystem: PathSystem;
  private timer: number = 0;
  private interval: number;
  private strategy: EasyAI | MediumAI | HardAI;

  constructor(
    faction: Faction, 
    difficulty: 'easy' | 'medium' | 'hard', 
    entityManager: EntityManager,
    pathSystem: PathSystem
  ) {
    this.faction = faction;
    
    this.entityManager = entityManager;
    this.pathSystem = pathSystem;

    switch (difficulty) {
      case 'easy':
        this.interval = 5.0;
        this.strategy = new EasyAI();
        break;
      case 'medium':
        this.interval = 2.0;
        this.strategy = new MediumAI();
        break;
      case 'hard':
        this.interval = 1.0;
        this.strategy = new HardAI();
        break;
    }
  }

  update(dt: number): void {
    this.timer += dt;
    if (this.timer >= this.interval) {
      this.timer = 0;
      this.strategy.execute(this.faction, this.entityManager, this.pathSystem);
    }
  }
}
