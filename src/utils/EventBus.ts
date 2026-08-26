// ============================================================
// EventBus — Lightweight Pub/Sub
// ============================================================

type EventCallback = (...args: unknown[]) => void;

export class EventBus {
  private listeners = new Map<string, Set<EventCallback>>();

  on(event: string, callback: EventCallback): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: EventCallback): void {
    this.listeners.get(event)?.delete(callback);
  }

  emit(event: string, ...args: unknown[]): void {
    this.listeners.get(event)?.forEach((cb) => cb(...args));
  }

  clear(): void {
    this.listeners.clear();
  }
}

// Singleton game event bus
export const gameEvents = new EventBus();

// Event name constants
export const Events = {
  TOWER_SELECTED: 'tower:selected',
  TOWER_DESELECTED: 'tower:deselected',
  TOWER_LEVELED_UP: 'tower:leveled-up',
  TOWER_CAPTURED: 'tower:captured',
  TOWER_DAMAGED: 'tower:damaged',
  PATH_CREATED: 'path:created',
  PATH_REMOVED: 'path:removed',
  UNIT_SPAWNED: 'unit:spawned',
  UNIT_DESTROYED: 'unit:destroyed',
  UNIT_COMBAT: 'unit:combat',
  GAME_WON: 'game:won',
  GAME_LOST: 'game:lost',
  SCENE_CHANGE: 'scene:change',
} as const;
