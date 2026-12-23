// HTML/SVG strings for the photo and the "numbers" panel. Nothing here keeps state.
import { IMAGE, dot, norm, pointRows, project, sub } from './dlt.js';
import { EDGES } from './house.js';

const fix = (value, digits = 2) => {
  const text = value.toFixed(digits);
  return Number(text) === 0 ? (0).toFixed(digits) : text.replace('-', '−');
};
const short = (value) => {
  if (Math.abs(value) >= 1e5) {
    return value.toExponential(0).replace('-', '−');
  }
  return fix(value, Math.abs(value) >= 100 || Number.isInteger(value) ? 0 : Math.abs(value) >= 10 ? 1 : 2);
};

export function matrix(rows, className = '') {
  const cells = rows.flat().map((value) => `<span>${typeof value === 'number' ? short(value) : value}</span>`).join('');
  return `<span class="matrix ${className}" style="--cols:${rows[0].length}">${cells}</span>`;
}

// ── Photo ───────────────────────────────────────────
function houseLines(P, className) {
  // A wrong P can push corners behind the camera; those edges have no image.
  const sign = Math.sign(EDGES.reduce((sum, [a, b]) => sum + Math.sign(project(P, a).w) + Math.sign(project(P, b).w), 0)) || 1;
  const path = EDGES.map(([a, b]) => [project(P, a), project(P, b)])
    .filter((ends) => ends.every(({ u, v, w }) => w * sign > 1e-6 && Math.abs(u) < 1e4 && Math.abs(v) < 1e4))
    .map(([a, b]) => `M${a.u.toFixed(1)} ${a.v.toFixed(1)}L${b.u.toFixed(1)} ${b.v.toFixed(1)}`).join('');
  return `<path class="${className}" d="${path}"/>`;
}

export function photo(model) {
  const { width, height } = IMAGE;
  const { camera, pixels, selected, show, solution } = model;
  const [u, v] = pixels[selected];
  const parts = [
    `<path class="grid" d="M${width / 2} 0V${height}M0 ${height / 2}H${width}"/>`,
    houseLines(camera.P, 'truth'),
  ];
  if (model.drawEstimate) {
    parts.push(houseLines(solution.P, 'estimate'));
  }
  if (show.guides) {
    parts.push(`<path class="guide" d="M${u} 0V${v}M0 ${v}H${u}"/>
      <text class="guide-text" x="${u + 8}" y="30">u = ${fix(u, 0)}</text>
      <text class="guide-text" x="8" y="${v - 8}">v = ${fix(v, 0)}</text>`);
  }
  pixels.forEach(([pu, pv], i) => {
    const on = i === selected ? ' selected' : '';
    parts.push(`<g class="pixel${on}" data-point="${i}" role="button" tabindex="0" aria-label="${i + 1}">
      <circle class="hit" cx="${pu}" cy="${pv}" r="22"/><circle class="dot" cx="${pu}" cy="${pv}" r="${on ? 9 : 6}"/>
      <text x="${pu + 11}" y="${pv - 9}">${i + 1}</text></g>`);
  });
  return parts.join('');
}

export function photoLegend(model, t) {
  const item = (kind, text) => `<span class="key"><i class="${kind}"></i>${text}</span>`;
  return item('observed', t.legend.observed) + item('truth', t.legend.truth)
    + (model.drawEstimate ? item('estimate', t.legend.estimate) : '');
}

// ── Number panels, one per step ─────────────────────
const heading = (text) => `<h3>${text}</h3>`;
const triple = (values, digits) => `(${values.map((value) => fix(value, digits)).join(', ')})`;

function pairsPanel({ world, pixels, selected }, d) {
  const rows = world.map((point, i) => `
    <tr class="${i === selected ? 'selected' : ''}" data-point="${i}" tabindex="0">
      <th scope="row">${i + 1}</th><td class="c-world">${triple(point, 1)}</td><td class="arrow">→</td><td class="c-image">${triple(pixels[i], 0)}</td>
    </tr>`).join('');
  return `${heading(d.pairs)}<table class="table"><thead><tr><th>${d.point}</th><th>${d.world}</th><th></th><th>${d.pixel} (u, v)</th></tr></thead><tbody>${rows}</tbody></table>`;
}

function projectPanel({ world, selected, camera }, d) {
  const point = world[selected];
  const { a, b, w, u, v } = project(camera.P, point);
  return `${heading(d.projecting(selected + 1))}
    <div class="flow">
      <figure><figcaption>${d.corner}</figcaption>${matrix([...point.map((x) => [fix(x, 1)]), ['1']], 'c-world')}</figure>
      <span class="op">→</span>
      <figure><figcaption>${d.afterP}</figcaption>${matrix([[`a = ${fix(a, 1)}`], [`b = ${fix(b, 1)}`], [`<b class="c-unknown">w = ${fix(w, 2)}</b>`]])}</figure>
      <span class="op">→</span>
      <figure><figcaption>${d.divide}</figcaption>${matrix([[`u = ${fix(u, 1)}`], [`v = ${fix(v, 1)}`]], 'c-image')}</figure>
    </div>
    <div class="depth"><span>${d.depth}</span><div class="depth-bar"><i style="width:${Math.min(100, (w / 9) * 100)}%"></i></div></div>`;
}

