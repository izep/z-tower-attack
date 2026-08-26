import { LevelData, Faction, ObstacleType, LevelTowerDef, LevelObstacleDef } from '../../types/index.js';

export const levels: LevelData[] = [];

for (let i = 1; i <= 15; i++) {
  const diff: 'easy' | 'medium' | 'hard' = i <= 5 ? 'easy' : (i <= 10 ? 'medium' : 'hard');
  const t: LevelTowerDef[] = [
    { id: 'p1', x: 5, y: 14, faction: Faction.Player, level: i === 1 ? 2 : (i > 10 ? 2 : 1) },
    { id: 'e1', x: 5, y: 2, faction: Faction.Enemy1, level: i > 5 ? 2 : 1 },
  ];
  
  if (i > 1) t.push({ id: 'n1', x: 2, y: 8, faction: Faction.Neutral, level: 1 });
  if (i > 2) t.push({ id: 'n2', x: 8, y: 8, faction: Faction.Neutral, level: 1 });
  
  if (i > 4) {
    t.push({ id: 'n3', x: 5, y: 8, faction: Faction.Neutral, level: 2 });
  }
  
  if (i > 7) {
    t.push({ id: 'e2', x: 2, y: 2, faction: Faction.Enemy1, level: 1 });
    t.push({ id: 'e3', x: 8, y: 2, faction: Faction.Enemy1, level: 1 });
  }
  
  if (i > 11) {
    t.push({ id: 'e4', x: 2, y: 5, faction: Faction.Enemy2, level: 2 });
    t.push({ id: 'e5', x: 8, y: 5, faction: Faction.Enemy2, level: 2 });
    t.push({ id: 'n4', x: 5, y: 11, faction: Faction.Neutral, level: 2 });
  }

  const o: LevelObstacleDef[] = [];
  if (i === 4) {
    o.push({ id: 'o1', x: 5, y: 8, width: 2, height: 2, type: ObstacleType.Rock });
  } else if (i > 4) {
    o.push({ id: 'o1', x: 5, y: 5, width: 1.5, height: 1.5, type: ObstacleType.Rock });
  }

  levels.push({
    id: `level-${i.toString().padStart(2, '0')}`,
    name: `Level ${i}`,
    description: `A ${diff} challenge.`,
    gridWidth: 10,
    gridHeight: 16,
    difficulty: diff,
    aiDifficulty: diff,
    towers: t,
    obstacles: o,
  });
}
