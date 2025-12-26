import * as dat from 'dat.gui';

export default class GUIPanel {
  constructor(scene, settings) {
    this.scene = scene;
    this.settings = settings;
    
    this.createGUI();
  }

  createGUI() {
    this.gui = new dat.GUI({ width: 280 });
    this.gui.domElement.style.marginTop = '10px';
    
    // 黑洞设置
    const blackHoleFolder = this.gui.addFolder('黑洞属性');
    blackHoleFolder.add(this.settings.blackHole, 'mass', 500, 50000, 100)
      .name('质量')
      .onChange(() => this.updateScene());
    blackHoleFolder.add(this.settings.blackHole, 'eventHorizonRadius', 10, 100, 5)
      .name('事件视界半径')
      .onChange(() => this.updateScene());
    blackHoleFolder.add(this.settings.blackHole, 'influenceRadius', 200, 1000, 50)
      .name('引力影响范围')
      .onChange(() => this.updateScene());
    blackHoleFolder.open();
    
    // 飞船设置
    const spaceshipFolder = this.gui.addFolder('飞船属性');
    spaceshipFolder.add(this.settings.spaceship, 'mass', 0.1, 10, 0.1)
      .name('质量')
      .onChange(() => this.updateScene());
    spaceshipFolder.add(this.settings.spaceship, 'thrust', 50, 500, 10)
      .name('推力')
      .onChange(() => this.updateScene());
    spaceshipFolder.add(this.settings.spaceship, 'rotationSpeed', 1, 10, 0.5)
      .name('转向速度')
      .onChange(() => this.updateScene());
    spaceshipFolder.add(this.settings.spaceship, 'initialVelocity', 0, 200, 10)
      .name('初始速度');
    spaceshipFolder.open();
    
    // 物理设置
    const physicsFolder = this.gui.addFolder('物理参数');
    physicsFolder.add(this.settings.physics, 'gravitationalConstant', 10, 500, 10)
      .name('引力常数')
      .onChange(() => this.updateScene());
    physicsFolder.add(this.settings.physics, 'dampening', 0.99, 1, 0.001)
      .name('阻尼系数')
      .onChange(() => this.updateScene());
    physicsFolder.open();
    
    // 网格设置
    const gridFolder = this.gui.addFolder('网格设置');
    gridFolder.add(this.settings.grid, 'enabled')
      .name('显示网格')
      .onChange(() => this.updateScene());
    gridFolder.add(this.settings.grid, 'density', 5, 50, 1)
      .name('网格密度')
      .onChange(() => this.updateScene());
    gridFolder.addColor(this.settings.grid, 'color')
      .name('网格颜色')
      .onChange(() => this.updateScene());
    gridFolder.open();
    
    // 重置按钮
    const actions = {
      reset: () => this.scene.resetSpaceship()
    };
    this.gui.add(actions, 'reset').name('重置飞船位置');
  }

  updateScene() {
    this.scene.updateSettings(this.settings);
  }

  destroy() {
    if (this.gui) {
      this.gui.destroy();
    }
  }
}
