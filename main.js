import './style.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import Lenis from 'lenis';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   0. LOADER — pantalla de carga inicial mientras cargan los .glb
   ========================================================= */
const RESOURCES_TOTAL = 2; // tardígrado del Hero + globo del Mapa
const LOADER_MIN_VISIBLE_MS = 500;
const LOADER_SAFETY_TIMEOUT_MS = 6000;

let resourcesLoaded = 0;
let loaderShownAt = 0;
let loaderHidden = false;

function initLoader() {
  loaderShownAt = performance.now();
  setTimeout(hideLoader, LOADER_SAFETY_TIMEOUT_MS); // nunca deja al usuario atrapado en la pantalla de carga
}

function updateLoaderProgress() {
  const pct = Math.round((resourcesLoaded / RESOURCES_TOTAL) * 100);
  const bar = document.getElementById('loader-bar-fill');
  const status = document.getElementById('loader-status');
  if (bar) bar.style.width = `${pct}%`;
  if (status) {
    status.textContent = pct >= 100 ? 'Listo.' : `Cargando organismos 3D… ${pct}%`;
  }
}

function markResourceLoaded() {
  resourcesLoaded = Math.min(resourcesLoaded + 1, RESOURCES_TOTAL);
  updateLoaderProgress();
  if (resourcesLoaded >= RESOURCES_TOTAL) hideLoader();
}

function hideLoader() {
  if (loaderHidden) return;
  loaderHidden = true;
  const loader = document.getElementById('loader');
  if (!loader) return;

  const elapsed = performance.now() - loaderShownAt;
  const wait = Math.max(LOADER_MIN_VISIBLE_MS - elapsed, 0);

  setTimeout(() => {
    loader.classList.add('is-hidden');
    loader.setAttribute('aria-hidden', 'true');
    setTimeout(() => loader.remove(), 500);
  }, wait);
}

/* =========================================================
   1. HERO 3D SCENE — tardígrado con órbita interactiva + bloom
   ========================================================= */
function initHeroScene() {
  const canvas = document.getElementById('tardigrade-canvas');
  const heroSection = document.getElementById('top');

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.4, 6.5);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  // --- lighting: cool base fill + neon green key light ---
  scene.add(new THREE.AmbientLight(0x223322, 1.1));

  const keyLight = new THREE.PointLight(0x3bff8c, 18, 20, 2);
  keyLight.position.set(2.5, 2, 3);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(0x0f5132, 10, 20, 2);
  rimLight.position.set(-3, -1.5, -2);
  scene.add(rimLight);

  // --- subject group (holds either the loaded .glb or the fallback mesh) ---
  // "orbitRig" is what actually reacts to the cursor; "subject" keeps the
  // gentle idle bob so the two motions never fight each other.
  const orbitRig = new THREE.Group();
  const subject = new THREE.Group();
  orbitRig.add(subject);
  scene.add(orbitRig);

  const loader = new GLTFLoader();
  loader.load(
    '/models/tardigrade.glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const scale = 3.2 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(scale);

      const center = new THREE.Vector3();
      box.getCenter(center);
      model.position.sub(center.multiplyScalar(scale));

      model.traverse((child) => {
        if (child.isMesh && child.material) {
          child.material.envMapIntensity = 1.2;
        }
      });

      subject.add(model);
      markResourceLoaded();
    },
    undefined,
    () => {
      // Fallback: no .glb present yet at /public/models/tardigrade.glb —
      // render an abstract procedural stand-in so the hero never breaks.
      subject.add(buildFallbackCreature());
      markResourceLoaded();
    }
  );

  // --- floating particulate field for depth ---
  const particles = buildParticleField();
  scene.add(particles);

  // --- postprocessing: bloom for the neon glow ---
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.9,   // strength
    0.6,   // radius
    0.15   // threshold
  );
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());

  // --- cursor-driven orbit target (damped, so the motion stays fluid) ---
  const pointerTarget = { x: 0, y: 0 };
  const pointerCurrent = { x: 0, y: 0 };

  function updatePointerFromEvent(clientX, clientY) {
    // normalized against the viewport so the orbit still feels natural
    // even though the pointer can move outside the hero section.
    pointerTarget.x = (clientX / window.innerWidth) * 2 - 1;
    pointerTarget.y = (clientY / window.innerHeight) * 2 - 1;
  }

  window.addEventListener('pointermove', (e) => updatePointerFromEvent(e.clientX, e.clientY));
  heroSection.addEventListener(
    'pointerleave',
    () => {
      pointerTarget.x = 0;
      pointerTarget.y = 0;
    },
    { passive: true }
  );

  // en pantallas anchas el tardígrado se desplaza a la derecha para dejar
  // el titular a la izquierda; en móvil queda centrado detrás del texto.
  function placeSubject() {
    const wide = window.innerWidth >= 1024;
    orbitRig.position.x = wide ? 1.55 : 0;
    orbitRig.position.y = wide ? 0.1 : -0.6;
    orbitRig.scale.setScalar(wide ? 1 : 0.8);
  }
  placeSubject();

  const clock = new THREE.Clock();
  const ORBIT_DAMPING = 0.06; // lower = smoother/slower catch-up

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      // damped lerp toward the pointer target = smooth orbital follow
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * ORBIT_DAMPING;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * ORBIT_DAMPING;

      orbitRig.rotation.y = pointerCurrent.x * 0.9;
      orbitRig.rotation.x = pointerCurrent.y * -0.35;

      // idle life independent from the orbit so it never looks frozen
      subject.rotation.y = t * 0.15;
      subject.position.y = Math.sin(t * 0.6) * 0.15;
      particles.rotation.y = t * 0.02;

      // small camera drift adds depth without competing with the orbit
      camera.position.x += (pointerCurrent.x * 0.25 - camera.position.x) * 0.03;
      camera.position.y += (0.4 - pointerCurrent.y * 0.2 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);
    }

    composer.render();
  }
  animate();

  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    composer.setSize(w, h);
    bloomPass.setSize(w, h);
    placeSubject();
  });
}

