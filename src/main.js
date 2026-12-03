import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import './style.css';

const scene = new THREE.Scene();
scene.background = new THREE.Color('#17151f');
scene.fog = new THREE.FogExp2('#17151f', 0.016);

const camera = new THREE.PerspectiveCamera(48, innerWidth / innerHeight, 0.1, 150);
camera.position.set(0, 5.4, 17);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.045;
controls.target.set(0, 2.5, -2);
controls.minDistance = 8;
controls.maxDistance = 27;
controls.maxPolarAngle = Math.PI * 0.49;
controls.minPolarAngle = Math.PI * 0.18;

scene.add(new THREE.HemisphereLight('#c9c4ed', '#211b29', 1.5));
const moonLight = new THREE.PointLight('#ffb7c9', 110, 48, 2);
moonLight.position.set(-5, 8, -9);
scene.add(moonLight);

const keyLight = new THREE.DirectionalLight('#f7c4d2', 1.3);
keyLight.position.set(5, 10, 7);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

// Ground, lake and distant landscape
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 120),
  new THREE.MeshStandardMaterial({ color: '#292530', roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.8;
ground.receiveShadow = true;
scene.add(ground);

const water = new THREE.Mesh(
  new THREE.PlaneGeometry(100, 50),
  new THREE.MeshStandardMaterial({
    color: '#44313e', roughness: 0.22, metalness: 0.42,
    emissive: '#28101f', emissiveIntensity: 0.35
  })
);
water.rotation.x = -Math.PI / 2;
water.position.set(0, -1.72, -7);
scene.add(water);

// Moon and halo
const moon = new THREE.Mesh(
  new THREE.SphereGeometry(2.05, 64, 64),
  new THREE.MeshStandardMaterial({
    color: '#f4a8b9', roughness: 0.92,
    emissive: '#a94e6b', emissiveIntensity: 0.48
  })
);
moon.position.set(-5.1, 7.1, -13);
scene.add(moon);

const halo = new THREE.Mesh(
  new THREE.SphereGeometry(2.55, 40, 40),
  new THREE.MeshBasicMaterial({ color: '#e986a5', transparent: true, opacity: 0.11 })
);
halo.position.copy(moon.position);
scene.add(halo);

// Soft crater markings on the moon's visible face
const craterMat = new THREE.MeshStandardMaterial({
  color: '#cf8297', roughness: 1, transparent: true, opacity: 0.32
});
for (let i = 0; i < 24; i++) {
  const r = 0.08 + Math.random() * 0.23;
  const crater = new THREE.Mesh(new THREE.CircleGeometry(r, 16), craterMat);
  const theta = Math.random() * Math.PI * 2;
  const phi = 0.35 + Math.random() * 2.35;
  const normal = new THREE.Vector3(
    Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)
  );
  crater.position.copy(moon.position).addScaledVector(normal, 2.055);
  crater.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal);
  scene.add(crater);
}

// Layered polygonal mountain silhouettes
function makeMountain(x, z, width, height, color, seed = 0) {
  const geometry = new THREE.ConeGeometry(width, height, 5, 1);
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 })
  );
  mesh.position.set(x, -1.8 + height / 2, z);
  mesh.rotation.y = seed;
  scene.add(mesh);
}
for (let i = 0; i < 17; i++) {
  makeMountain(-25 + i * 3.3, -18 - Math.random() * 5,
    2.8 + Math.random() * 2, 4 + Math.random() * 5,
    i % 2 ? '#383442' : '#49424f', i * 0.7);
}

// Rocky foreground ledge
const cliff = new THREE.Mesh(
  new THREE.CylinderGeometry(4.5, 5.2, 2.1, 7, 1),
  new THREE.MeshStandardMaterial({ color: '#17151c', roughness: 1, flatShading: true })
);
cliff.position.set(4.5, -0.9, 0.2);
cliff.scale.set(1.15, 1, 0.82);
cliff.rotation.y = 0.2;
cliff.castShadow = true;
cliff.receiveShadow = true;
scene.add(cliff);

// Curving tree trunk and branches
function addBranch(points, radius, material) {
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p)));
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 8, false), material);
  mesh.castShadow = true;
  scene.add(mesh);
  return curve;
}
const bark = new THREE.MeshStandardMaterial({ color: '#171219', roughness: 1 });
const rootX = 4.4, rootZ = 0.1;