function insidePanel({ world, selected, camera, lambda }, d) {
  const scaled = camera.P.map((row) => row.map((value) => value * lambda));
  const { a, b, w, u, v } = project(scaled, world[selected]);
  const pose = camera.R.map((row, i) => [...row, camera.t[i]]);
  const label = lambda === 1 ? 'P' : `${fix(lambda, 1)} P`;
  return `${heading(d.inside)}
    <div class="flow equation"><b class="symbol c-unknown">${label}</b><span class="op">=</span>${matrix(scaled, 'c-unknown')}</div>
    <div class="flow equation"><span class="op">=</span><b class="symbol">${lambda === 1 ? '' : `${fix(lambda, 1)} · `}K</b>${matrix(camera.K)}<b class="symbol">[R | t]</b>${matrix(pose)}</div>
    <p class="result">(${fix(a, 0)} ÷ ${fix(w, 2)}, ${fix(b, 0)} ÷ ${fix(w, 2)}) = <b class="c-image">(${fix(u, 1)}, ${fix(v, 1)})</b><small>${d.same}</small></p>`;
}

function rowsPanel({ world, pixels, selected }, d) {
  const [rowU, rowV] = pointRows(world[selected], pixels[selected]);
  const group = (row, from) => row.slice(from, from + 4);
  const names = [1, 2, 3].map((r) => [1, 2, 3, 4].map((c) => `<th>p<sub>${r}${c}</sub></th>`).join('')).join('');
  const line = (row, label) => `<tr><th scope="row">${label}</th>${[0, 4, 8].map((from) => group(row, from)
    .map((value) => `<td class="${value === 0 ? 'zero' : from === 8 ? 'mixed' : 'c-world'}">${value === 0 || value === 1 ? value : fix(value, Math.abs(value) < 100 ? 1 : 0)}</td>`).join('')).join('')}</tr>`;
  const [u, v] = pixels[selected];
  return `${heading(d.rowsFor(selected + 1))}
    <p class="given">X, Y, Z = <b class="c-world">${triple(world[selected], 1)}</b>　u, v = <b class="c-image">${triple([u, v], 1)}</b></p>
    <div class="scroll-x"><table class="rows"><thead>
      <tr><th></th><th colspan="4" class="c-unknown">p₁</th><th colspan="4" class="c-unknown">p₂</th><th colspan="4" class="c-unknown">p₃</th></tr>
      <tr class="names"><th></th>${names}</tr></thead>
      <tbody>${line(rowU, d.fromU)}${line(rowV, d.fromV)}
      <tr class="recipe"><th></th><td colspan="4">X Y Z 1</td><td colspan="4">X Y Z 1</td><td colspan="4">−u·(X Y Z 1)<br>−v·(X Y Z 1)</td></tr></tbody></table></div>
    <p class="note">${d.times}</p>`;
}

function heatColor(value) {
  if (Math.abs(value) < 1e-9) {
    return 'transparent';
  }
  const strength = 25 + 75 * Math.min(1, Math.log10(1 + Math.abs(value)) / 3.2);
  return `color-mix(in oklab, var(${value > 0 ? '--heat-pos' : '--heat-neg'}) ${strength.toFixed(0)}%, var(--heat-mid))`;
}

function stackPanel({ world, pixels, selected }, d) {
  const count = world.length * 2;
  const missing = Math.max(0, 11 - count);
  const cells = world.map((point, i) => pointRows(point, pixels[i]).map((row, k) => `
    <div class="heat-row ${i === selected ? 'selected' : ''} ${k ? 'second' : ''}" data-point="${i}"><span class="heat-name">${k ? '' : i + 1}</span>${
  row.map((value, j) => `<i style="background:${heatColor(value)}" data-tip="${d.point} ${i + 1} · p${Math.floor(j / 4) + 1}${(j % 4) + 1} : ${short(value)}"></i>`).join('')}</div>`).join('')).join('');
  const slots = Array.from({ length: Math.max(11, count) }, (_, i) => `<i class="${i < count ? 'on' : ''} ${i >= 11 ? 'extra' : ''}"></i>`).join('');
  return `${heading(d.stack)}
    <div class="counter ${missing ? 'missing' : 'ok'}">
      <span><b>${count}</b> ${d.equations} / ${d.needed} <b>11</b></span><div class="slots">${slots}</div>
      <strong>${missing ? `✕ ${d.short(missing)}` : `✓ ${d.enough}`}</strong>
    </div>
    <div class="heat" style="--cell:${count > 16 ? 6 : 10}px">${cells}</div><p class="note">${d.heat}</p>`;
}

