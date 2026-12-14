import * as THREE from "three";
import { DURATION, MAX_PIXEL_RATIO, SHADOW_MAP_SIZE } from "./core/config.js";
import { seededRandom } from "./core/seeded-random.js";
const canvas = document.querySelector("#viewport");
const playButton = document.querySelector("#play-toggle");
const timeline = document.querySelector("#timeline");
const timeReadout = document.querySelector("#time-readout");
const stateReadout = document.querySelector("#state-readout");
const errorPanel = document.querySelector("#error-panel");

function showError(message) {
  errorPanel.style.display = "flex";
  errorPanel.textContent = message;
  stateReadout.textContent = "Errore di inizializzazione";
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "low-power" });
} catch (error) {
  showError("Il browser non è riuscito ad avviare WebGL. Prova ad aggiornare il browser o ad abilitare l'accelerazione hardware.");
  throw error;
}

renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91a99d);
scene.fog = new THREE.Fog(0x91a99d, 25, 68);

const camera = new THREE.PerspectiveCamera(43, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(13, 7, 13);

const hemi = new THREE.HemisphereLight(0xdce9e0, 0x4c5540, 1.35);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xffd5a0, 2.2);
keyLight.position.set(-12, 19, 9);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(SHADOW_MAP_SIZE, SHADOW_MAP_SIZE);
keyLight.shadow.camera.left = -28;
keyLight.shadow.camera.right = 28;
keyLight.shadow.camera.top = 28;
keyLight.shadow.camera.bottom = -28;
keyLight.shadow.bias = -0.00025;
scene.add(keyLight);
scene.add(keyLight.target);

const fillLight = new THREE.DirectionalLight(0x8db8d3, 0.48);
fillLight.position.set(12, 8, -14);
scene.add(fillLight);

const materials = {
  ground: new THREE.MeshStandardMaterial({ color: 0x567451, roughness: 1 }),
  path: new THREE.MeshStandardMaterial({ color: 0xb9a17c, roughness: 1 }),
  stone: new THREE.MeshStandardMaterial({ color: 0x777e78, roughness: 0.95 }),
  trunk: new THREE.MeshStandardMaterial({ color: 0x735039, roughness: 1 }),
  leafA: new THREE.MeshStandardMaterial({ color: 0x426b4c, roughness: 1 }),
  leafB: new THREE.MeshStandardMaterial({ color: 0x5d8052, roughness: 1 }),
  jacket: new THREE.MeshStandardMaterial({ color: 0x9c5e43, roughness: 0.86 }),
  trousers: new THREE.MeshStandardMaterial({ color: 0x344c58, roughness: 0.9 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xd4a27d, roughness: 0.92 }),
  accent: new THREE.MeshStandardMaterial({ color: 0xd5c18b, roughness: 0.75 })
};

function addGround() {
  const geometry = new THREE.PlaneGeometry(90, 90, 1, 1);
  const ground = new THREE.Mesh(geometry, materials.ground);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.12;
  ground.receiveShadow = true;
  scene.add(ground);

  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.2, 0.02, 16),
    new THREE.Vector3(-2.2, 0.02, 10),
    new THREE.Vector3(0.5, 0.02, 5),
    new THREE.Vector3(1.2, 0.02, 0),
    new THREE.Vector3(0.2, 0.02, -5)
  ]);
  const path = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 1.05, 8, false), materials.path);
  path.receiveShadow = true;
  scene.add(path);
}
addGround();

function seededRandom(seed) {
  return seededRandom(seed);
}

function addTreeInstances() {
  const random = seededRandom(20261214);
  const count = 42;
  const trunkGeometry = new THREE.CylinderGeometry(0.16, 0.22, 2.2, 6);
  const leafGeometry = new THREE.ConeGeometry(1, 2.2, 6);
  const trunks = new THREE.InstancedMesh(trunkGeometry, materials.trunk, count);
  const leavesLow = new THREE.InstancedMesh(leafGeometry, materials.leafA, count);
  const leavesHigh = new THREE.InstancedMesh(leafGeometry, materials.leafB, count);
  const dummy = new THREE.Object3D();
  let placed = 0;

  for (let i = 0; i < count; i += 1) {
    const angle = random() * Math.PI * 2;
    const radius = 13 + random() * 15;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (Math.abs(x) < 5 && z > -8 && z < 10) continue;
    const scale = 0.78 + random() * 0.5;

    dummy.position.set(x, 1.1 * scale, z);
    dummy.scale.set(scale, scale, scale);
    dummy.rotation.y = random() * Math.PI;
    dummy.updateMatrix();
    trunks.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(x, 2.45 * scale, z);
    dummy.scale.set(1.05 * scale, 1.05 * scale, 1.05 * scale);
    dummy.updateMatrix();
    leavesLow.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(x, 3.55 * scale, z);
    dummy.scale.set(0.76 * scale, 0.82 * scale, 0.76 * scale);
    dummy.updateMatrix();
    leavesHigh.setMatrixAt(placed, dummy.matrix);
    placed += 1;
  }

  trunks.count = placed;
  leavesLow.count = placed;
  leavesHigh.count = placed;
  trunks.castShadow = true;
  leavesLow.castShadow = true;
  leavesHigh.castShadow = true;
  scene.add(trunks, leavesLow, leavesHigh);
}

