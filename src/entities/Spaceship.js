import Phaser from 'phaser';

export default class Spaceship extends Phaser.GameObjects.Container {
  constructor(scene, x, y, settings) {
    super(scene, x, y);
    scene.add.existing(this);
    
    this.settings = settings;
    this.mass = settings.mass;
    this.velocity = { x: 0, y: 0 };
    this.isThrusting = false;
    this.trail = [];
    this.maxTrailLength = 100;
    this.trailUpdateCounter = 0;
    
    this.createVisuals();
    this.createThrustEmitter();
    this.setDepth(10);
    
    // 初始朝向（向上）
    this.rotation = -Math.PI / 2;
  }

  createVisuals() {
    // X-Wing 风格飞船
    this.shipBody = this.scene.add.graphics();
    this.drawShip();
    this.add(this.shipBody);
    
    // 引擎光晕
    this.engineGlow = this.scene.add.graphics();
    this.add(this.engineGlow);
    
    // 轨迹图形
    this.trailGraphics = this.scene.add.graphics();
    this.trailGraphics.setDepth(1);
  }

  drawShip() {
    this.shipBody.clear();
    
    // === X-Wing 风格飞船 ===
    
    // 主机身 - 深灰色
    this.shipBody.fillStyle(0x4A4A5A, 1);
    this.shipBody.beginPath();
    this.shipBody.moveTo(25, 0);       // 机头
    this.shipBody.lineTo(10, -4);      // 上侧
    this.shipBody.lineTo(-15, -3);     // 后上
    this.shipBody.lineTo(-18, 0);      // 后中
    this.shipBody.lineTo(-15, 3);      // 后下
    this.shipBody.lineTo(10, 4);       // 下侧
    this.shipBody.closePath();
    this.shipBody.fillPath();
    
    // 机身边框
    this.shipBody.lineStyle(1, 0x8888AA, 1);
    this.shipBody.strokePath();
    
    // 驾驶舱 - 蓝色玻璃
    this.shipBody.fillStyle(0x44AAFF, 0.8);
    this.shipBody.fillEllipse(8, 0, 10, 5);
    this.shipBody.lineStyle(1, 0x66CCFF, 1);
    this.shipBody.strokeEllipse(8, 0, 10, 5);
    
    // 上翼 - 展开的 X 形
    this.shipBody.fillStyle(0x5A5A6A, 1);
    // 上左翼
    this.shipBody.beginPath();
    this.shipBody.moveTo(-5, -4);
    this.shipBody.lineTo(-20, -18);
    this.shipBody.lineTo(-22, -17);
    this.shipBody.lineTo(-8, -4);
    this.shipBody.closePath();
    this.shipBody.fillPath();
    this.shipBody.lineStyle(1, 0x8888AA, 0.8);
    this.shipBody.strokePath();
    
    // 上右翼
    this.shipBody.fillStyle(0x5A5A6A, 1);
    this.shipBody.beginPath();
    this.shipBody.moveTo(-5, 4);
    this.shipBody.lineTo(-20, 18);
    this.shipBody.lineTo(-22, 17);
    this.shipBody.lineTo(-8, 4);
    this.shipBody.closePath();
    this.shipBody.fillPath();
    this.shipBody.lineStyle(1, 0x8888AA, 0.8);
    this.shipBody.strokePath();
    
    // 翼尖武器 - 红色激光炮
    this.shipBody.fillStyle(0xAA3333, 1);
    this.shipBody.fillRect(-22, -19, 8, 2);
    this.shipBody.fillRect(-22, 17, 8, 2);
    
    // 翼尖发光
    this.shipBody.fillStyle(0xFF4444, 0.8);
    this.shipBody.fillCircle(-14, -18, 2);
    this.shipBody.fillCircle(-14, 18, 2);
    
    // 机头细节
    this.shipBody.fillStyle(0x666677, 1);
    this.shipBody.fillRect(18, -2, 6, 4);
    
    // 机头灯
    this.shipBody.fillStyle(0xFFFFAA, 0.9);
    this.shipBody.fillCircle(24, 0, 2);
    
    // 引擎喷口 - 4个
    this.shipBody.fillStyle(0x333344, 1);
    this.shipBody.fillCircle(-17, -16, 3);
    this.shipBody.fillCircle(-17, 16, 3);
    this.shipBody.fillCircle(-16, -2, 2.5);
    this.shipBody.fillCircle(-16, 2, 2.5);
    
    // 引擎内部发光（默认状态）
    this.shipBody.fillStyle(0x4466AA, 0.5);
    this.shipBody.fillCircle(-17, -16, 2);
    this.shipBody.fillCircle(-17, 16, 2);
    this.shipBody.fillCircle(-16, -2, 1.5);
    this.shipBody.fillCircle(-16, 2, 1.5);
    
    // R2-D2 风格机器人
    this.shipBody.fillStyle(0xEEEEFF, 1);
    this.shipBody.fillCircle(-2, 0, 3);
    this.shipBody.fillStyle(0x4488FF, 1);
    this.shipBody.fillCircle(-2, 0, 1.5);
  }