const SIGMA_FLOOR = 1e-4;
function sigmaChart(sigma, highlight) {
  const top = Math.log10(10 / SIGMA_FLOOR);
  const bars = sigma.map((value, i) => {
    const tiny = value < SIGMA_FLOOR;
    const height = tiny ? 0 : Math.max(2, (Math.log10(value / SIGMA_FLOOR) / top) * 100);
    const text = tiny ? '≈ 0' : value < 0.01 ? value.toExponential(1).replace('-', '−') : fix(value, value < 0.1 ? 3 : 2);
    return `<div class="bar ${highlight(value, i) ? 'hot' : ''}" data-tip="σ${i + 1} = ${text}" tabindex="0">
      ${i === 11 || tiny ? `<em>${text}</em>` : ''}<i style="height:${height}%"></i><span>${i + 1}</span></div>`;
  }).join('');
  return `<div class="sigma"><div class="ticks"><span>10</span><span>0.1</span><span>≤ 0.0001</span></div><div class="bars">${bars}</div></div>`;
}

function svdPanel({ solution, camera }, d) {
  return `<div class="split"><section>${heading(d.sigma)}${sigmaChart(solution.sigma, (_, i) => i === 11)}</section>
    <section>${heading(`${d.smallest} → ${d.result}`)}${matrix(solution.P, 'c-estimate')}
    <h3 class="second">${d.truth}</h3>${matrix(camera.P, 'c-unknown')}</section></div>`;
}

function rotationError(A, B) {
  const trace = A.reduce((sum, row, i) => sum + dot(row, B[i]), 0);
  return (Math.acos(Math.min(1, Math.max(-1, (trace - 1) / 2))) * 180) / Math.PI;
}

function cameraPanel({ camera, estimate, typicalError }, d) {
  const row = (name, truth, value) => `<tr><th scope="row">${name}</th><td class="c-camera">${truth}</td><td class="c-estimate">${estimate ? value() : d.none}</td></tr>`;
  const { K, C, R } = camera;
  return `${heading(d.recovered)}<table class="table compare"><thead><tr><th>${d.param}</th><th>${d.trueValue}</th><th>${d.estValue}</th></tr></thead><tbody>
    ${row(d.fx, fix(K[0][0], 0), () => fix(estimate.K[0][0], 0))}
    ${row(d.fy, fix(K[1][1], 0), () => fix(estimate.K[1][1], 0))}
    ${row(d.skew, '0', () => fix(estimate.K[0][1], 1))}
    ${row(d.principal, triple([K[0][2], K[1][2]], 0), () => triple([estimate.K[0][2], estimate.K[1][2]], 0))}
    ${row(d.centre, triple(C, 2), () => triple(estimate.C, 2))}
    ${row(d.angle, '0°', () => `${fix(rotationError(R, estimate.R), 1)}°`)}
  </tbody></table>
  <p class="typical"><span>${d.typical}</span><b>${typicalError === null ? d.none : `${fix(typicalError, 2)} ${d.metres}`}</b></p>`;
}

function healthPanel({ solution, estimate, camera, houseError, typicalError }, t) {
  const d = t.data;
  const near = (value) => value < 1e-6 * solution.sigma[0];
  const usable = solution.unique && estimate;
  const centreError = usable ? norm(sub(estimate.C, camera.C)) : Infinity;
  const kind = !solution.unique ? 'none' : houseError < 6 && centreError < 0.6 ? 'good' : houseError < 25 && centreError < 3 ? 'fair' : 'bad';
  const [icon, title, detail] = t.verdict[kind];
  const metric = (label, value) => `<div class="metric"><span>${label}</span><b>${value}</b></div>`;
  return `<div class="split"><section>${heading(d.sigma)}${sigmaChart(solution.sigma, (value, i) => i === 11 || near(value))}</section>
    <section>${heading(d.health)}<div class="verdict ${kind}"><b>${icon} ${title}</b><p>${detail}</p></div>
    ${metric(d.zeros, solution.sigma.filter(near).length)}
    ${metric(d.houseError, usable ? `${fix(houseError, 1)} px` : d.none)}
    ${metric(d.centreError, usable ? `${fix(centreError, 2)} ${d.metres}` : d.none)}
    ${metric(d.typical, usable ? `${fix(typicalError, 2)} ${d.metres}` : d.none)}</section></div>`;
}

export function numbers(step, model, t) {
  const panels = [pairsPanel, projectPanel, insidePanel, rowsPanel, stackPanel, svdPanel, cameraPanel];
  return step < panels.length ? panels[step](model, t.data) : healthPanel(model, t);
}
