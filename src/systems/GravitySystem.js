export default class GravitySystem {
  constructor(gravitationalConstant) {
    this.G = gravitationalConstant;
  }

  /**
   * 计算两个物体之间的引力
   * F = G * M * m / r^2
   * @param {Object} blackHole - 黑洞对象（包含 x, y 坐标）
   * @param {Object} spaceship - 飞船对象（包含 x, y 坐标）
   * @param {number} blackHoleMass - 黑洞质量
   * @param {number} spaceshipMass - 飞船质量
   * @returns {Object} 引力分量 { fx, fy }
   */
  calculateForce(blackHole, spaceship, blackHoleMass, spaceshipMass) {
    const dx = blackHole.x - spaceship.x;
    const dy = blackHole.y - spaceship.y;
    const distanceSquared = dx * dx + dy * dy;
    const distance = Math.sqrt(distanceSquared);
    
    // 防止距离过小导致引力过大
    const minDistance = 50;
    const effectiveDistance = Math.max(distance, minDistance);
    const effectiveDistanceSquared = effectiveDistance * effectiveDistance;
    
    // 计算引力大小
    const forceMagnitude = (this.G * blackHoleMass * spaceshipMass) / effectiveDistanceSquared;
    
    // 计算引力分量（指向黑洞的方向）
    const fx = forceMagnitude * (dx / distance);
    const fy = forceMagnitude * (dy / distance);
    
    return { fx, fy, magnitude: forceMagnitude, distance };
  }

  setGravitationalConstant(G) {
    this.G = G;
  }
}
