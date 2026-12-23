import { decompose, makeCamera, norm, project, solveDLT, sub } from './dlt.js';
import { gaussian } from './noise.js';
import { CONTROL_POINTS, flatten } from './house.js';
import { course } from './content.js';
import { createScene } from './scene.js';
import { numbers, photo, photoLegend } from './panels.js';

const $ = (id) => document.getElementById(id);
const CAMERA_CENTER = [6.4, 2.6, 4.6];
const CAMERA_TARGET = [1.2, 0.95, 0.9];
const DEFAULTS = { count: 8, noise: 0, focal: 800, lambda: 1, flatten: 0 };
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// What each step starts with, which controls it offers, and when its task counts as done.
const STEPS = [
  { controls: [], done: (s) => s.touched.has('selected') },
  { controls: [], done: (s, m) => m.depths[s.selected] === Math.max(...m.depths) },
  { controls: ['lambda', 'focal'], done: (s) => s.touched.has('lambda') && s.touched.has('focal') },
  { controls: [], done: (s) => s.touched.has('selected') },
  { start: { count: 5 }, min: 5, controls: ['blend', 'count'], done: (s) => s.touched.has('blend') && s.count >= 6 },
  { start: { count: 6, noise: 3 }, controls: ['noise', 'count', 'resample'], done: (s) => s.noise === 0 },
  { start: { count: 6, noise: 2 }, controls: ['noise', 'count', 'resample'], done: (s) => s.noise >= 4 && s.count === 12 },
  { start: { count: 8, noise: 1 }, controls: ['flatten', 'noise', 'count', 'resample'], done: (s) => s.flatten === 1 },
];

const SLIDERS = {
  count: { min: 6, max: 12, step: 1, format: (v) => `${v}` },
  noise: { min: 0, max: 8, step: 0.5, format: (v) => `${v} px` },
  focal: { min: 500, max: 1000, step: 10, format: (v) => `${v} px` },
  lambda: { min: 0.5, max: 3, step: 0.1, format: (v) => `× ${v.toFixed(1)}` },
  flatten: { min: 0, max: 1, step: 0.01, format: (v) => `${Math.round(v * 100)}%` },
};

const state = {
  language: localStorage.getItem('dlt-language') === 'en' ? 'en' : 'zhTW',
  step: Math.min(STEPS.length, Math.max(1, Number(location.hash.slice(1)) || 1)) - 1,
  selected: 0,
  seed: 111,
  blend: 0,
  pov: false,
  touched: new Set(),
  finished: new Set(),
  answers: {},
  ...DEFAULTS,
};
let model;

const measure = (exact, seed) => exact.map(({ u, v }, i) => [
  u + state.noise * gaussian(seed, 2 * i),
  v + state.noise * gaussian(seed, 2 * i + 1),
]);

// One noisy photo can be lucky or unlucky; the median over many shows the actual trend.
const TRIALS = 60;
function typicalCentreError(world, exact, camera) {
  const errors = Array.from({ length: TRIALS }, (_, k) => {
    const found = decompose(solveDLT(world, measure(exact, 1000 + k)).P);
    return found ? norm(sub(found.C, camera.C)) : Infinity;
  }).sort((a, b) => a - b);
  return errors[TRIALS / 2];
}

