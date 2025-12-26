import Phaser from 'phaser';
import { gameConfig } from './config/gameConfig.js';

// 创建游戏实例
const game = new Phaser.Game(gameConfig);

// 窗口大小变化时调整游戏尺寸
window.addEventListener('resize', () => {
  game.scale.resize(window.innerWidth, window.innerHeight);
});