/* Navbar: fondo y línea fina solo cuando la página ya bajó */
function initHeaderState() {
  const header = document.getElementById('site-header');
  if (!header) return;
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  update();
  window.addEventListener('scroll', update, { passive: true });
}

function buildFallbackCreature() {
  const group = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color: 0x0d2618,
    emissive: 0x3bff8c,
    emissiveIntensity: 0.35,
    roughness: 0.45,
    metalness: 0.1,
  });

  // segmented barrel body, evoking a tardigrade's plump translucent trunk
  const segments = 5;
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    const radius = 0.62 - Math.abs(t - 0.5) * 0.35;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), material);
    seg.position.x = (t - 0.5) * 2.6;
    seg.scale.set(1.15, 1, 1);
    group.add(seg);

    if (i > 0 && i < segments - 1) {
      const legOffset = radius * 0.95;
      [1, -1].forEach((side) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.55, 12), material);
        leg.position.set(seg.position.x, -radius * 0.6, side * legOffset);
        leg.rotation.z = side * 0.35;
        group.add(leg);
      });
    }
  }

  group.rotation.z = Math.PI * 0.02;
  return group;
}

function buildParticleField() {
  const count = 300;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0x3bff8c,
    size: 0.02,
    transparent: true,
    opacity: 0.5,
    sizeAttenuation: true,
  });

  return new THREE.Points(geometry, material);
}

/* =========================================================
   2. MAPA DE DATOS — globo 3D interactivo con pines clicables
   ========================================================= */

