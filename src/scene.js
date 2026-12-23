import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { IMAGE } from './dlt.js';
import { CONTROL_POINTS, EDGES, FACES, flatten } from './house.js';

const COLORS = { world: 0xe07a84, image: 0xa3be8c, unknown: 0xebcb8b, camera: 0x88c0d0, estimate: 0xc79bc4, house: 0xd8dee9 };
const PIXEL = 0.0021; // size of one pixel in the 3D scene, so focal length maps to plane distance
const VIEW_FOV = 25;
const vec = (p) => new THREE.Vector3(...p);

export function createScene(canvas, labelLayer, onSelect) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  const scene = new THREE.Scene();

  const viewCamera = new THREE.PerspectiveCamera(VIEW_FOV, 1, 0.1, 100);
  const HOME = { position: new THREE.Vector3(-0.6, 4.3, 12.6), target: new THREE.Vector3(3.25, 1.15, 2.1) };
  viewCamera.position.copy(HOME.position);
  const photoCamera = new THREE.PerspectiveCamera(33, 1, 0.03, 100);
  const controls = new OrbitControls(viewCamera, canvas);
  controls.target.copy(HOME.target);
  controls.enableDamping = true;
  controls.enablePan = false;
  controls.minDistance = 5;
  controls.maxDistance = 22;
  controls.maxPolarAngle = 1.55;

  scene.add(new THREE.AmbientLight(0xffffff, 0.9));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.6);
  keyLight.position.set(5, 9, 8);
  scene.add(keyLight);

  const grid = new THREE.GridHelper(16, 16, 0x4c566a, 0x3b4252);
  grid.material.transparent = true;
  grid.material.opacity = 0.45;
  grid.position.set(3, -0.01, 1);
  scene.add(grid);

  const lineMaterials = [];
  function fatLines(color, width, options = {}) {
    const material = new LineMaterial({ color, linewidth: width, transparent: true, ...options });
    lineMaterials.push(material);
    const line = new LineSegments2(new LineSegmentsGeometry(), material);
    line.frustumCulled = false;
    line.setSegments = (segments) => {
      line.visible = segments.length > 0;
      if (line.visible) {
        line.geometry.dispose();
        line.geometry = new LineSegmentsGeometry().setPositions(segments.flat(2));
        line.computeLineDistances();
      }
    };
    scene.add(line);
    return line;
  }

  const axisLines = [0xbf616a, 0x7fae6a, 0x6f94c4].map((color, k) => {
    const line = fatLines(color, 3);
    line.setSegments([[[0, 0, 0], [0, 1, 2].map((i) => (i === k ? 2.7 : 0))]]);
    return line;
  });
  const houseGhost = fatLines(COLORS.house, 1.2, { opacity: 0.22 });
  houseGhost.setSegments(EDGES);
  const houseLines = fatLines(COLORS.house, 2, { opacity: 0.85 });
  const raysFar = fatLines(COLORS.camera, 1.2, { opacity: 0.28 });
  const raySelected = fatLines(COLORS.unknown, 3);
  const frame = fatLines(COLORS.camera, 2.2);
  const frustum = fatLines(COLORS.camera, 1.2, { opacity: 0.45 });
  const estimateLines = fatLines(COLORS.estimate, 2.4);
  const errorLine = fatLines(COLORS.estimate, 2, { dashed: true, dashSize: 0.1, gapSize: 0.08 });

  const faces = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ color: 0x81a1c1, transparent: true, opacity: 0.09, side: THREE.DoubleSide, depthWrite: false }),
  );
  scene.add(faces);

  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(IMAGE.width * PIXEL, IMAGE.height * PIXEL),
    new THREE.MeshBasicMaterial({ color: COLORS.camera, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false }),
  );
  scene.add(plane);

  const body = new THREE.Group();
  const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xd8dee9, roughness: 0.5, metalness: 0.2 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.26), bodyMaterial);
  box.position.z = 0.24;
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0x4c566a, roughness: 0.4 }));
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.06;
  body.add(box, lens);
  scene.add(body);

  const sphere = new THREE.SphereGeometry(1, 20, 20);
  const dots = (color) => CONTROL_POINTS.map((_, i) => {
    const mesh = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.25, roughness: 0.4 }));
    mesh.userData.point = i;
    scene.add(mesh);
    return mesh;
  });
  const corners = dots(COLORS.world);
  const pixels = dots(COLORS.image);

  const labels = new Map();
  function setLabel(key, text, position, className) {
    if (!labels.has(key)) {
      const element = document.createElement('span');
      labelLayer.appendChild(element);
      labels.set(key, { element, position: new THREE.Vector3() });
    }
    const label = labels.get(key);
    label.element.textContent = text;
    label.element.className = `scene-label ${className}`;
    label.position.copy(position);
    label.on = true;
  }

  let model = null;
  let travel = 1;
  let pov = false;

  function cameraPose(camera) {
    const [right, down, forward] = camera.R.map(vec);
    const center = vec(camera.C);
    return {
      center,
      forward,
      quaternion: new THREE.Quaternion().setFromRotationMatrix(
        new THREE.Matrix4().makeBasis(right, down.clone().negate(), forward.clone().negate()),
      ),
      // 3D position of pixel (u, v) on this camera's image plane
      onPlane: ([u, v]) => center.clone()
        .addScaledVector(forward, camera.K[0][0] * PIXEL)
        .addScaledVector(right, (u - camera.K[0][2]) * PIXEL)
        .addScaledVector(down, (v - camera.K[1][2]) * PIXEL),
    };
  }

  const imageCorners = [[0, 0], [IMAGE.width, 0], [IMAGE.width, IMAGE.height], [0, IMAGE.height]];
  const arr = (v) => v.toArray();
  const loop = (points) => points.map((p, i) => [p, points[(i + 1) % points.length]]);

  function update(next) {
    model = next;
    labels.forEach((label) => { label.on = false; });
    const { camera, world, pixels: uv, flat, selected, show, text } = model;

    houseGhost.visible = flat > 0;
    houseLines.setSegments(EDGES.map((edge) => edge.map((p) => flatten(p, flat))));
    const triangles = FACES.flatMap((face) => {
      const f = face.map((p) => flatten(p, flat));
      return f.slice(2).flatMap((p, i) => [f[0], f[i + 1], p]);
    });
    faces.geometry.dispose();
    faces.geometry = new THREE.BufferGeometry().setFromPoints(triangles.map(vec));

    const pose = cameraPose(camera);
    const planeCenter = pose.onPlane([IMAGE.width / 2, IMAGE.height / 2]);
    plane.position.copy(planeCenter);
    plane.quaternion.copy(pose.quaternion);
    body.position.copy(pose.center);
    body.quaternion.copy(pose.quaternion);
    const outline = imageCorners.map((c) => arr(pose.onPlane(c)));
    frame.setSegments(loop(outline));
    frustum.setSegments(outline.map((c) => [arr(pose.center), c]));

    const far = [];
    raySelected.setSegments([]);
    corners.forEach((mesh, i) => {
      const on = i < world.length;
      mesh.visible = on;
      pixels[i].visible = on;
      if (!on) {
        return;
      }
      const isSelected = i === selected;
      mesh.position.copy(vec(world[i]));
      mesh.scale.setScalar(isSelected ? 0.105 : 0.07);
      const target = pose.onPlane(uv[i]);
      pixels[i].position.copy(mesh.position).lerp(target, travel);
      pixels[i].scale.setScalar(isSelected ? 0.05 : 0.032);
      if (show.rays) {
        const start = arr(mesh.position);
        const tip = arr(pixels[i].position);
        const segments = travel < 1 ? [[start, tip]] : [[start, tip], [tip, arr(pose.center)]];
        if (isSelected) {
          raySelected.setSegments(segments);
        } else {
          far.push(...segments);
        }
      }
      const lift = new THREE.Vector3(0, isSelected ? 0.24 : 0.18, 0);
      setLabel(`p${i}`, `${i + 1}`, mesh.position.clone().add(lift), isSelected ? 'point selected' : 'point');
    });
    raysFar.setSegments(far);

    ['X', 'Y', 'Z'].forEach((name, k) => {
      setLabel(name, name, new THREE.Vector3().setComponent(k, 2.88), `axis axis-${name.toLowerCase()}`);
    });
    if (!pov) {
      setLabel('center', text.center, pose.center.clone().add(new THREE.Vector3(0, 0.42, 0)), 'caption camera');
      setLabel('plane', text.plane, pose.onPlane([IMAGE.width / 2, -70]), 'caption camera');
    }

    const estimate = show.estimate && !pov ? model.estimate : null;
    const reachable = estimate && vec(estimate.C).distanceTo(pose.center) < 25;
    estimateLines.setSegments([]);
    errorLine.setSegments([]);
    if (reachable) {
      const found = cameraPose(estimate);
      // Drawn at a fixed depth so a wrong focal length shows up as a wider or narrower cone.
      const depth = 800 * PIXEL * 0.62;
      const [f, cx, cy] = [estimate.K[0][0], estimate.K[0][2], estimate.K[1][2]];
      const right = vec(estimate.R[0]);
      const down = vec(estimate.R[1]);
      const cone = imageCorners.map(([u, v]) => arr(found.center.clone()
        .addScaledVector(found.forward, depth)
        .addScaledVector(right, ((u - cx) / f) * depth)
        .addScaledVector(down, ((v - cy) / estimate.K[1][1]) * depth)));
      estimateLines.setSegments([...loop(cone), ...cone.map((c) => [arr(found.center), c])]);
      errorLine.setSegments([[arr(pose.center), arr(found.center)]]);
      setLabel('estimate', text.estimate, found.center.clone().add(new THREE.Vector3(0, -0.38, 0)), 'caption estimate');
    }

    const inside = [body, frustum, raySelected, raysFar];
    inside.forEach((object) => { object.visible = object.visible && !pov; });
    body.visible = !pov;
    axisLines.forEach((line) => { line.visible = !pov; });

    photoCamera.position.copy(pose.center);
    photoCamera.quaternion.copy(pose.quaternion);
    photoCamera.fov = THREE.MathUtils.radToDeg(2 * Math.atan(IMAGE.height * 0.55 / camera.K[0][0]));
    photoCamera.updateProjectionMatrix();
  }

  const active = () => (pov ? photoCamera : viewCamera);

  function placeLabels() {
    const { clientWidth: width, clientHeight: height } = canvas;
    labels.forEach(({ element, position, on }) => {
      const p = position.clone().project(active());
      const visible = on && p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
      element.hidden = !visible;
      if (visible) {
        element.style.transform = `translate(-50%, -50%) translate(${((p.x + 1) / 2) * width}px, ${((1 - p.y) / 2) * height}px)`;
      }
    });
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas.parentElement;
    if (!width || !height) {
      return;
    }
    renderer.setSize(width, height, false);
    // Keep the whole scene in frame on narrow screens.
    viewCamera.fov = THREE.MathUtils.clamp(VIEW_FOV * Math.max(1, 2.1 / (width / height)), VIEW_FOV, 62);
    [viewCamera, photoCamera].forEach((camera) => {
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    });
    lineMaterials.forEach((material) => material.resolution.set(width, height));
  }
  new ResizeObserver(resize).observe(canvas.parentElement);
  resize();

  const raycaster = new THREE.Raycaster();
  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    const pointer = new THREE.Vector2(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      1 - ((event.clientY - rect.top) / rect.height) * 2,
    );
    raycaster.setFromCamera(pointer, active());
    // Nearest dot within 22 px of the pointer, so small dots stay easy to hit.
    let best = null;
    [...corners, ...pixels].filter((mesh) => mesh.visible).forEach((mesh) => {
      const p = mesh.position.clone().project(active());
      const distance = Math.hypot((p.x - pointer.x) * rect.width / 2, (p.y - pointer.y) * rect.height / 2);
      if (p.z < 1 && distance < 22 && (!best || distance < best.distance)) {
        best = { distance, point: mesh.userData.point };
      }
    });
    return best;
  }
  let down = null;
  canvas.addEventListener('pointerdown', (event) => { down = [event.clientX, event.clientY]; });
  canvas.addEventListener('pointermove', (event) => {
    if (!event.buttons) {
      canvas.style.cursor = pick(event) ? 'pointer' : 'grab';
    }
  });
  canvas.addEventListener('pointerup', (event) => {
    const hit = down && Math.hypot(event.clientX - down[0], event.clientY - down[1]) < 6 && pick(event);
    down = null;
    if (hit) {
      onSelect(hit.point);
    }
  });

  return {
    update,
    render() {
      if (!pov) {
        controls.update();
      }
      renderer.render(scene, active());
      placeLabels();
    },
    setTravel(value) {
      travel = value;
      if (model) {
        update(model);
      }
    },
    setPov(value) {
      pov = value;
      controls.enabled = !value;
      update(model);
    },
  };
}