addTreeInstances();

function addRocks() {
  const random = seededRandom(77);
  const geometry = new THREE.IcosahedronGeometry(1, 0);
  for (let i = 0; i < 13; i += 1) {
    const rock = new THREE.Mesh(geometry, materials.stone);
    const angle = random() * Math.PI * 2;
    const radius = 5 + random() * 11;
    rock.position.set(Math.cos(angle) * radius, 0.35, Math.sin(angle) * radius);
    rock.scale.set(0.45 + random() * 0.6, 0.35 + random() * 0.45, 0.45 + random() * 0.6);
    rock.rotation.set(random(), random() * Math.PI, random());
    rock.castShadow = true;
    rock.receiveShadow = true;
    scene.add(rock);
  }
}
addRocks();

function addPlatform() {
  const platform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.5, 0.45, 8),
    materials.stone
  );
  platform.position.set(0, 0.12, 0);
  platform.castShadow = true;
  platform.receiveShadow = true;
  scene.add(platform);
}
addPlatform();

function makeCharacter() {
  const root = new THREE.Group();
  root.position.set(0, 0.36, 0);
  scene.add(root);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.15, 0.52), materials.jacket);
  torso.position.y = 1.48;
  torso.castShadow = true;
  root.add(torso);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.43, 1), materials.skin);
  head.position.y = 2.35;
  head.castShadow = true;
  root.add(head);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.44, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.48),
    new THREE.MeshStandardMaterial({ color: 0x3c3028, roughness: 1 })
  );
  hair.position.y = 2.51;
  root.add(hair);

  const armPivots = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.57, 1.9, 0);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.92, 0.3), materials.jacket);
    arm.position.y = -0.43;
    arm.castShadow = true;
    pivot.add(arm);
    root.add(pivot);
    armPivots.push(pivot);
  }

  const legPivots = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.23, 0.95, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.9, 0.38), materials.trousers);
    leg.position.y = -0.43;
    leg.castShadow = true;
    pivot.add(leg);
    root.add(pivot);
    legPivots.push(pivot);
  }

  const detail = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.23, 0.04), materials.accent);
  detail.position.set(0, 1.63, 0.285);
  root.add(detail);

  return { root, armPivots, legPivots };
}

const character = makeCharacter();

function easeInOut(value) {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = (seconds % 60).toFixed(1).padStart(4, "0");
  return String(minutes).padStart(2, "0") + ":" + remaining;
}

// Renderizza sempre lo stesso stato per lo stesso tempo richiesto.
function renderAt(seconds) {
  const t = THREE.MathUtils.euclideanModulo(Number(seconds) || 0, DURATION);
  const phase = t / DURATION;
  const angle = phase * Math.PI * 2;
  const cameraRadius = 13.5 - easeInOut(phase) * 1.7;

  character.root.position.y = 0.36 + Math.abs(Math.sin(t * 3.1)) * 0.08;
  character.root.rotation.y = Math.sin(t * 0.65) * 0.12;
  character.armPivots[0].rotation.x = Math.sin(t * 3.1) * 0.38;
  character.armPivots[1].rotation.x = -Math.sin(t * 3.1) * 0.38;
  character.legPivots[0].rotation.x = -Math.sin(t * 3.1) * 0.26;
  character.legPivots[1].rotation.x = Math.sin(t * 3.1) * 0.26;

  camera.position.set(
    Math.sin(angle) * cameraRadius,
    6.2 + Math.sin(phase * Math.PI * 2) * 0.8,
    Math.cos(angle) * cameraRadius
  );
  camera.lookAt(0, 1.25, 0);
  camera.updateMatrixWorld(true);
  renderer.render(scene, camera);

  timeline.value = String(t);
  timeReadout.textContent = formatTime(t) + " / 00:12.0";
  return t;
}

window.DURATION = DURATION;
window.renderAt = renderAt;

let playing = true;
let currentTime = 0;
let lastFrame = performance.now();

playButton.addEventListener("click", () => {
  playing = !playing;
  playButton.textContent = playing ? "Pausa" : "Riprendi";
  stateReadout.textContent = playing ? "Anteprima in riproduzione" : "In pausa";
  lastFrame = performance.now();
});

timeline.addEventListener("input", () => {
  playing = false;
  playButton.textContent = "Riprendi";
  stateReadout.textContent = "Anteprima in pausa";
  currentTime = Number(timeline.value);
  renderAt(currentTime);
});

function animate(now) {
  requestAnimationFrame(animate);
  if (playing) {
    const delta = Math.min((now - lastFrame) / 1000, 0.05);
    currentTime = (currentTime + delta) % DURATION;
    renderAt(currentTime);
  }
  lastFrame = now;
}
requestAnimationFrame(animate);

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderAt(currentTime);
});

renderAt(0);