// Contenido de ejemplo por ubicación — reemplaza foto/descr. con datos reales.
const PIN_DATA = [
  { id: 'bogota', lat: 4.71, lon: -74.07, location: 'Bogotá, Colombia',
    title: 'Bancos de criptobiosis', researcher: 'Laboratorio de Extremófilos, UNAL',
    description: 'Catalogación de tardígrados andinos y su tolerancia a ciclos extremos de deshidratación en páramo.',
    photo: 'https://picsum.photos/seed/retardinasq-bogota/480/320' },
  { id: 'cdmx', lat: 19.43, lon: -99.13, location: 'Ciudad de México, México',
    title: 'Secuenciación de proteínas Dsup', researcher: 'Instituto de Biotecnología, UNAM',
    description: 'Aislamiento de proteínas protectoras de ADN para el desarrollo de bioconservantes estables.',
    photo: 'https://picsum.photos/seed/retardinasq-cdmx/480/320' },
  { id: 'saopaulo', lat: -23.55, lon: -46.63, location: 'São Paulo, Brasil',
    title: 'Modelos de tolerancia térmica', researcher: 'Centro de Ciencias Ambientales, USP',
    description: 'Simulación de resistencia a calor extremo aplicada al diseño de cultivos más resilientes.',
    photo: 'https://picsum.photos/seed/retardinasq-saopaulo/480/320' },
  { id: 'londres', lat: 51.51, lon: -0.13, location: 'Londres, Reino Unido',
    title: 'Radiación y reparación de ADN', researcher: 'Grupo de Biología Molecular, Imperial College',
    description: 'Estudio de los mecanismos de reparación genética tras exposición a radiación ionizante.',
    photo: 'https://picsum.photos/seed/retardinasq-londres/480/320' },
  { id: 'berlin', lat: 52.52, lon: 13.40, location: 'Berlín, Alemania',
    title: 'Criopreservación de tejidos', researcher: 'Instituto Max Planck de Bioquímica',
    description: 'Aplicación de mecanismos de anhidrobiosis a la conservación de tejidos biológicos sin refrigeración.',
    photo: 'https://picsum.photos/seed/retardinasq-berlin/480/320' },
  { id: 'nairobi', lat: -1.29, lon: 36.82, location: 'Nairobi, Kenia',
    title: 'Resiliencia agrícola', researcher: 'Centro de Investigación Agrícola de África Oriental',
    description: 'Transferencia de mecanismos de tolerancia a sequía hacia variedades de cultivo locales.',
    photo: 'https://picsum.photos/seed/retardinasq-nairobi/480/320' },
  { id: 'delhi', lat: 28.61, lon: 77.21, location: 'Nueva Delhi, India',
    title: 'Genómica comparada', researcher: 'Instituto Indio de Ciencia',
    description: 'Comparación genómica entre especies de tardígrados de distintos microhábitats extremos.',
    photo: 'https://picsum.photos/seed/retardinasq-delhi/480/320' },
  { id: 'tokio', lat: 35.68, lon: 139.69, location: 'Tokio, Japón',
    title: 'Vacío y estrés oxidativo', researcher: 'Universidad de Tokio, Facultad de Ciencias',
    description: 'Efectos de la exposición al vacío espacial sobre las vías de estrés oxidativo celular.',
    photo: 'https://picsum.photos/seed/retardinasq-tokio/480/320' },
  { id: 'sidney', lat: -33.87, lon: 151.21, location: 'Sídney, Australia',
    title: 'Biodiversidad de extremófilos', researcher: 'CSIRO, División de Ciencias Ambientales',
    description: 'Muestreo de tardígrados en ambientes costeros e intermareales del Pacífico sur.',
    photo: 'https://picsum.photos/seed/retardinasq-sidney/480/320' },
];

// Si tu globe.glb usa una costura de textura distinta y los pines no caen
// sobre los continentes, ajusta este offset (en grados) hasta que alineen.
const LON_OFFSET_DEG = 0;

function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180 + LON_OFFSET_DEG) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

function buildFallbackGlobe(radius) {
  // No hay globe.glb en /public/models/ todavía (o falló la carga) —
  // una esfera con wireframe/emisivo mantiene la sección funcional.
  const group = new THREE.Group();

  const core = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 32),
    new THREE.MeshStandardMaterial({
      color: 0x0a140f,
      emissive: 0x0c1f16,
      emissiveIntensity: 0.4,
      roughness: 0.9,
      metalness: 0,
    })
  );
  group.add(core);

  const wire = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.002, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0x3bff8c, wireframe: true, transparent: true, opacity: 0.18 })
  );
  group.add(wire);

  return group;
}

