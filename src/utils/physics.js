/**
 * 物理计算工具函数
 */

/**
 * 计算两点之间的距离
 * @param {number} x1 
 * @param {number} y1 
 * @param {number} x2 
 * @param {number} y2 
 * @returns {number}
 */
export function distance(x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * 计算向量的模
 * @param {number} x 
 * @param {number} y 
 * @returns {number}
 */
export function magnitude(x, y) {
  return Math.sqrt(x * x + y * y);
}

/**
 * 归一化向量
 * @param {number} x 
 * @param {number} y 
 * @returns {Object} { x, y }
 */
export function normalize(x, y) {
  const mag = magnitude(x, y);
  if (mag === 0) return { x: 0, y: 0 };
  return { x: x / mag, y: y / mag };
}

/**
 * 计算两点之间的角度（弧度）
 * @param {number} x1 
 * @param {number} y1 
 * @param {number} x2 
 * @param {number} y2 
 * @returns {number}
 */
export function angleBetween(x1, y1, x2, y2) {
  return Math.atan2(y2 - y1, x2 - x1);
}

/**
 * 线性插值
 * @param {number} a 
 * @param {number} b 
 * @param {number} t 
 * @returns {number}
 */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * 限制值在范围内
 * @param {number} value 
 * @param {number} min 
 * @param {number} max 
 * @returns {number}
 */
export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
