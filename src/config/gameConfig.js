import BootScene from '../scenes/BootScene.js';
import GameScene from '../scenes/GameScene.js';

export const gameConfig = {
  type: Phaser.AUTO,
  width: window.innerWidth,
  height: window.innerHeight,
  parent: 'game-container',
  backgroundColor: '#0A0A0F',
  scene: [BootScene, GameScene],
  physics: {
    default: 'arcade',
    arcade: {
      debug: false
    }
  },
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH
  }
};

// 游戏默认参数配置
export const defaultSettings = {
  blackHole: {
    mass: 5000,
    eventHorizonRadius: 30,
    influenceRadius: 500
  },
  spaceship: {
    mass: 1,
    thrust: 200,
    rotationSpeed: 3,
    initialDistance: 300,
    initialVelocity: 80
  },
  physics: {
    gravitationalConstant: 100,
    dampening: 0.999
  },
  grid: {
    enabled: true,
    density: 20.0,
    color: '#1a3366'
  }
};