function initGlobeScene() {
  const canvas = document.getElementById('globe-canvas');
  const panel = document.getElementById('map-tilt');
  const tooltip = document.getElementById('globe-tooltip');
  if (!canvas || !panel) return;

  const GLOBE_RADIUS = 2;
  const PIN_RADIUS = GLOBE_RADIUS * 1.01;
  const DEFAULT_DISTANCE = 5.6;
  const ZOOM_DISTANCE = 3.2;
  const BASE_PIN_COLOR = new THREE.Color(0x3bff8c);
  const HOVER_PIN_COLOR = new THREE.Color(0xf2fff7);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(40, canvas.clientWidth / canvas.clientHeight, 0.1, 100);
  camera.position.set(0, 0, DEFAULT_DISTANCE);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  function sizeRendererToCanvas() {
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
  }

  // --- lighting ---
  scene.add(new THREE.AmbientLight(0x223322, 1.2));

  const sun = new THREE.DirectionalLight(0xbfffdc, 1.4);
  sun.position.set(4, 3, 5);
  scene.add(sun);

  const rim = new THREE.PointLight(0x3bff8c, 12, 18, 2);
  rim.position.set(-3, -1, 3);
  scene.add(rim);

  // --- globe + pins share one rotating group ---
  const globeGroup = new THREE.Group();
  scene.add(globeGroup);

  const pinMeshes = [];   // dots + rings, flat list for raycasting
  const pinRecords = [];  // { id, dot, ring, hover } for per-frame updates

  function addPins() {
    PIN_DATA.forEach((pin) => {
      const position = latLonToVector3(pin.lat, pin.lon, PIN_RADIUS);

      const dot = new THREE.Mesh(
        new THREE.SphereGeometry(0.045, 16, 16),
        new THREE.MeshBasicMaterial({ color: BASE_PIN_COLOR.clone() })
      );
      dot.position.copy(position);
      dot.userData.pinId = pin.id;
      globeGroup.add(dot);
      pinMeshes.push(dot);

      // pulsing ring, tangent to the globe surface
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.06, 0.075, 24),
        new THREE.MeshBasicMaterial({ color: 0x3bff8c, transparent: true, opacity: 0.6, side: THREE.DoubleSide })
      );
      ring.position.copy(position);
      ring.lookAt(position.clone().multiplyScalar(2));
      ring.userData.pulsePhase = Math.random() * Math.PI * 2;
      ring.userData.pinId = pin.id;
      globeGroup.add(ring);
      pinMeshes.push(ring); // clickable too — same location, bigger hit area

      pinRecords.push({ id: pin.id, dot, ring, hover: 0 });
    });
  }

  const loader = new GLTFLoader();
  loader.load(
    '/models/globe.glb',
    (gltf) => {
      const model = gltf.scene;

      // NOTA: Box3.getBoundingSphere() mide la esfera que envuelve la caja
      // (AABB), no el radio real del modelo — para una esfera eso sobreestima
      // el radio en ~1.73x (diagonal de un cubo) y hacía que los pines, calculados
      // sobre GLOBE_RADIUS, quedaran flotando lejos de la superficie real ya
      // escalada. Usamos el mayor lado de la caja (diámetro real) en su lugar.
      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const modelRadius = Math.max(size.x, size.y, size.z) / 2;
      const scale = GLOBE_RADIUS / (modelRadius || 1);
      model.scale.setScalar(scale);

      const center = new THREE.Vector3();
      box.getCenter(center);
      model.position.sub(center.multiplyScalar(scale));

      // Aspecto mate / holográfico sobrio: sin reflejos ni brillos duros.
      model.traverse((child) => {
        if (!child.isMesh || !child.material) return;
        const materials = Array.isArray(child.material) ? child.material : [child.material];
        materials.forEach((mat) => {
          if ('metalness' in mat) mat.metalness = 0;
          if ('roughness' in mat) mat.roughness = 0.9;
          if ('envMapIntensity' in mat) mat.envMapIntensity = 0;
          if ('emissive' in mat) {
            mat.emissive = new THREE.Color(0x0c1f16);
            mat.emissiveIntensity = 0.4;
          }
          mat.needsUpdate = true;
        });
      });

      globeGroup.add(model);
      addPins();
      markResourceLoaded();
    },
    undefined,
    () => {
      globeGroup.add(buildFallbackGlobe(GLOBE_RADIUS));
      addPins();
      markResourceLoaded();
    }
  );

  // --- bloom for the neon pins/rim light ---
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.5, 0.2);
  composer.addPass(bloomPass);
  composer.addPass(new OutputPass());
  sizeRendererToCanvas();

  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();

  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  const dragVelocity = { x: 0, y: 0 };
  let interactionLocked = false; // true during the zoom-in tween and while the modal is open
  let hoveredId = null;

  // --- right-click drag to orbit the globe, with inertia after release ---
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 2 || interactionLocked) return;
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    dragVelocity.x = 0;
    dragVelocity.y = 0;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    tooltip.classList.remove('is-visible');
  });

  window.addEventListener('pointermove', (e) => {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const ROTATE_SPEED = 0.006;
    dragVelocity.x = dx * ROTATE_SPEED;
    dragVelocity.y = dy * ROTATE_SPEED;
    globeGroup.rotation.y += dragVelocity.x;
    globeGroup.rotation.x = clamp(globeGroup.rotation.x + dragVelocity.y, -1.2, 1.2);
  });

  window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    canvas.style.cursor = 'default';
  });

  // --- ambient panel glow + pin hover (tooltip, glow intensify) ---
  panel.addEventListener('pointermove', (e) => {
    const rect = panel.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    panel.style.setProperty('--glow-x', `${relX * 100}%`);
    panel.style.setProperty('--glow-y', `${relY * 100}%`);

    if (isDragging || interactionLocked) {
      hoveredId = null;
      tooltip.classList.remove('is-visible');
      return;
    }

    const canvasRect = canvas.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - canvasRect.left) / canvasRect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - canvasRect.top) / canvasRect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const [hit] = raycaster.intersectObjects(pinMeshes, false);

    if (hit) {
      hoveredId = hit.object.userData.pinId;
      canvas.style.cursor = 'pointer';
      const pin = PIN_DATA.find((p) => p.id === hoveredId);
      tooltip.textContent = pin.location;
      tooltip.style.left = `${e.clientX - rect.left}px`;
      tooltip.style.top = `${e.clientY - rect.top}px`;
      tooltip.classList.add('is-visible');
    } else {
      hoveredId = null;
      canvas.style.cursor = 'default';
      tooltip.classList.remove('is-visible');
    }
  });

  panel.addEventListener('pointerleave', () => {
    hoveredId = null;
    tooltip.classList.remove('is-visible');
  });

  // --- left click on a pin: smooth zoom-in, then open the research modal ---
  canvas.addEventListener('click', (e) => {
    if (interactionLocked || isDragging) return;
    const canvasRect = canvas.getBoundingClientRect();
    pointerNDC.x = ((e.clientX - canvasRect.left) / canvasRect.width) * 2 - 1;
    pointerNDC.y = -((e.clientY - canvasRect.top) / canvasRect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const [hit] = raycaster.intersectObjects(pinMeshes, false);
    if (!hit) return;

    const pinId = hit.object.userData.pinId;
    const worldPos = hit.object.getWorldPosition(new THREE.Vector3());
    const targetCameraPos = worldPos.clone().normalize().multiplyScalar(ZOOM_DISTANCE);

    tooltip.classList.remove('is-visible');
    interactionLocked = true;
    startCameraTween(targetCameraPos, 700, () => openPinModal(pinId));
  });

  // --- single camera tween, driven from inside the render loop ---
  let cameraAnim = null;
  function startCameraTween(targetPos, duration, onComplete) {
    cameraAnim = { startPos: camera.position.clone(), targetPos, startTime: performance.now(), duration, onComplete };
  }
  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  // exposed so the modal's close button/backdrop/Esc can zoom back out
  window.__onPinModalClose = () => {
    startCameraTween(new THREE.Vector3(0, 0, DEFAULT_DISTANCE), 600, () => {
      interactionLocked = false;
    });
  };

  const clock = new THREE.Clock();
  const AUTO_SPEED = 0.0025;
  const FRICTION = 0.92;

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    if (!prefersReducedMotion) {
      if (cameraAnim) {
        const progress = Math.min((performance.now() - cameraAnim.startTime) / cameraAnim.duration, 1);
        camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.targetPos, easeOutCubic(progress));
        camera.lookAt(0, 0, 0);
        if (progress >= 1) {
          const done = cameraAnim.onComplete;
          cameraAnim = null;
          if (done) done();
        }
      }

      if (!isDragging && !interactionLocked) {
        globeGroup.rotation.y += dragVelocity.x + AUTO_SPEED;
        globeGroup.rotation.x = clamp(globeGroup.rotation.x + dragVelocity.y, -1.2, 1.2);
        dragVelocity.x *= FRICTION;
        dragVelocity.y *= FRICTION;
      }

      pinRecords.forEach((rec) => {
        const target = rec.id === hoveredId ? 1 : 0;
        rec.hover += (target - rec.hover) * 0.15;

        rec.dot.scale.setScalar(1 + rec.hover * 0.9);
        rec.dot.material.color.lerpColors(BASE_PIN_COLOR, HOVER_PIN_COLOR, rec.hover);

        const pulse = (Math.sin(t * 1.6 + rec.ring.userData.pulsePhase) + 1) / 2; // 0..1
        rec.ring.scale.setScalar(1 + pulse * 1.6 + rec.hover * 0.4);
        rec.ring.material.opacity = (0.55 + rec.hover * 0.3) * (1 - pulse * 0.7);
      });
    }

    composer.render();
  }
  animate();

  window.addEventListener('resize', sizeRendererToCanvas);
}

