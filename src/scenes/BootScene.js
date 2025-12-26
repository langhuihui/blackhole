import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload() {
    // 创建加载进度条
    const width = this.cameras.main.width;
    const height = this.cameras.main.height;
    
    const progressBar = this.add.graphics();
    const progressBox = this.add.graphics();
    progressBox.fillStyle(0x1A1A2E, 0.8);
    progressBox.fillRect(width / 2 - 160, height / 2 - 25, 320, 50);
    
    const loadingText = this.add.text(width / 2, height / 2 - 50, '加载中...', {
      font: '20px Roboto',
      fill: '#00D4FF'
    }).setOrigin(0.5);
    
    // 监听加载进度
    this.load.on('progress', (value) => {
      progressBar.clear();
      progressBar.fillStyle(0x00D4FF, 1);
      progressBar.fillRect(width / 2 - 150, height / 2 - 15, 300 * value, 30);
    });
    
    this.load.on('complete', () => {
      progressBar.destroy();
      progressBox.destroy();
      loadingText.destroy();
    });
    
    // 创建粒子纹理
    this.createParticleTextures();
  }

  createParticleTextures() {
    // 创建飞船尾焰粒子纹理
    const thrustParticle = this.make.graphics({ x: 0, y: 0, add: false });
    thrustParticle.fillStyle(0x00D4FF, 1);
    thrustParticle.fillCircle(8, 8, 8);
    thrustParticle.generateTexture('thrustParticle', 16, 16);
    thrustParticle.destroy();
    
    // 创建吸积盘粒子纹理（带渐变的圆形）
    const accretionParticle = this.make.graphics({ x: 0, y: 0, add: false });
    accretionParticle.fillStyle(0xFFFFFF, 1);
    accretionParticle.fillCircle(8, 8, 8);
    accretionParticle.generateTexture('accretionParticle', 16, 16);
    accretionParticle.destroy();
    
    // 创建拖尾粒子纹理（更小更柔和）
    const trailGlow = this.make.graphics({ x: 0, y: 0, add: false });
    trailGlow.fillStyle(0xFFAA44, 1);
    trailGlow.fillCircle(4, 4, 4);
    trailGlow.generateTexture('diskTrailParticle', 8, 8);
    trailGlow.destroy();
    
    // 创建星星纹理
    const starParticle = this.make.graphics({ x: 0, y: 0, add: false });
    starParticle.fillStyle(0xFFFFFF, 1);
    starParticle.fillCircle(2, 2, 2);
    starParticle.generateTexture('starParticle', 4, 4);
    starParticle.destroy();
    
    // 创建轨迹点纹理
    const trailParticle = this.make.graphics({ x: 0, y: 0, add: false });
    trailParticle.fillStyle(0x7B2FFF, 1);
    trailParticle.fillCircle(3, 3, 3);
    trailParticle.generateTexture('trailParticle', 6, 6);
    trailParticle.destroy();
  }

  create() {
    this.scene.start('GameScene');
  }
}
