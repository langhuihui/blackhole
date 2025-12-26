import Phaser from 'phaser';
import { defaultSettings } from '../config/gameConfig.js';
import BlackHole from '../entities/BlackHole.js';
import Spaceship from '../entities/Spaceship.js';
import GravitySystem from '../systems/GravitySystem.js';
import GUIPanel from '../ui/GUIPanel.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
    this.settings = JSON.parse(JSON.stringify(defaultSettings));
  }

  create() {
    // 获取画布中心
    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;
    
    // 创建黑洞（使用 WebGL Shader）
    this.blackHole = new BlackHole(this, centerX, centerY, this.settings.blackHole);
    
    // 创建飞船
    const shipX = centerX + this.settings.spaceship.initialDistance;
    const shipY = centerY;
    this.spaceship = new Spaceship(this, shipX, shipY, this.settings.spaceship);
    
    // 设置初始轨道速度（垂直于到黑洞的方向）
    this.spaceship.velocity.y = -this.settings.spaceship.initialVelocity;
    
    // 创建引力系统
    this.gravitySystem = new GravitySystem(this.settings.physics.gravitationalConstant);
    
    // 创建状态显示
    this.createStatusDisplay();
    
    // 创建 GUI 控制面板
    this.guiPanel = new GUIPanel(this, this.settings);
    
    // 设置键盘输入
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      down: Phaser.Input.Keyboard.KeyCodes.S,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      reset: Phaser.Input.Keyboard.KeyCodes.R
    });
    
    // 监听窗口大小变化
    this.scale.on('resize', this.handleResize, this);
  }

  createStatusDisplay() {
    const style = {
      font: '14px Roboto',
      fill: '#B0B0B0',
      backgroundColor: 'rgba(18, 18, 26, 0.8)',
      padding: { x: 15, y: 10 }
    };
    
    this.statusText = this.add.text(20, 20, '', style);
    this.statusText.setDepth(100);
    this.statusText.setScrollFactor(0);
    
    // FPS 计数器
    this.fpsText = this.add.text(20, 100, '', {
      font: '12px Roboto',
      fill: '#00FF00',
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      padding: { x: 8, y: 4 }
    });
    this.fpsText.setDepth(100);
    this.fpsText.setScrollFactor(0);
  }

  handleResize(gameSize) {
    const width = gameSize.width;
    const height = gameSize.height;
    
    // 更新黑洞位置到中心
    if (this.blackHole) {
      this.blackHole.setPosition(width / 2, height / 2);
    }
  }

  update(time, delta) {
    const dt = delta / 1000;
    
    // 处理输入
    this.handleInput(dt);
    
    // 应用引力
    const force = this.gravitySystem.calculateForce(
      this.blackHole,
      this.spaceship,
      this.settings.blackHole.mass,
      this.spaceship.mass
    );
    this.spaceship.applyForce(force.fx, force.fy, dt);
    
    // 应用阻尼
    this.spaceship.velocity.x *= this.settings.physics.dampening;
    this.spaceship.velocity.y *= this.settings.physics.dampening;
    
    // 更新飞船位置
    this.spaceship.updatePosition(dt);
    
    // 检查是否被黑洞吞噬
    this.checkBlackHoleCollision();
    
    // 更新视觉效果
    this.blackHole.update(time, delta);
    this.spaceship.update(time, delta);
    
    // 更新状态显示
    this.updateStatusDisplay();
  }

  handleInput(dt) {
    const rotationSpeed = this.settings.spaceship.rotationSpeed;
    
    // 旋转控制
    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.spaceship.rotate(-rotationSpeed * dt);
    }
    if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.spaceship.rotate(rotationSpeed * dt);
    }
    
    // 推进控制
    const isThrusting = this.cursors.up.isDown || this.wasd.up.isDown;
    this.spaceship.setThrusting(isThrusting);
    
    if (isThrusting) {
      this.spaceship.applyThrust(this.settings.spaceship.thrust, dt);
    }
    
    // 重置位置
    if (Phaser.Input.Keyboard.JustDown(this.wasd.reset)) {
      this.resetSpaceship();
    }
  }

  checkBlackHoleCollision() {
    const dx = this.spaceship.x - this.blackHole.x;
    const dy = this.spaceship.y - this.blackHole.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < this.settings.blackHole.eventHorizonRadius) {
      this.resetSpaceship();
    }
  }

  resetSpaceship() {
    const centerX = this.cameras.main.width / 2;
    const centerY = this.cameras.main.height / 2;
    
    this.spaceship.setPosition(
      centerX + this.settings.spaceship.initialDistance,
      centerY
    );
    this.spaceship.velocity = { x: 0, y: -this.settings.spaceship.initialVelocity };
    this.spaceship.rotation = -Math.PI / 2;
    this.spaceship.clearTrail();
  }

  updateStatusDisplay() {
    const dx = this.spaceship.x - this.blackHole.x;
    const dy = this.spaceship.y - this.blackHole.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const speed = Math.sqrt(
      this.spaceship.velocity.x ** 2 + 
      this.spaceship.velocity.y ** 2
    );
    
    const force = this.gravitySystem.calculateForce(
      this.blackHole,
      this.spaceship,
      this.settings.blackHole.mass,
      this.spaceship.mass
    );
    const gravityMagnitude = Math.sqrt(force.fx ** 2 + force.fy ** 2);
    
    this.statusText.setText([
      `黑洞质量: ${this.settings.blackHole.mass}`,
      `速度: ${speed.toFixed(1)} px/s`,
      `距离: ${distance.toFixed(0)} px`,
      `引力: ${gravityMagnitude.toFixed(2)} N`
    ].join('\n'));
    
    // 更新 FPS
    const fps = Math.round(this.game.loop.actualFps);
    this.fpsText.setText(`FPS: ${fps}`);
  }

  // 更新设置（由 GUI 面板调用）
  updateSettings(newSettings) {
    this.settings = newSettings;
    this.gravitySystem.setGravitationalConstant(newSettings.physics.gravitationalConstant);
    this.blackHole.updateSettings(newSettings.blackHole);
    this.blackHole.updateGridSettings(newSettings.grid);
    this.spaceship.updateSettings(newSettings.spaceship);
  }
}