addBranch([[rootX,-0.1,rootZ],[4.0,1.1,0.1],[3.3,2.2,0],[3.8,3.5,-0.1],[5.0,4.2,-0.2],[5.5,5.7,-0.3]], 0.29, bark);
addBranch([[3.5,2.2,0],[2.1,2.7,-0.1],[0.7,2.8,-0.2],[-0.5,3.8,-0.2],[-1.5,4.4,-0.3]], 0.16, bark);
addBranch([[3.7,3.3,0],[2.4,4.2,0],[1.6,5.1,-0.2],[0.3,5.4,-0.3]], 0.12, bark);
addBranch([[4.0,3.7,0],[5.1,3.2,-0.1],[6.4,3.7,-0.2],[7.6,4.5,-0.2],[8.4,4.7,-0.3]], 0.15, bark);
addBranch([[5.0,4.2,-0.2],[6.0,5.2,-0.3],[7.1,5.8,-0.3],[8.1,6.1,-0.3]], 0.11, bark);
addBranch([[3.1,2.5,0],[2.2,1.9,0],[1.0,2.0,-0.2],[-0.2,2.5,-0.2]], 0.095, bark);

for (let i = 0; i < 30; i++) {
  const x = -1.5 + Math.random() * 9;
  const y = 2.4 + Math.random() * 3.2;
  addBranch([[x,y,-0.25],[x+(Math.random()-.5)*.8,y+.45,-.3],
    [x+(Math.random()-.5)*1.3,y+.8,-.3]], 0.028, bark);
}

// Real five-petal flowers: each petal is a softly rounded teardrop shape.
const petalShape = new THREE.Shape();
petalShape.moveTo(0, 0);
petalShape.bezierCurveTo(-0.19, 0.12, -0.20, 0.43, 0, 0.52);
petalShape.bezierCurveTo(0.20, 0.43, 0.19, 0.12, 0, 0);
const petalGeometry = new THREE.ShapeGeometry(petalShape, 10);
const petalMaterials = ['#f58eae', '#f8b1c4', '#e77e9f', '#ffd0da', '#ed9ab2'].map(
  color => new THREE.MeshStandardMaterial({
    color, side: THREE.DoubleSide, roughness: 0.72,
    emissive: color, emissiveIntensity: 0.09
  })
);
const petalMeshes = petalMaterials.map(mat => new THREE.InstancedMesh(petalGeometry, mat, 1500));
petalMeshes.forEach(mesh => scene.add(mesh));
const petalCounts = petalMeshes.map(() => 0);

const centerGeometry = new THREE.SphereGeometry(0.055, 8, 8);
const centerMaterial = new THREE.MeshStandardMaterial({
  color: '#f8d47c', emissive: '#a86a32', emissiveIntensity: 0.22
});
const centers = new THREE.InstancedMesh(centerGeometry, centerMaterial, 300);
scene.add(centers);
let centerCount = 0;
const dummy = new THREE.Object3D();

function addFlower(x, y, z, size = 1) {
  const flowerRotation = Math.random() * Math.PI * 2;
  for (let p = 0; p < 5; p++) {
    const type = Math.floor(Math.random() * petalMeshes.length);
    if (petalCounts[type] >= 1500) continue;
    dummy.position.set(x, y, z + p * 0.001);
    dummy.rotation.set(
      (Math.random() - 0.5) * 0.18,
      (Math.random() - 0.5) * 0.18,
      flowerRotation + p * Math.PI * 2 / 5
    );
    dummy.scale.set(size * (0.72 + Math.random() * 0.18), size * (0.72 + Math.random() * 0.18), 1);
    dummy.updateMatrix();
    petalMeshes[type].setMatrixAt(petalCounts[type]++, dummy.matrix);
  }
  if (centerCount < 300) {
    dummy.position.set(x, y, z + 0.035);
    dummy.scale.setScalar(size * 0.45);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    centers.setMatrixAt(centerCount++, dummy.matrix);
  }
}

// Flower clusters follow a broad, irregular canopy
const clusters = [
  [-1.3,4.5,-0.1,1.45,0.82], [0.7,5.0,-0.2,1.35,0.78],
  [2.3,4.5,-0.1,1.30,0.78], [4.0,5.5,-0.2,1.42,0.88],
  [5.8,5.1,-0.2,1.45,0.82], [7.4,5.9,-0.2,1.35,0.78],
  [8.1,4.5,-0.2,1.20,0.72], [1.3,3.3,-0.1,1.12,0.68]
];
for (const [cx,cy,cz,rx,ry] of clusters) {
  for (let i = 0; i < 52; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random());
    addFlower(
      cx + Math.cos(angle) * rx * rad,
      cy + Math.sin(angle) * ry * rad,
      cz + (Math.random() - 0.5) * 1.0,
      0.55 + Math.random() * 0.42
    );
  }
}
petalMeshes.forEach((mesh, i) => {
  mesh.count = petalCounts[i];
  mesh.instanceMatrix.needsUpdate = true;
});
centers.count = centerCount;
centers.instanceMatrix.needsUpdate = true;

