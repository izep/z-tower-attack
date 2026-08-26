import { Game } from './game/Game.js';
import { SceneManager } from './game/SceneManager.js';
import { SaveManager } from './utils/SaveManager.js';
import { MenuScene } from './game/scenes/MenuScene.js';
import { LevelSelectScene } from './game/scenes/LevelSelectScene.js';
import { GameScene } from './game/scenes/GameScene.js';
import { ResultsScene } from './game/scenes/ResultsScene.js';
import { SceneType } from './types/index.js';

window.onload = () => {
  const canvas = document.getElementById('game') as HTMLCanvasElement;
  if (!canvas) {
    throw new Error('Canvas element not found');
  }

  const saveManager = new SaveManager();
  const sceneManager = new SceneManager();
  const game = new Game(canvas, sceneManager);

  sceneManager.register(SceneType.Menu, new MenuScene(sceneManager, saveManager, canvas));
  sceneManager.register(SceneType.LevelSelect, new LevelSelectScene(sceneManager, saveManager, canvas));
  sceneManager.register(SceneType.Game, new GameScene(sceneManager, canvas));
  sceneManager.register(SceneType.Results, new ResultsScene(sceneManager, saveManager, canvas));

  sceneManager.switchTo(SceneType.Menu);
  
  game.start();
};