function computeModel() {
  const t = course[state.language];
  const camera = makeCamera(CAMERA_CENTER, CAMERA_TARGET, state.focal);
  const world = CONTROL_POINTS.slice(0, state.count).map((point) => flatten(point, state.flatten));
  const exact = world.map((point) => project(camera.P, point));
  const pixels = measure(exact, state.seed);
  const solution = solveDLT(world, pixels, state.blend);
  const squared = CONTROL_POINTS.map((point) => {
    const a = project(camera.P, point);
    const b = project(solution.P, point);
    return (a.u - b.u) ** 2 + (a.v - b.v) ** 2;
  });
  const show = { rays: state.step >= 1, guides: state.step >= 1 && state.step <= 3, estimate: state.step >= 6 };
  return {
    camera,
    world,
    pixels,
    solution,
    show,
    depths: exact.map(({ w }) => w),
    selected: state.selected,
    lambda: state.lambda,
    flat: state.flatten,
    estimate: solution.unique ? decompose(solution.P) : null,
    typicalError: state.step >= 6 && solution.unique ? typicalCentreError(world, exact, camera) : null,
    houseError: Math.sqrt(squared.reduce((sum, value) => sum + value, 0) / squared.length),
    // With 5 points one candidate is worth drawing; with coplanar points there is nothing sensible to draw.
    drawEstimate: state.step >= 4 && solution.nullity <= 2,
    text: t.labels,
  };
}

// Null-space angles whose camera sees a wrong but still recognisable house.
function plausibleBlends() {
  const steps = 360;
  const angles = Array.from({ length: steps }, (_, i) => (i * Math.PI) / steps);
  const plausible = angles.map((angle) => {
    const { P } = solveDLT(model.world, model.pixels, angle);
    const all = CONTROL_POINTS.map((point) => project(P, point));
    const truth = CONTROL_POINTS.map((point) => project(model.camera.P, point));
    return all.every(({ u, v, w }, i) => w * all[0].w > 0 && Math.hypot(u - truth[i].u, v - truth[i].v) < 110);
  });
  // The angles wrap around at 180 degrees: start from a gap so the result is one continuous run.
  const gap = Math.max(0, plausible.indexOf(false));
  return angles.map((_, i) => (gap + i) % steps).filter((i) => plausible[i]).map((i) => angles[i]);
}

const typeset = (root) => window.renderMathInElement?.(root, {
  delimiters: [{ left: '$$', right: '$$', display: true }, { left: '$', right: '$', display: false }],
  trust: true,
  strict: false,
  macros: {
    '\\W': '\\htmlClass{c-world}{#1}', '\\I': '\\htmlClass{c-image}{#1}', '\\U': '\\htmlClass{c-unknown}{#1}', '\\E': '\\htmlClass{c-estimate}{#1}',
  },
});

// ── Rendering ───────────────────────────────────────
const scene = createScene($('canvas'), $('scene-labels'), select);

function renderVisuals() {
  model = computeModel();
  scene.update(model);
  $('photo').innerHTML = photo(model);
}

function renderNumbers() {
  const t = course[state.language];
  $('photo-legend').innerHTML = photoLegend(model, t);
  $('numbers').innerHTML = numbers(state.step, model, t);
}

function renderTask() {
  const t = course[state.language];
  const step = t.steps[state.step];
  if (STEPS[state.step].done(state, model)) {
    state.finished.add(state.step);
  }
  const finished = state.finished.has(state.step);
  $('task').classList.toggle('finished', finished);
  $('task-text').textContent = step.task;
  $('task-done').hidden = !finished;
  $('task-done').innerHTML = finished ? `<b>✓ ${t.tryDone}</b>${step.done}` : '';
  document.querySelectorAll('#steps button').forEach((button, i) => button.classList.toggle('finished', state.finished.has(i)));
}

function renderControls() {
  const t = course[state.language];
  const { controls, min } = STEPS[state.step];
  $('controls').innerHTML = controls.map((name) => {
    const slider = SLIDERS[name];
    if (!slider) {
      return `<button type="button" class="button" data-action="${name}">${t.controls[name]}</button>`;
    }
    return `<label class="slider"><span>${t.controls[name]}</span><output>${slider.format(state[name])}</output>
      <input type="range" data-control="${name}" min="${name === 'count' && min ? min : slider.min}" max="${slider.max}" step="${slider.step}" value="${state[name]}" /></label>`;
  }).join('');
  syncBlendButton();
}

function syncBlendButton() {
  const button = document.querySelector('[data-action="blend"]');
  if (button) {
    button.disabled = model.solution.unique;
  }
}