// Floating petals in the breeze
const petals = [];
const loosePetalGeo = new THREE.SphereGeometry(0.075, 7, 6);
const loosePetalMat = new THREE.MeshStandardMaterial({ color: '#ffadc4', roughness: 0.65 });
for (let i = 0; i < 80; i++) {
  const petal = new THREE.Mesh(loosePetalGeo, loosePetalMat);
  petal.scale.set(1.5, 0.42, 0.22);
  petal.position.set(-9 + Math.random()*19, -0.2 + Math.random()*10, -4 + Math.random()*8);
  scene.add(petal);
  petals.push({ mesh: petal, fall: 0.008 + Math.random()*0.018,
    sway: 0.008 + Math.random()*0.018, phase: Math.random()*Math.PI*2 });
}

// Bright fireworks in the distant sky. Each burst is a GPU point cloud.
const fireworks = [];
const fireworkColors = ['#ff4f9a', '#ffd166', '#8be9ff', '#c69bff', '#ffffff', '#ff8c42'];
let nextFirework = 0.8;

function launchFirework() {
  const x = -7 + Math.random() * 14;
  const y = 5.5 + Math.random() * 5.5;
  const z = -10 - Math.random() * 5;
  const color = new THREE.Color(fireworkColors[Math.floor(Math.random() * fireworkColors.length)]);
  const count = 115 + Math.floor(Math.random() * 65);
  const positions = new Float32Array(count * 3);
  const velocities = [];
  for (let i = 0; i < count; i++) {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const direction = new THREE.Vector3(s * Math.cos(a), u, s * Math.sin(a));
    const speed = 1.1 + Math.random() * 2.5;
    velocities.push(direction.multiplyScalar(speed));
    positions[i*3] = x;
    positions[i*3+1] = y;
    positions[i*3+2] = z;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({
    color, size: 0.105, sizeAttenuation: true,
    transparent: true, opacity: 1, blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);
  fireworks.push({ points, velocities, age: 0, life: 2.1 + Math.random() * 0.8, positions, color });
}

function updateFireworks(delta) {
  nextFirework -= delta;
  if (nextFirework <= 0) {
    launchFirework();
    if (Math.random() > 0.62) setTimeout(launchFirework, 380);
    nextFirework = 0.9 + Math.random() * 1.3;
  }

  for (let i = fireworks.length - 1; i >= 0; i--) {
    const burst = fireworks[i];
    burst.age += delta;
    const drag = Math.pow(0.985, delta * 60);
    for (let j = 0; j < burst.velocities.length; j++) {
      const v = burst.velocities[j];
      v.multiplyScalar(drag);
      v.y -= 1.25 * delta;
      burst.positions[j*3] += v.x * delta;
      burst.positions[j*3+1] += v.y * delta;
      burst.positions[j*3+2] += v.z * delta;
    }
    burst.points.geometry.attributes.position.needsUpdate = true;
    burst.points.material.opacity = Math.max(0, 1 - burst.age / burst.life);
    burst.points.material.size = 0.11 * (1 - 0.25 * burst.age / burst.life);
    if (burst.age >= burst.life) {
      scene.remove(burst.points);
      burst.points.geometry.dispose();
      burst.points.material.dispose();
      fireworks.splice(i, 1);
    }
  }
}

// Shimmering streaks across the lake
const reflections = [];
for (let i = 0; i < 42; i++) {
  const strip = new THREE.Mesh(
    new THREE.BoxGeometry(0.3 + Math.random()*2.4, 0.012, 0.035),
    new THREE.MeshBasicMaterial({
      color: i % 3 === 0 ? '#f5a4bb' : '#b96f8c',
      transparent: true, opacity: 0.13 + Math.random()*0.2
    })
  );
  strip.position.set(-5.5 + (Math.random()-.5)*3, -1.69, -3 - Math.random()*10);
  scene.add(strip);
  reflections.push(strip);
}

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.04);
  const t = clock.elapsedTime;

  petals.forEach(p => {
    p.mesh.position.y -= p.fall;
    p.mesh.position.x += Math.sin(t*1.1 + p.phase) * p.sway;
    p.mesh.rotation.z += 0.008;
    if (p.mesh.position.y < -1.5) {
      p.mesh.position.y = 8 + Math.random()*3;
      p.mesh.position.x = -9 + Math.random()*19;
    }
  });

  reflections.forEach(r => {
    r.position.x += 0.003;
    if (r.position.x > 3) r.position.x = -7;
  });

  halo.scale.setScalar(1 + Math.sin(t*0.7)*0.018);
  updateFireworks(delta);
  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});

const loading = document.getElementById('loading');
setTimeout(() => loading?.classList.add('hidden'), 700);