/* =========================================================
   3. MODAL — detalle de investigación por ubicación
   ========================================================= */
function initPinModal() {
  const modal = document.getElementById('pin-modal');
  if (!modal) return;

  const backdrop = document.getElementById('pin-modal-backdrop');
  const closeBtn = document.getElementById('pin-modal-close');
  const photoEl = document.getElementById('pin-modal-photo');
  const locationEl = document.getElementById('pin-modal-location');
  const titleEl = document.getElementById('pin-modal-title');
  const researcherEl = document.getElementById('pin-modal-researcher');
  const descriptionEl = document.getElementById('pin-modal-description');

  let lastFocused = null;

  window.__openPinModal = (pinId) => {
    const pin = PIN_DATA.find((p) => p.id === pinId);
    if (!pin) return;

    photoEl.src = pin.photo;
    photoEl.alt = pin.title;
    locationEl.textContent = pin.location;
    titleEl.textContent = pin.title;
    researcherEl.textContent = pin.researcher;
    descriptionEl.textContent = pin.description;

    lastFocused = document.activeElement;
    modal.classList.remove('hidden');
    modal.setAttribute('aria-hidden', 'false');
    closeBtn.focus();
  };

  function closeModal() {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    if (lastFocused) lastFocused.focus();
    if (window.__onPinModalClose) window.__onPinModalClose();
  }

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });
}