function renderQuiz() {
  const { quiz } = course[state.language].steps[state.step];
  const chosen = state.answers[state.step];
  $('quiz-question').textContent = quiz.q;
  $('quiz-options').innerHTML = quiz.options.map(([text], i) => {
    const status = i !== chosen ? '' : i === quiz.answer ? 'right' : 'wrong';
    return `<button type="button" class="option ${status}" data-option="${i}" aria-pressed="${i === chosen}">${text}</button>`;
  }).join('');
  $('quiz-feedback').textContent = chosen === undefined ? '' : `${chosen === quiz.answer ? '✓' : '✕'} ${quiz.options[chosen][1]}`;
}

function renderLesson() {
  const t = course[state.language];
  const step = t.steps[state.step];
  document.documentElement.lang = state.language === 'en' ? 'en' : 'zh-Hant';
  document.title = t.title;
  $('title').textContent = t.title;
  $('subtitle').textContent = t.subtitle;
  $('language').textContent = t.switchLanguage;
  $('steps').innerHTML = t.steps.map((item, i) => `<li><button type="button" data-step="${i}" ${i === state.step ? 'aria-current="step"' : ''}><i>${i + 1}</i><span>${item.short}</span></button></li>`).join('');
  $('step-count').textContent = t.stepOf(state.step + 1, t.steps.length);
  $('lesson-title').textContent = step.title;
  $('key-label').textContent = t.keyLabel;
  $('key').textContent = step.key;
  $('lesson-body').innerHTML = step.body;
  typeset($('lesson-body'));
  $('try-label').textContent = t.tryLabel;
  $('quiz-label').textContent = t.quizLabel;
  $('scene-title').textContent = t.sceneTitle;
  $('scene-hint').textContent = t.sceneHint;
  $('photo-title').textContent = t.photoTitle;
  $('pov').textContent = state.pov ? t.povOff : t.povOn;
  $('prev').textContent = t.prev;
  $('next').textContent = t.next;
  $('prev').disabled = state.step === 0;
  $('next').disabled = state.step === t.steps.length - 1;
}

function renderAll() {
  renderVisuals();
  renderNumbers();
  renderLesson();
  renderControls();
  renderTask();
  renderQuiz();
}

function refresh() {
  renderVisuals();
  renderNumbers();
  renderTask();
  syncBlendButton();
}

// ── Actions ─────────────────────────────────────────
let animation = 0;
function animate(duration, onFrame, onEnd) {
  cancelAnimationFrame(animation);
  const start = performance.now();
  const tick = (now) => {
    const progress = reducedMotion ? 1 : Math.min(1, Math.max(0, now - start) / duration);
    onFrame(progress * progress * (3 - 2 * progress));
    if (progress < 1) {
      animation = requestAnimationFrame(tick);
    } else {
      onEnd?.();
    }
  };
  animation = requestAnimationFrame(tick);
}

function select(point) {
  if (point === state.selected) {
    return;
  }
  state.selected = point;
  state.touched.add('selected');
  refresh();
}

function goTo(step) {
  if (step < 0 || step >= STEPS.length) {
    return;
  }
  cancelAnimationFrame(animation);
  scene.setTravel(1);
  Object.assign(state, DEFAULTS, STEPS[step].start, { step, blend: 0, selected: 0, touched: new Set() });
  history.replaceState(null, '', `#${step + 1}`);
  renderVisuals();
  resetBlend();
  renderAll();
  $('lesson').scrollTop = 0;
  window.scrollTo(0, 0);
  if (step === 1) {
    animate(1600, (value) => scene.setTravel(value));
  }
}

const BLEND_STOPS = [0.12, 0.92, 0.3, 0.75];
let blends = [];
let blendTurn = 0;
function resetBlend() {
  blends = model.solution.nullity === 2 ? plausibleBlends() : [];
  state.blend = blends[Math.floor(blends.length * BLEND_STOPS[0])] ?? 0;
  blendTurn = 0;
}

