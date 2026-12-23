// The little house every lesson step measures, photographs and reconstructs.

// Order matters: the first six corners already give a well-posed DLT problem.
export const CONTROL_POINTS = [
  [2, 0, 1.6],
  [0, 0, 1.6],
  [2, 0, 0],
  [0, 1.2, 0],
  [2, 1.2, 1.6],
  [0, 2, 0.8],
  [2, 2, 0.8],
  [0, 1.2, 1.6],
  [2, 1.2, 0],
  [0, 0, 0],
  [1.5, 2.3, 0.4],
  [3.1, 0.8, 0.3],
];

const [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12] = CONTROL_POINTS;

export const EDGES = [
  [p1, p2], [p2, p10], [p10, p3], [p3, p1],
  [p5, p8], [p8, p4], [p4, p9], [p9, p5],
  [p1, p5], [p2, p8], [p3, p9], [p10, p4],
  [p6, p7], [p5, p7], [p9, p7], [p8, p6], [p4, p6],
  // door
  [[0.75, 0, 1.6], [0.75, 0.75, 1.6]], [[0.75, 0.75, 1.6], [1.25, 0.75, 1.6]], [[1.25, 0.75, 1.6], [1.25, 0, 1.6]],
  // window on the gable wall
  [[2, 0.5, 0.55], [2, 0.9, 0.55]], [[2, 0.9, 0.55], [2, 0.9, 1.05]], [[2, 0.9, 1.05], [2, 0.5, 1.05]], [[2, 0.5, 1.05], [2, 0.5, 0.55]],
  // chimney and signpost
  [[1.5, 1.6, 0.4], p11], [p11, [1.2, 2.3, 0.4]], [[1.2, 2.3, 0.4], [1.2, 1.6, 0.4]],
  [[3.1, 0, 0.3], p12], [p12, [3.1, 0.8, -0.1]], [[3.1, 0.8, -0.1], [3.1, 0.5, -0.1]], [[3.1, 0.5, -0.1], [3.1, 0.5, 0.3]],
];

export const FACES = [
  [p1, p2, p8, p5], [p3, p10, p4, p9], [p2, p10, p4, p6, p8], [p1, p3, p9, p7, p5],
  [p5, p8, p6, p7], [p9, p4, p6, p7],
];

// Slide a point along a skewed direction onto one upright plane, like printing the house on a poster.
const PLANE_POINT = [1.1, 0, 0.9];
const PLANE_NORMAL = [Math.SQRT1_2, 0, Math.SQRT1_2];
const SLIDE = [0.85, -0.18, 0.4];

export function flatten(point, amount) {
  if (amount === 0) {
    return point;
  }
  const along = (v) => v[0] * PLANE_NORMAL[0] + v[2] * PLANE_NORMAL[2];
  const distance = along([point[0] - PLANE_POINT[0], 0, point[2] - PLANE_POINT[2]]) / along(SLIDE);
  return point.map((value, k) => value - amount * distance * SLIDE[k] + (k === 1 ? amount * 0.3 : 0));
}