function openPinModal(pinId) {
  if (window.__openPinModal) window.__openPinModal(pinId);
}

/* =========================================================
   4. SCROLL REVEAL — fade-in & slide-up cinematográfico
   ========================================================= */
function initScrollReveal() {
  const groups = document.querySelectorAll('[data-reveal-group]');
  groups.forEach((group) => {
    const children = group.querySelectorAll(':scope > [data-reveal]');
    children.forEach((el, i) => {
      el.style.transitionDelay = `${i * 90}ms`;
    });
  });

  const targets = document.querySelectorAll('[data-reveal]');

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

/* =========================================================
   5. FORMULARIO — toasts, drag & drop + POST a la API de colaboradores
   ========================================================= */

// Sistema de notificaciones flotantes reutilizado por el dropzone y el
// envío del formulario. Construido con DOM API (no innerHTML) para que un
// nombre de archivo con caracteres especiales nunca se interprete como HTML.
function showToast(message, variant = 'info', duration = 4500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast toast-${variant}`;
  toast.setAttribute('role', 'status');

  const icon = document.createElement('span');
  icon.className = 'toast-icon';
  icon.setAttribute('aria-hidden', 'true');

  const text = document.createElement('span');
  text.className = 'toast-message';
  text.textContent = message;

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'toast-close';
  closeBtn.setAttribute('aria-label', 'Cerrar notificación');
  closeBtn.textContent = '✕';

  toast.append(icon, text, closeBtn);
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add('is-visible'));

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(timer);
    toast.classList.remove('is-visible');
    toast.classList.add('is-leaving');
    setTimeout(() => toast.remove(), 300);
  }

  const timer = setTimeout(dismiss, duration);
  closeBtn.addEventListener('click', dismiss);
}

function initDropzone() {
  const dropzone = document.getElementById('dropzone');
  if (!dropzone) return;

  const fileInput = document.getElementById('file-input');
  const fileRow = document.getElementById('dropzone-file');
  const fileNameEl = document.getElementById('dropzone-file-name');
  const removeBtn = document.getElementById('dropzone-remove');

  const MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB, coincide con el texto de ayuda
  const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg'];

  function showFile(file) {
    fileNameEl.textContent = file.name;
    dropzone.classList.add('has-file');
    fileRow.classList.remove('hidden');
  }

  function clearFile() {
    fileInput.value = '';
    dropzone.classList.remove('has-file');
    fileRow.classList.add('hidden');
  }

  // El atributo "accept" solo filtra el selector nativo — el drag & drop
  // puede recibir cualquier archivo, así que validamos aquí en los dos casos.
  function acceptFile(file) {
    const extension = file.name.split('.').pop().toLowerCase();

    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      showToast('Formato no compatible. Usa PDF, Word o imagen.', 'error');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      showToast(`"${file.name}" supera el límite de 10 MB.`, 'error');
      return;
    }

    showFile(file);
    showToast(`Archivo listo: ${file.name}`, 'success');
  }

  dropzone.addEventListener('click', (e) => {
    if (e.target === removeBtn) return;
    fileInput.click();
  });

  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener('change', () => {
    if (fileInput.files[0]) acceptFile(fileInput.files[0]);
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
  });

  ['dragleave', 'dragend'].forEach((evt) => {
    dropzone.addEventListener(evt, () => dropzone.classList.remove('is-dragover'));
  });

  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = e.dataTransfer.files[0];
    if (!file) return;

    const extension = file.name.split('.').pop().toLowerCase();
    const sizeOk = file.size <= MAX_SIZE_BYTES;
    const typeOk = ALLOWED_EXTENSIONS.includes(extension);

    // solo asignamos al input real cuando el archivo es válido, para no
    // dejar un FileList "aceptado" con algo que en realidad rechazamos
    if (sizeOk && typeOk) fileInput.files = e.dataTransfer.files;
    acceptFile(file);
  });

  removeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearFile();
  });
}

function initCollaboratorForm() {
  const form = document.getElementById('colaborador-form');
  if (!form) return;

  const statusEl = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const API_URL = 'http://localhost:3000/api/v1/colaboradores';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // NOTA: el contrato del backend solo define estos 5 campos como JSON.
    // El archivo del dropzone se captura en el cliente (form.file.files[0])
    // pero no viaja en este payload; para enviarlo habría que exponer un
    // endpoint que acepte multipart/form-data.
    const payload = {
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim(),
      institution: form.institution.value.trim(),
      collaborationType: form.collaborationType.value,
      termsAccepted: form.termsAccepted.checked,
    };

    if (!payload.fullName || !payload.email || !payload.institution || !payload.collaborationType || !payload.termsAccepted) {
      statusEl.textContent = 'Completa todos los campos y acepta los términos.';
      statusEl.className = 'text-sm min-h-[1.25rem] text-red-400';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Enviando…';
    statusEl.textContent = '';

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`Respuesta ${response.status}`);
      }

      statusEl.textContent = 'Solicitud enviada. Te contactaremos pronto.';
      statusEl.className = 'text-sm min-h-[1.25rem] text-neon';
      showToast('Solicitud enviada correctamente.', 'success');
      form.reset();
      dropzoneReset();
    } catch (err) {
      statusEl.textContent = 'No pudimos enviar el formulario. Intenta de nuevo.';
      statusEl.className = 'text-sm min-h-[1.25rem] text-red-400';
      showToast('Sin conexión con el servidor. Intenta de nuevo.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Enviar solicitud';
    }
  });
}

function dropzoneReset() {
  const dropzone = document.getElementById('dropzone');
  const fileRow = document.getElementById('dropzone-file');
  if (dropzone) dropzone.classList.remove('has-file');
  if (fileRow) fileRow.classList.add('hidden');
}

/* =========================================================
   6. CHATBOT FLOTANTE — asistente virtual con apertura "nanobots"
   ========================================================= */
function initChatWidget() {
  const toggleBtn = document.getElementById('chat-toggle');
  const chatWindow = document.getElementById('chat-window');
  const minimizeBtn = document.getElementById('chat-minimize');
  const nanobotsContainer = document.getElementById('chat-nanobots');
  const form = document.getElementById('chat-form');
  const input = document.getElementById('chat-input');
  const messagesEl = document.getElementById('chat-messages');
  if (!toggleBtn || !chatWindow) return;

  let isOpen = false;
  let closeTimeout = null;

  function addBubble(text, sender) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'chat-typing';
    typing.id = 'chat-typing-indicator';
    typing.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(typing);
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function hideTyping() {
    const typing = document.getElementById('chat-typing-indicator');
    if (typing) typing.remove();
  }

  // Respuestas de ejemplo — este widget es la interfaz (UI) del chat.
  // Sustituye handleUserMessage() por una llamada a tu backend/LLM real.
  const CANNED_REPLIES = [
    'Gracias por escribir. Un miembro del equipo de RetardinasQ revisará tu mensaje pronto.',
    'Buena pregunta — la anotamos para nuestro equipo de investigación.',
    'Mientras tanto, la sección "Impacto real" tiene más contexto sobre nuestras líneas de trabajo.',
  ];
  let replyIndex = 0;

  function handleUserMessage(text) {
    showTyping();
    setTimeout(() => {
      hideTyping();
      addBubble(CANNED_REPLIES[replyIndex % CANNED_REPLIES.length], 'bot');
      replyIndex += 1;
    }, 900 + Math.random() * 500);
  }

  function spawnNanobots(originRect, targetRect, count = 18) {
    if (prefersReducedMotion || !nanobotsContainer) return;
    nanobotsContainer.innerHTML = '';
    const originX = originRect.left + originRect.width / 2;
    const originY = originRect.top + originRect.height / 2;

    for (let i = 0; i < count; i++) {
      const bot = document.createElement('span');
      bot.className = 'nanobot';

      // scatter targets along the chat window's perimeter, as if the
      // interface were being assembled edge by edge.
      const edge = Math.random();
      let tx;
      let ty;
      if (edge < 0.25) { tx = targetRect.left + Math.random() * targetRect.width; ty = targetRect.top; }
      else if (edge < 0.5) { tx = targetRect.left + Math.random() * targetRect.width; ty = targetRect.bottom; }
      else if (edge < 0.75) { tx = targetRect.left; ty = targetRect.top + Math.random() * targetRect.height; }
      else { tx = targetRect.right; ty = targetRect.top + Math.random() * targetRect.height; }

      bot.style.left = `${originX}px`;
      bot.style.top = `${originY}px`;
      bot.style.transitionDelay = `${Math.random() * 120}ms`;
      nanobotsContainer.appendChild(bot);

      requestAnimationFrame(() => {
        bot.style.left = `${tx}px`;
        bot.style.top = `${ty}px`;
        bot.style.opacity = '1';
      });
    }

    setTimeout(() => { nanobotsContainer.innerHTML = ''; }, 650);
  }

  function openChat() {
    clearTimeout(closeTimeout);
    chatWindow.classList.remove('hidden', 'closing');

    // measure the target rect without letting the un-animated panel flash
    const originRect = toggleBtn.getBoundingClientRect();
    chatWindow.style.visibility = 'hidden';
    const targetRect = chatWindow.getBoundingClientRect();
    chatWindow.style.visibility = '';

    spawnNanobots(originRect, targetRect);
    requestAnimationFrame(() => chatWindow.classList.add('open'));

    toggleBtn.setAttribute('aria-expanded', 'true');
    chatWindow.setAttribute('aria-hidden', 'false');
    isOpen = true;

    if (!messagesEl.children.length) {
      addBubble('Hola. Soy el asistente de RetardinasQ. ¿En qué puedo ayudarte?', 'bot');
    }
    setTimeout(() => input.focus(), 200);
  }

  function closeChat() {
    chatWindow.classList.remove('open');
    chatWindow.classList.add('closing');
    toggleBtn.setAttribute('aria-expanded', 'false');
    chatWindow.setAttribute('aria-hidden', 'true');
    isOpen = false;

    const dissolveMs = prefersReducedMotion ? 0 : 420;
    closeTimeout = setTimeout(() => {
      chatWindow.classList.remove('closing');
      chatWindow.classList.add('hidden');
    }, dissolveMs);
  }

  toggleBtn.addEventListener('click', () => (isOpen ? closeChat() : openChat()));
  if (minimizeBtn) minimizeBtn.addEventListener('click', closeChat);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addBubble(text, 'user');
    input.value = '';
    handleUserMessage(text);
  });
}

/* =========================================================
   7. SMOOTH SCROLLING — Lenis para transiciones cinematográficas
   ========================================================= */
function initSmoothScroll() {
  if (prefersReducedMotion) return null; // respeta la preferencia del sistema

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
  });

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  // enlaces internos (#impacto, #mapa, #colaborar…) pasan por Lenis también,
  // con un offset para no esconder el destino bajo la navbar fija.
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const hash = link.getAttribute('href');
      if (!hash || hash.length <= 1) return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target, { offset: -80 });
    });
  });

  return lenis;
}

/* =========================================================
   INIT
   ========================================================= */
document.getElementById('year').textContent = new Date().getFullYear();

initLoader();
initSmoothScroll();
initHeaderState();
initHeroScene();
initGlobeScene();
initPinModal();
initScrollReveal();
initDropzone();
initCollaboratorForm();
initChatWidget();
