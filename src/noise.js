// Repeatable Gaussian noise: moving the slider scales the same errors instead of rerolling them.
export function gaussian(seed, index) {
  const random = (k) => {
    let x = Math.imul((seed * 7919 + index * 131 + k) ^ 0x9e3779b9, 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return ((x ^ (x >>> 16)) >>> 0) / 2 ** 32;
  };
  return Math.sqrt(-2 * Math.log(1 - random(1))) * Math.cos(2 * Math.PI * random(2));
}