function nextBlend() {
  if (!blends.length) {
    return;
  }
  blendTurn += 1;
  const from = Math.max(0, blends.indexOf(state.blend));
  const to = Math.floor(blends.length * BLEND_STOPS[blendTurn % BLEND_STOPS.length]);
  state.touched.add('blend');
  // Walk only through plausible cameras, so the house bends instead of jumping.
  animate(900, (value) => {
    state.blend = blends[Math.min(blends.length - 1, Math.round(from + (to - from) * value))];
    renderVisuals();
  }, refresh);
}

$('steps').addEventListener('click', (event) => {
  const button = event.target.closest('[data-step]');
  if (button) {
    goTo(Number(button.dataset.step));
  }
});
$('prev').addEventListener('click', () => goTo(state.step - 1));
$('next').addEventListener('click', () => goTo(state.step + 1));
window.addEventListener('keydown', (event) => {
  if (event.target.closest('input') || event.altKey || event.ctrlKey || event.metaKey) {
    return;
  }
  if (event.key === 'ArrowRight') {
    goTo(state.step + 1);
  } else if (event.key === 'ArrowLeft') {
    goTo(state.step - 1);
  }
});
window.addEventListener('hashchange', () => goTo((Number(location.hash.slice(1)) || 1) - 1));

$('language').addEventListener('click', () => {
  state.language = state.language === 'en' ? 'zhTW' : 'en';
  localStorage.setItem('dlt-language', state.language);
  renderAll();
});

$('pov').addEventListener('click', () => {
  state.pov = !state.pov;
  scene.setPov(state.pov);
  $('pov').textContent = course[state.language][state.pov ? 'povOff' : 'povOn'];
  $('scene-hint').hidden = state.pov;
});

$('controls').addEventListener('input', (event) => {
  const name = event.target.dataset.control;
  if (!name) {
    return;
  }
  cancelAnimationFrame(animation);
  state[name] = Number(event.target.value);
  state.touched.add(name);
  state.selected = Math.min(state.selected, state.count - 1);
  event.target.parentElement.querySelector('output').textContent = SLIDERS[name].format(state[name]);
  if (name === 'count') {
    state.blend = 0;
    renderVisuals();
    resetBlend();
  }
  refresh();
});

$('controls').addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  if (action === 'blend') {
    nextBlend();
  } else if (action === 'resample') {
    state.seed += 1;
    refresh();
  }
});

$('quiz-options').addEventListener('click', (event) => {
  const option = event.target.closest('[data-option]');
  if (option) {
    state.answers[state.step] = Number(option.dataset.option);
    renderQuiz();
  }
});

[$('photo'), $('numbers')].forEach((root) => {
  const pickFrom = (event) => {
    const target = event.target.closest('[data-point]');
    if (target) {
      select(Number(target.dataset.point));
    }
  };
  root.addEventListener('click', pickFrom);
  root.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      pickFrom(event);
    }
  });
});

// One tooltip serves glossary terms, matrix cells and bars.
const tip = $('tip');
function showTip(event) {
  const target = event.target.closest?.('[data-term], [data-tip]');
  if (!target) {
    tip.hidden = true;
    return;
  }
  tip.textContent = target.dataset.tip ?? course[state.language].terms[target.dataset.term];
  tip.hidden = false;
  const box = target.getBoundingClientRect();
  const left = Math.min(window.innerWidth - tip.offsetWidth - 12, Math.max(12, box.left + box.width / 2 - tip.offsetWidth / 2));
  const above = box.top - tip.offsetHeight - 8;
  tip.style.left = `${left}px`;
  tip.style.top = `${above > 8 ? above : box.bottom + 8}px`;
}
['pointerover', 'focusin', 'click'].forEach((type) => document.addEventListener(type, showTip));
document.addEventListener('focusout', () => { tip.hidden = true; });
document.addEventListener('scroll', () => { tip.hidden = true; }, true);

goTo(state.step);
(function loop() {
  requestAnimationFrame(loop);
  scene.render();
}());
