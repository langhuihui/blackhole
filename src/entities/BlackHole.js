import Phaser from 'phaser';
import { blackHoleFragShader } from '../shaders/BlackHoleShader.js';

// 自定义 WebGL Pipeline
class BlackHolePipeline extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  constructor(game) {
    super({
      game,
      name: 'BlackHolePipeline',
      fragShader: blackHoleFragShader
    });
    
    this._time = 0;
    this._blackHolePos = { x: 0, y: 0 };
    this._eventHorizon = 50;
    this._distortionStrength = 1.0;
    this._gridEnabled = 1.0;
    this._gridDensity = 20.0;
    this._gridColor = { r: 0.1, g: 0.2, b: 0.4 };
  }

  onPreRender() {
    this.set1f('time', this._time);
    this.set2f('resolution', this.renderer.width, this.renderer.height);
    this.set2f('blackHolePos', this._blackHolePos.x, this.renderer.height - this._blackHolePos.y);
    this.set1f('eventHorizon', this._eventHorizon);
    this.set1f('distortionStrength', this._distortionStrength);
    this.set1f('gridEnabled', this._gridEnabled);
    this.set1f('gridDensity', this._gridDensity);
    this.set3f('gridColor', this._gridColor.r, this._gridColor.g, this._gridColor.b);
  }

  setTime(value) {
    this._time = value;
  }

  setBlackHolePos(x, y) {
    this._blackHolePos.x = x;
    this._blackHolePos.y = y;
  }

  setEventHorizon(value) {
    this._eventHorizon = value;
  }

  setDistortionStrength(value) {
    this._distortionStrength = value;
  }

  setGridEnabled(value) {
    this._gridEnabled = value ? 1.0 : 0.0;
  }

  setGridDensity(value) {
    this._gridDensity = value;
  }

  setGridColor(hexColor) {
    // 解析 hex 颜色 (#rrggbb)
    const hex = hexColor.replace('#', '');
    this._gridColor.r = parseInt(hex.substring(0, 2), 16) / 255;
    this._gridColor.g = parseInt(hex.substring(2, 4), 16) / 255;
    this._gridColor.b = parseInt(hex.substring(4, 6), 16) / 255;
  }
}

export default class BlackHole {
  constructor(scene, x, y, settings) {
    this.scene = scene;
    this.x = x;
    this.y = y;
    this.settings = settings;
    
    this.setupPipeline();
  }

  setupPipeline() {
    const renderer = this.scene.game.renderer;
    
    // 注册自定义 Pipeline
    if (!renderer.pipelines.has('BlackHolePipeline')) {
      renderer.pipelines.addPostPipeline('BlackHolePipeline', BlackHolePipeline);
    }
    
    // 应用到相机
    this.pipeline = this.scene.cameras.main.setPostPipeline(BlackHolePipeline);
    this.pipelineInstance = this.scene.cameras.main.getPostPipeline(BlackHolePipeline);
    
    // 初始化参数
    this.pipelineInstance.setBlackHolePos(this.x, this.y);
    this.pipelineInstance.setEventHorizon(this.settings.eventHorizonRadius);
    // 扭曲强度与质量关联（基准质量5000对应扭曲1.0）
    this.pipelineInstance.setDistortionStrength(this.settings.mass / 5000);
  }

  update(time, delta) {
    if (this.pipelineInstance) {
      this.pipelineInstance.setTime(time * 0.001);
      this.pipelineInstance.setBlackHolePos(this.x, this.y);
    }
  }

  updateSettings(settings) {
    this.settings = settings;
    if (this.pipelineInstance) {
      this.pipelineInstance.setEventHorizon(settings.eventHorizonRadius);
      // 扭曲强度与质量关联
      this.pipelineInstance.setDistortionStrength(settings.mass / 5000);
    }
  }

  updateGridSettings(gridSettings) {
    if (this.pipelineInstance) {
      this.pipelineInstance.setGridEnabled(gridSettings.enabled);
      this.pipelineInstance.setGridDensity(gridSettings.density);
      this.pipelineInstance.setGridColor(gridSettings.color);
    }
  }

  setPosition(x, y) {
    this.x = x;
    this.y = y;
    if (this.pipelineInstance) {
      this.pipelineInstance.setBlackHolePos(x, y);
    }
    return this;
  }

  destroy() {
    if (this.scene.cameras.main) {
      this.scene.cameras.main.removePostPipeline(BlackHolePipeline);
    }
  }
}
