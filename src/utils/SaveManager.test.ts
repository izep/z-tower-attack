import { describe, it, expect, beforeEach } from 'vitest';
import { SaveManager } from './SaveManager.js';

describe('SaveManager', () => {
  let store: Record<string, string> = {};

  beforeEach(() => {
    store = {};
    const mockStorage = {
      getItem: (key: string) => store[key] ?? null,
      setItem: (key: string, value: string) => {
        store[key] = value;
      },
      removeItem: (key: string) => {
        delete store[key];
      },
      clear: () => {
        store = {};
      },
      length: 0,
      key: (_index: number) => null,
    };
    Object.defineProperty(globalThis, 'localStorage', {
      value: mockStorage,
      writable: true,
      configurable: true,
    });
  });

  it('provides default settings and level lock status', () => {
    const sm = new SaveManager();
    expect(sm.isLevelUnlocked('level-01', 0)).toBe(true);
    expect(sm.isLevelUnlocked('level-02', 1)).toBe(false);

    const settings = sm.getSettings();
    expect(settings.soundEnabled).toBe(true);
    expect(settings.musicEnabled).toBe(true);
  });

  it('persists level completion and unlocks next level', () => {
    const sm = new SaveManager();
    sm.setLevelResult('level-01', {
      completed: true,
      stars: 3,
      bestTime: 12.5,
    });

    expect(sm.getLevelResult('level-01')?.completed).toBe(true);
    expect(sm.getLevelResult('level-01')?.stars).toBe(3);
    expect(sm.isLevelUnlocked('level-02', 1)).toBe(true);

    // Verify reloading from storage works
    const sm2 = new SaveManager();
    expect(sm2.getLevelResult('level-01')?.completed).toBe(true);
    expect(sm2.isLevelUnlocked('level-02', 1)).toBe(true);
  });
});
