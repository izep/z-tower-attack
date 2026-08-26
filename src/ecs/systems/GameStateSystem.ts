import { EntityManager } from '../EntityManager.js';
import { EventBus } from '../../utils/EventBus.js';
import { TowerSystem } from './TowerSystem.js';
import { UnitSystem } from './UnitSystem.js';
import { PathSystem } from './PathSystem.js';
import { CombatSystem } from './CombatSystem.js';
import { GameSpeed } from '../../types/index.js';

export class GameStateSystem {
  public towerSystem: TowerSystem;
  public unitSystem: UnitSystem;
  public pathSystem: PathSystem;
  public combatSystem: CombatSystem;

  constructor(private entityManager: EntityManager, _eventBus: EventBus) {
    this.towerSystem = new TowerSystem(entityManager, _eventBus);
    this.unitSystem = new UnitSystem(entityManager, _eventBus);
    this.pathSystem = new PathSystem(entityManager, _eventBus);
    this.combatSystem = new CombatSystem(entityManager, _eventBus);
  }

  public update(dt: number): void {
    const state = this.entityManager.getGameState();
    
    if (state.isGameOver || state.gameSpeed === GameSpeed.Paused) {
      return;
    }

    const scaledDt = dt * state.gameSpeed;
    state.gameTime += scaledDt;

    // Orchestrate systems
    this.towerSystem.update(scaledDt);
    this.unitSystem.update(scaledDt);
    this.combatSystem.update(scaledDt);
    this.pathSystem.cleanupInactivePaths();
  }
}
