// Pure DLT maths: no DOM, no Three.js. Matrices are arrays of rows.

export const IMAGE = { width: 640, height: 480 };

export const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);
export const sub = (a, b) => a.map((value, i) => value - b[i]);
export const scale = (a, s) => a.map((value) => value * s);
export const norm = (a) => Math.sqrt(dot(a, a));
export const unit = (a) => scale(a, 1 / norm(a));
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const matVec = (A, x) => A.map((row) => dot(row, x));
export const matMul = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((sum, value, k) => sum + value * B[k][j], 0)));

// Camera frame follows the computer-vision convention: x right, y down, z forward.
export function makeCamera(center, target, focal) {
  const forward = unit(sub(target, center));
  const right = unit(cross(forward, [0, 1, 0]));
  const down = cross(forward, right);
  const R = [right, down, forward];
  const t = scale(matVec(R, center), -1);
  const K = [[focal, 0, IMAGE.width / 2], [0, focal, IMAGE.height / 2], [0, 0, 1]];
  const P = matMul(K, R.map((row, i) => [...row, t[i]]));
  return { K, R, t, C: center, P };
}

// Returns the homogeneous result (a, b, w) together with the pixel (u, v).
export function project(P, point) {
  const [a, b, w] = matVec(P, [...point, 1]);
  return { a, b, w, u: a / w, v: b / w };
}

// The two rows one correspondence adds to M.
export function pointRows([X, Y, Z], [u, v]) {
  return [
    [X, Y, Z, 1, 0, 0, 0, 0, -u * X, -u * Y, -u * Z, -u],
    [0, 0, 0, 0, X, Y, Z, 1, -v * X, -v * Y, -v * Z, -v],
  ];
}

export const buildM = (world, image) => world.flatMap((point, i) => pointRows(point, image[i]));

// One-sided Jacobi SVD. Singular values are descending; V[i] is the i-th right singular vector.
export function svd(A) {
  const n = A[0].length;
  const cols = Array.from({ length: n }, (_, j) => A.map((row) => row[j]));
  const V = Array.from({ length: n }, (_, j) => Array.from({ length: n }, (_, i) => (i === j ? 1 : 0)));
  const floor = 1e-32 * cols.reduce((sum, col) => sum + dot(col, col), 0);

  for (let sweep = 0; sweep < 60; sweep += 1) {
    let rotated = false;
    for (let p = 0; p < n - 1; p += 1) {
      for (let q = p + 1; q < n; q += 1) {
        const app = dot(cols[p], cols[p]);
        const aqq = dot(cols[q], cols[q]);
        const apq = dot(cols[p], cols[q]);
        if (Math.abs(apq) <= floor || Math.abs(apq) <= 1e-14 * Math.sqrt(app * aqq)) {
          continue;
        }
        rotated = true;
        const zeta = (aqq - app) / (2 * apq);
        const tan = (zeta >= 0 ? 1 : -1) / (Math.abs(zeta) + Math.sqrt(1 + zeta * zeta));
        const c = 1 / Math.sqrt(1 + tan * tan);
        const s = c * tan;
        [cols, V].forEach((set) => {
          for (let i = 0; i < set[p].length; i += 1) {
            const x = set[p][i];
            const y = set[q][i];
            set[p][i] = c * x - s * y;
            set[q][i] = s * x + c * y;
          }
        });
      }
    }
    if (!rotated) {
      break;
    }
  }

  const order = cols.map((col, j) => ({ sigma: norm(col), j })).sort((a, b) => b.sigma - a.sigma);
  return { sigma: order.map((entry) => entry.sigma), V: order.map((entry) => V[entry.j]) };
}

// Hartley normalisation: centroid at the origin, mean distance sqrt(dimension).
function normaliser(points) {
  const dim = points[0].length;
  const mean = points[0].map((_, k) => points.reduce((sum, p) => sum + p[k], 0) / points.length);
  const spread = points.reduce((sum, p) => sum + norm(sub(p, mean)), 0) / points.length;
  const s = Math.sqrt(dim) / spread;
  return { mean, s, apply: (p) => scale(sub(p, mean), s) };
}

const det3 = (H) => dot(H[0], cross(H[1], H[2]));

// P only matters up to scale: fix it so the third row reads as metric depth.
function fixScale(P) {
  const size = norm(P[2].slice(0, 3)) || 1;
  const sign = det3(P.map((row) => row.slice(0, 3))) < 0 ? -1 : 1;
  return P.map((row) => scale(row, sign / size));
}

// `blend` walks through the null space when the answer is not unique.
export function solveDLT(world, image, blend = 0) {
  const N3 = normaliser(world);
  const N2 = normaliser(image);
  const { sigma, V } = svd(buildM(world.map(N3.apply), image.map(N2.apply)));
  const nullity = sigma.filter((value) => value < 1e-9 * sigma[0]).length;
  const last = V[11];
  const p = nullity > 1
    ? last.map((value, i) => Math.cos(blend) * value + Math.sin(blend) * V[10][i])
    : last;

  const Pn = [p.slice(0, 4), p.slice(4, 8), p.slice(8, 12)];
  const T3 = [0, 1, 2].map((i) => [0, 1, 2, 3].map((j) => (j === 3 ? -N3.s * N3.mean[i] : i === j ? N3.s : 0)));
  const T2inv = [[1 / N2.s, 0, N2.mean[0]], [0, 1 / N2.s, N2.mean[1]], [0, 0, 1]];
  const P = fixScale(matMul(T2inv, matMul(Pn, [...T3, [0, 0, 0, 1]])));
  return { sigma, nullity, P, unique: nullity <= 1 };
}

// P = [H | h], H = K R (RQ via Gram-Schmidt from the bottom row), C = -inv(H) h.
export function decompose(P) {
  const H = P.map((row) => row.slice(0, 3));
  const h = P.map((row) => row[3]);
  const det = det3(H);
  if (Math.abs(det) < 1e-9) {
    return null;
  }
  const k33 = norm(H[2]);
  const r3 = scale(H[2], 1 / k33);
  const k23 = dot(H[1], r3);
  const rest2 = sub(H[1], scale(r3, k23));
  const k22 = norm(rest2);
  const r2 = scale(rest2, 1 / k22);
  const k13 = dot(H[0], r3);
  const k12 = dot(H[0], r2);
  const rest1 = sub(sub(H[0], scale(r3, k13)), scale(r2, k12));
  const k11 = norm(rest1);
  const r1 = scale(rest1, 1 / k11);
  const K = [[k11, k12, k13], [0, k22, k23], [0, 0, k33]].map((row) => scale(row, 1 / k33));
  // Cramer's rule for H C = -h.
  const column = (j) => H.map((row) => row[j]);
  const b = scale(h, -1);
  const solve = (x, y, z) => dot(x, cross(y, z)) / det;
  const C = [
    solve(b, column(1), column(2)),
    solve(column(0), b, column(2)),
    solve(column(0), column(1), b),
  ];
  return { K, R: [r1, r2, r3], C };
}