  drawEngineGlow(intensity = 0) {
    this.engineGlow.clear();
    
    if (intensity <= 0) return;
    
    // 引擎火焰颜色
    const colors = [0x00AAFF, 0x44CCFF, 0xFFFFFF];
    
    // 4个引擎的火焰
    const engines = [
      { x: -17, y: -16, size: 3 },
      { x: -17, y: 16, size: 3 },
      { x: -16, y: -2, size: 2.5 },
      { x: -16, y: 2, size: 2.5 }
    ];
    
    for (const engine of engines) {
      // 外层光晕
      this.engineGlow.fillStyle(colors[0], 0.3 * intensity);
      this.engineGlow.fillCircle(engine.x - 5, engine.y, engine.size * 2);
      
      // 中层
      this.engineGlow.fillStyle(colors[1], 0.5 * intensity);
      this.engineGlow.fillCircle(engine.x - 3, engine.y, engine.size * 1.5);
      
      // 核心
      this.engineGlow.fillStyle(colors[2], 0.8 * intensity);
      this.engineGlow.fillCircle(engine.x - 1, engine.y, engine.size);
    }
  }

  createThrustEmitter() {
    this.thrustEmitter = this.scene.add.particles(0, 0, 'thrustParticle', {
      speed: { min: 100, max: 250 },
      angle: { min: 160, max: 200 },
      scale: { start: 0.4, end: 0 },
      lifespan: { min: 200, max: 400 },
      blendMode: 'ADD',
      frequency: 15,
      emitting: false,
      tint: [0x00AAFF, 0x44CCFF, 0xFFFFFF]
    });
    this.thrustEmitter.setDepth(9);
  }

  update(time, delta) {
    // 更新粒子发射器位置
    const thrustOffsetX = -18;
    const thrustOffsetY = 0;
    const cos = Math.cos(this.rotation);
    const sin = Math.sin(this.rotation);
    
    this.thrustEmitter.setPosition(
      this.x + thrustOffsetX * cos - thrustOffsetY * sin,
      this.y + thrustOffsetX * sin + thrustOffsetY * cos
    );
    
    // 更新粒子发射角度
    const emitAngle = Phaser.Math.RadToDeg(this.rotation) + 180;
    this.thrustEmitter.ops.angle.loadConfig({ angle: { min: emitAngle - 15, max: emitAngle + 15 } });
    
    // 更新引擎光晕
    this.drawEngineGlow(this.isThrusting ? 1 : 0.2);
    
    // 更新轨迹
    this.trailUpdateCounter++;
    if (this.trailUpdateCounter >= 3) {
      this.trailUpdateCounter = 0;
      this.updateTrail();
    }
    
    this.drawTrail();
  }

  updateTrail() {
    this.trail.push({ x: this.x, y: this.y, alpha: 1 });
    
    if (this.trail.length > this.maxTrailLength) {
      this.trail.shift();
    }
    
    this.trail.forEach((point, index) => {
      point.alpha = (index + 1) / this.trail.length;
    });
  }

  drawTrail() {
    this.trailGraphics.clear();
    
    if (this.trail.length < 2) return;
    
    for (let i = 1; i < this.trail.length; i++) {
      const prev = this.trail[i - 1];
      const curr = this.trail[i];
      
      // 蓝色引擎轨迹
      this.trailGraphics.lineStyle(2, 0x44AAFF, curr.alpha * 0.4);
      this.trailGraphics.beginPath();
      this.trailGraphics.moveTo(prev.x, prev.y);
      this.trailGraphics.lineTo(curr.x, curr.y);
      this.trailGraphics.strokePath();
    }
  }

  clearTrail() {
    this.trail = [];
    this.trailGraphics.clear();
  }

  rotate(angle) {
    this.rotation += angle;
  }

  setThrusting(isThrusting) {
    this.isThrusting = isThrusting;
    this.thrustEmitter.emitting = isThrusting;
  }

  applyThrust(thrust, dt) {
    const acceleration = thrust / this.mass;
    this.velocity.x += Math.cos(this.rotation) * acceleration * dt;
    this.velocity.y += Math.sin(this.rotation) * acceleration * dt;
  }

  applyForce(fx, fy, dt) {
    this.velocity.x += (fx / this.mass) * dt;
    this.velocity.y += (fy / this.mass) * dt;
  }

  updatePosition(dt) {
    this.x += this.velocity.x * dt;
    this.y += this.velocity.y * dt;
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
    return this;
  }

  updateSettings(settings) {
    this.settings = settings;
    this.mass = settings.mass;
  }
}
