import './style.css';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import Lenis from 'lenis';
import { t, getLang, setLang, onLangChange, applyTranslations } from './i18n.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const isSmallScreen = window.matchMedia('(max-width: 767px)').matches;
const isCoarse = window.matchMedia('(pointer: coarse)').matches;

// Celulares, tablets y equipos modestos: sin bloom y a menor resolución.
// Es lo que más pesa en la GPU y en pantallas pequeñas casi no se nota.
const isLowPower = isSmallScreen || isCoarse
  || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
  || (navigator.deviceMemory && navigator.deviceMemory <= 4);
const useBloom = !isLowPower;

// Con bloom, más de 1.5 de pixel ratio cuesta mucho y casi no se nota.
const MAX_PIXEL_RATIO = isLowPower ? 1 : 1.5;
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);

// Los .glb están comprimidos con meshopt + texturas WebP (de ~50 MB a ~5 MB).
function createGLTFLoader() {
  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  return loader;
}

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/* =========================================================
   Utilidades: escenas 3D que solo dibujan cuando se ven
   ========================================================= */

// Un único bucle de animación para toda la página. Cada escena se registra
// y solo se dibuja cuando está en pantalla y la pestaña está activa: así el
// globo no consume GPU mientras el usuario está en el hero, y viceversa.
const frameCallbacks = new Set();
function onFrame(cb) {
  frameCallbacks.add(cb);
  return () => frameCallbacks.delete(cb);
}

function startMainLoop(lenis) {
  function loop(time) {
    if (lenis) lenis.raf(time);
    if (!document.hidden) frameCallbacks.forEach((cb) => cb(time));
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

function observeVisibility(el, onChange, rootMargin = '0px') {
  if (!('IntersectionObserver' in window)) {
    onChange(true);
    return;
  }
  new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { rootMargin }).observe(el);
}

// Agrupa los resize en un solo frame en vez de recalcular en cada evento.
function onResize(cb) {
  let queued = false;
  window.addEventListener('resize', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      cb();
    });
  });
}

/* =========================================================
   0. LOADER — solo espera al tardígrado del hero
   ========================================================= */
// La página ya no espera al modelo 3D: la pantalla de carga se va enseguida
// y el tardígrado aparece creciendo en cuanto termina de descargar.
const LOADER_MIN_VISIBLE_MS = 250;
const LOADER_SAFETY_TIMEOUT_MS = 1200;

let loaderShownAt = 0;
let loaderHidden = false;
const loaderListeners = [];

function initLoader() {
  loaderShownAt = performance.now();
  setTimeout(hideLoader, LOADER_SAFETY_TIMEOUT_MS); // nunca deja al usuario atrapado
}

function updateLoaderProgress(ratio) {
  const pct = Math.round(clamp(ratio, 0, 1) * 100);
  const bar = document.getElementById('loader-bar-fill');
  const status = document.getElementById('loader-status');
  if (bar) bar.style.transform = `scaleX(${pct / 100})`;
  if (status) status.textContent = pct >= 100 ? t('loader.ready') : t('loader.loading', { pct });
}

function hideLoader() {
  if (loaderHidden) return;
  loaderHidden = true;
  const loader = document.getElementById('loader');

  const elapsed = performance.now() - loaderShownAt;
  const wait = Math.max(LOADER_MIN_VISIBLE_MS - elapsed, 0);

  setTimeout(() => {
    document.documentElement.classList.add('is-loaded');
    loaderListeners.forEach((cb) => cb());
    if (!loader) return;
    loader.classList.add('is-hidden');
    loader.setAttribute('aria-hidden', 'true');
    setTimeout(() => loader.remove(), 700);
  }, wait);
}

function onPageReady(cb) {
  if (loaderHidden && document.documentElement.classList.contains('is-loaded')) cb();
  else loaderListeners.push(cb);
}

/* =========================================================
   1. HERO 3D — tardígrado con órbita interactiva + bloom
   ========================================================= */
function initHeroScene() {
  const canvas = document.getElementById('tardigrade-canvas');
  const heroSection = document.getElementById('top');
  if (!canvas || !heroSection) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0.4, 6.5);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false, // el bloom ya suaviza los bordes; ahorra mucho en pantallas grandes
    alpha: true,
    powerPreference: useBloom ? 'high-performance' : 'low-power',
  });
  renderer.setPixelRatio(pixelRatio());
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);

  scene.add(new THREE.AmbientLight(0x223322, 1.1));
  const keyLight = new THREE.PointLight(0x3bff8c, 18, 20, 2);
  keyLight.position.set(2.5, 2, 3);
  scene.add(keyLight);
  const rimLight = new THREE.PointLight(0x0f5132, 10, 20, 2);
  rimLight.position.set(-3, -1.5, -2);
  scene.add(rimLight);

  // "orbitRig" reacciona al cursor; "subject" lleva el balanceo en reposo,
  // así los dos movimientos nunca se pelean.
  const orbitRig = new THREE.Group();
  const subject = new THREE.Group();
  orbitRig.add(subject);
  scene.add(orbitRig);

  // entrada: el modelo crece suavemente desde 0 en cuanto aparece
  let introStart = null;
  let modelReady = false;
  let pageReady = false;
  const INTRO_MS = 1400;
  // la entrada arranca cuando hay modelo Y ya se fue la pantalla de carga
  const tryStartIntro = () => {
    if (modelReady && pageReady && introStart === null) introStart = performance.now();
  };

  createGLTFLoader().load(
    '/models/tardigrade.glb',
    (gltf) => {
      const model = gltf.scene;
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const scale = 3.2 / Math.max(size.x, size.y, size.z);
      model.scale.setScalar(scale);
      model.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(scale));
      model.traverse((child) => {
        if (child.isMesh && child.material) child.material.envMapIntensity = 1.2;
      });
      subject.add(model);
      modelReady = true;
      tryStartIntro();
      updateLoaderProgress(1);
      hideLoader();
    },
    (e) => {
      if (e.lengthComputable) updateLoaderProgress((e.loaded / e.total) * 0.98);
    },
    () => {
      subject.add(buildFallbackCreature());
      modelReady = true;
      tryStartIntro();
      updateLoaderProgress(1);
      hideLoader();
    }
  );
  onPageReady(() => { pageReady = true; tryStartIntro(); });

  const particles = buildParticleField();
  scene.add(particles);

  let composer = null;
  let bloomPass = null;
  if (useBloom) {
    composer = new EffectComposer(renderer);
    composer.setPixelRatio(pixelRatio());
    composer.addPass(new RenderPass(scene, camera));
    // el bloom se calcula a media resolución: idéntico a la vista, 4x más barato
    bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth / 2, window.innerHeight / 2), 0.9, 0.6, 0.15
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());
  }
  const render = () => (composer ? composer.render() : renderer.render(scene, camera));

  const pointerTarget = { x: 0, y: 0 };
  const pointerCurrent = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  heroSection.addEventListener('pointerleave', () => {
    pointerTarget.x = 0;
    pointerTarget.y = 0;
  }, { passive: true });

  let baseScale = 1;
  function placeSubject() {
    const wide = window.innerWidth >= 1024;
    orbitRig.position.x = wide ? 1.55 : 0;
    orbitRig.position.y = wide ? 0.1 : -0.6;
    baseScale = wide ? 1 : 0.8;
  }
  placeSubject();

  // el scroll del hero (0 arriba, 1 cuando ya salió) lo publica initScrollEffects
  window.__heroProgress = 0;

  let visible = true;
  observeVisibility(heroSection, (v) => { visible = v; });

  const clock = new THREE.Clock();
  const ORBIT_DAMPING = 0.06;
  let scrollCurrent = 0;

  onFrame(() => {
    if (!visible) return;
    const t = clock.getElapsedTime();

    const intro = prefersReducedMotion || introStart === null
      ? (prefersReducedMotion ? 1 : 0)
      : easeOutCubic(clamp((performance.now() - introStart) / INTRO_MS, 0, 1));

    if (!prefersReducedMotion) {
      pointerCurrent.x += (pointerTarget.x - pointerCurrent.x) * ORBIT_DAMPING;
      pointerCurrent.y += (pointerTarget.y - pointerCurrent.y) * ORBIT_DAMPING;
      scrollCurrent += (window.__heroProgress - scrollCurrent) * 0.1;

      orbitRig.rotation.y = pointerCurrent.x * 0.9 + scrollCurrent * 0.8;
      orbitRig.rotation.x = pointerCurrent.y * -0.35;
      subject.rotation.y = t * 0.15;
      subject.position.y = Math.sin(t * 0.6) * 0.15 + scrollCurrent * 0.6;
      particles.rotation.y = t * 0.02 + scrollCurrent * 0.25;

      camera.position.x += (pointerCurrent.x * 0.25 - camera.position.x) * 0.03;
      camera.position.y += (0.4 - pointerCurrent.y * 0.2 - camera.position.y) * 0.03;
      camera.position.z = 6.5 + scrollCurrent * 1.5;
      camera.lookAt(0, 0, 0);
    }
    orbitRig.scale.setScalar(baseScale * (0.6 + 0.4 * intro));

    render();
  });

  onResize(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h);
    if (composer) {
      composer.setPixelRatio(pixelRatio());
      composer.setSize(w, h);
      bloomPass.setSize(w / 2, h / 2);
    }
    placeSubject();
  });
}

function buildFallbackCreature() {
  const group = new THREE.Group();
  const material = new THREE.MeshStandardMaterial({
    color: 0x0d2618, emissive: 0x3bff8c, emissiveIntensity: 0.35, roughness: 0.45, metalness: 0.1,
  });
  const segments = 5;
  for (let i = 0; i < segments; i++) {
    const t = i / (segments - 1);
    const radius = 0.62 - Math.abs(t - 0.5) * 0.35;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 24), material);
    seg.position.x = (t - 0.5) * 2.6;
    seg.scale.set(1.15, 1, 1);
    group.add(seg);
    if (i > 0 && i < segments - 1) {
      [1, -1].forEach((side) => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.55, 12), material);
        leg.position.set(seg.position.x, -radius * 0.6, side * radius * 0.95);
        leg.rotation.z = side * 0.35;
        group.add(leg);
      });
    }
  }
  group.rotation.z = Math.PI * 0.02;
  return group;
}

function buildParticleField() {
  const count = isLowPower ? 140 : 300;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 14;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 8;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({
    color: 0x3bff8c, size: 0.02, transparent: true, opacity: 0.5, sizeAttenuation: true,
  }));
}

/* =========================================================
   2. MAPA DE DATOS — globo 3D interactivo con pines clicables
   ========================================================= */

// Puntos de referencia pública (no son convenios): los textos viven en i18n.js.
const PIN_DATA = [
  { id: 'bogota', lat: 4.71, lon: -74.07 },
  { id: 'cdmx', lat: 19.43, lon: -99.13 },
  { id: 'saopaulo', lat: -23.55, lon: -46.63 },
  { id: 'londres', lat: 51.51, lon: -0.13 },
  { id: 'berlin', lat: 52.52, lon: 13.40 },
  { id: 'nairobi', lat: -1.29, lon: 36.82 },
  { id: 'delhi', lat: 28.61, lon: 77.21 },
  { id: 'tokio', lat: 35.68, lon: 139.69 },
  { id: 'sidney', lat: -33.87, lon: 151.21 },
].map((pin) => ({ ...pin, photo: `https://picsum.photos/seed/retardinasq-${pin.id}/480/320` }));
const pinText = (id, field) => t(`pin.${id}.${field}`);

// Si los pines no caen sobre los continentes, ajusta este offset (grados).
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
  const group = new THREE.Group();
  group.add(new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 32),
    new THREE.MeshStandardMaterial({ color: 0x0a140f, emissive: 0x0c1f16, emissiveIntensity: 0.4, roughness: 0.9, metalness: 0 })
  ));
  group.add(new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.002, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0x3bff8c, wireframe: true, transparent: true, opacity: 0.18 })
  ));
  return group;
}

function initGlobeScene() {
  const canvas = document.getElementById('globe-canvas');
  const panel = document.getElementById('map-tilt');
  const tooltip = document.getElementById('globe-tooltip');
  const glow = panel?.querySelector('.map-tilt-glow');
  if (!canvas || !panel) return;

  const GLOBE_RADIUS = 2;
  const PIN_RADIUS = GLOBE_RADIUS * 1.01;
  const BASE_DISTANCE = 5.6;
  // en pantallas angostas (celular) la cámara se aleja para que el globo quepa entero
  let DEFAULT_DISTANCE = BASE_DISTANCE;
  const ZOOM_DISTANCE = 3.2;
  const BASE_PIN_COLOR = new THREE.Color(0x3bff8c);
  const HOVER_PIN_COLOR = new THREE.Color(0xf2fff7);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, (canvas.clientWidth || 1) / (canvas.clientHeight || 1), 0.1, 100);
  camera.position.set(0, 0, DEFAULT_DISTANCE);

  let renderer = null;
  let composer = null;
  let bloomPass = null;

  scene.add(new THREE.AmbientLight(0x223322, 1.2));
  const sun = new THREE.DirectionalLight(0xbfffdc, 1.4);
  sun.position.set(4, 3, 5);
  scene.add(sun);
  const rim = new THREE.PointLight(0x3bff8c, 12, 18, 2);
  rim.position.set(-3, -1, 3);
  scene.add(rim);

  const globeGroup = new THREE.Group();
  globeGroup.scale.setScalar(0.001); // entra creciendo cuando termina de cargar
  scene.add(globeGroup);

  const pinMeshes = [];
  const pinRecords = [];
  let globeReadyAt = null;

  function addPins() {
    const dotGeo = new THREE.SphereGeometry(0.045, 16, 16);
    const ringGeo = new THREE.RingGeometry(0.06, 0.075, 24);
    PIN_DATA.forEach((pin) => {
      const position = latLonToVector3(pin.lat, pin.lon, PIN_RADIUS);
      const dot = new THREE.Mesh(dotGeo, new THREE.MeshBasicMaterial({ color: BASE_PIN_COLOR.clone() }));
      dot.position.copy(position);
      dot.userData.pinId = pin.id;
      globeGroup.add(dot);
      pinMeshes.push(dot);

      const ring = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
        color: 0x3bff8c, transparent: true, opacity: 0.6, side: THREE.DoubleSide,
      }));
      ring.position.copy(position);
      ring.lookAt(position.clone().multiplyScalar(2));
      ring.userData.pulsePhase = Math.random() * Math.PI * 2;
      ring.userData.pinId = pin.id;
      globeGroup.add(ring);
      pinMeshes.push(ring);

      pinRecords.push({ id: pin.id, dot, ring, hover: 0 });
    });
  }

  function setupRenderer() {
    renderer = new THREE.WebGLRenderer({
      canvas, antialias: !useBloom, alpha: true, powerPreference: useBloom ? 'high-performance' : 'low-power',
    });
    renderer.setPixelRatio(pixelRatio());
    renderer.setClearColor(0x000000, 0);
    if (useBloom) {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(pixelRatio());
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.5, 0.2);
      composer.addPass(bloomPass);
      composer.addPass(new OutputPass());
    }
    sizeRendererToCanvas();
  }

  function sizeRendererToCanvas() {
    if (!renderer) return;
    const w = canvas.clientWidth || 1;
    const h = canvas.clientHeight || 1;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    DEFAULT_DISTANCE = BASE_DISTANCE * Math.max(1, 1.2 / Math.max(camera.aspect, 0.55));
    if (!interactionLocked && !cameraAnim) camera.position.set(0, 0, DEFAULT_DISTANCE);
    renderer.setPixelRatio(pixelRatio());
    renderer.setSize(w, h, false);
    if (composer) {
      composer.setPixelRatio(pixelRatio());
      composer.setSize(w, h);
      bloomPass.setSize(w / 2, h / 2);
    }
  }

  // El modelo del globo solo se pide cuando el usuario se acerca a
  // la sección: la primera carga de la página ya no tiene que esperarlo.
  function loadGlobe() {
    setupRenderer();
    panel.classList.add('is-loading');
    const done = () => {
      addPins();
      globeReadyAt = performance.now();
      panel.classList.remove('is-loading');
    };
    createGLTFLoader().load(
      '/models/globe.glb',
      (gltf) => {
        const model = gltf.scene;
        // el mayor lado de la caja es el diámetro real (getBoundingSphere
        // sobreestima ~1.73x y dejaba los pines flotando)
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const scale = GLOBE_RADIUS / ((Math.max(size.x, size.y, size.z) / 2) || 1);
        model.scale.setScalar(scale);
        model.position.sub(box.getCenter(new THREE.Vector3()).multiplyScalar(scale));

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
        done();
      },
      undefined,
      () => {
        globeGroup.add(buildFallbackGlobe(GLOBE_RADIUS));
        done();
      }
    );
  }

  let requested = false;
  let visible = false;
  observeVisibility(panel, (v) => {
    if (v && !requested) {
      requested = true;
      loadGlobe();
    }
  }, '600px 0px');
  observeVisibility(panel, (v) => { visible = v; });

  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  const dragVelocity = { x: 0, y: 0 };
  let interactionLocked = false;
  let hoveredId = null;
  let dragDistance = 0;

  function pickPin(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const [hit] = raycaster.intersectObjects(pinMeshes, false);
    return hit || null;
  }

  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  // Ratón: clic derecho + arrastrar. Táctil: deslizar de lado con un dedo
  // (touch-action: pan-y deja que el desplazamiento vertical siga funcionando).
  canvas.addEventListener('pointerdown', (e) => {
    if (interactionLocked) return;
    if (e.pointerType === 'mouse' && e.button !== 2) return;
    isDragging = true;
    dragDistance = 0;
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
    const ROTATE_SPEED = 0.006;
    dragDistance += Math.abs(e.clientX - lastX) + Math.abs(e.clientY - lastY);
    dragVelocity.x = (e.clientX - lastX) * ROTATE_SPEED;
    dragVelocity.y = e.pointerType === 'mouse' ? (e.clientY - lastY) * ROTATE_SPEED : 0;
    lastX = e.clientX;
    lastY = e.clientY;
    globeGroup.rotation.y += dragVelocity.x;
    globeGroup.rotation.x = clamp(globeGroup.rotation.x + dragVelocity.y, -1.2, 1.2);
  }, { passive: true });
  const endDrag = () => {
    if (!isDragging) return;
    isDragging = false;
    canvas.style.cursor = 'default';
  };
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  // brillo ambiental que sigue al cursor (solo transform, sin repintar)
  const glowTarget = { x: 0.5, y: 0.5 };
  const glowCurrent = { x: 0.5, y: 0.5 };
  let lastPointer = null;

  panel.addEventListener('pointermove', (e) => {
    const rect = panel.getBoundingClientRect();
    glowTarget.x = (e.clientX - rect.left) / rect.width;
    glowTarget.y = (e.clientY - rect.top) / rect.height;
    lastPointer = { x: e.clientX, y: e.clientY, left: rect.left, top: rect.top };
  }, { passive: true });

  panel.addEventListener('pointerleave', () => {
    lastPointer = null;
    hoveredId = null;
    tooltip.classList.remove('is-visible');
  });

  // el raycast del hover se hace una vez por frame, no en cada pointermove
  function updateHover() {
    if (!lastPointer || isDragging || interactionLocked || !pinMeshes.length) {
      if (hoveredId !== null) {
        hoveredId = null;
        tooltip.classList.remove('is-visible');
        canvas.style.cursor = isDragging ? 'grabbing' : 'default';
      }
      return;
    }
    const hit = pickPin(lastPointer.x, lastPointer.y);
    if (hit) {
      const id = hit.object.userData.pinId;
      if (id !== hoveredId) {
        hoveredId = id;
        tooltip.textContent = pinText(id, 'location');
      }
      canvas.style.cursor = 'pointer';
      tooltip.style.transform = `translate3d(${lastPointer.x - lastPointer.left}px, ${lastPointer.y - lastPointer.top}px, 0)`;
      tooltip.classList.add('is-visible');
    } else if (hoveredId !== null) {
      hoveredId = null;
      canvas.style.cursor = 'default';
      tooltip.classList.remove('is-visible');
    }
  }

  canvas.addEventListener('click', (e) => {
    if (interactionLocked || isDragging) return;
    // un deslizamiento táctil no cuenta como toque sobre un pin
    if (dragDistance > 10) { dragDistance = 0; return; }
    const hit = pickPin(e.clientX, e.clientY);
    if (!hit) return;
    const pinId = hit.object.userData.pinId;
    const worldPos = hit.object.getWorldPosition(new THREE.Vector3());
    tooltip.classList.remove('is-visible');
    interactionLocked = true;
    startCameraTween(worldPos.normalize().multiplyScalar(ZOOM_DISTANCE), 800, () => openPinModal(pinId));
  });

  let cameraAnim = null;
  function startCameraTween(targetPos, duration, onComplete) {
    // con movimiento reducido se salta la animación, pero el modal igual abre
    if (prefersReducedMotion) {
      camera.position.copy(targetPos);
      camera.lookAt(0, 0, 0);
      if (onComplete) onComplete();
      return;
    }
    cameraAnim = { startPos: camera.position.clone(), targetPos, startTime: performance.now(), duration, onComplete };
  }
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  window.__onPinModalClose = () => {
    startCameraTween(new THREE.Vector3(0, 0, DEFAULT_DISTANCE), 700, () => { interactionLocked = false; });
  };

  const clock = new THREE.Clock();
  const AUTO_SPEED = 0.0025;
  const FRICTION = 0.92;

  onFrame(() => {
    if (!visible || !renderer) return;
    const t = clock.getElapsedTime();

    if (globeReadyAt !== null) {
      const k = prefersReducedMotion ? 1 : easeOutCubic(clamp((performance.now() - globeReadyAt) / 1200, 0, 1));
      globeGroup.scale.setScalar(0.7 + 0.3 * k);
    }

    if (cameraAnim) {
      const p = Math.min((performance.now() - cameraAnim.startTime) / cameraAnim.duration, 1);
      camera.position.lerpVectors(cameraAnim.startPos, cameraAnim.targetPos, easeInOutCubic(p));
      camera.lookAt(0, 0, 0);
      if (p >= 1) {
        const done = cameraAnim.onComplete;
        cameraAnim = null;
        if (done) done();
      }
    }

    if (!prefersReducedMotion) {
      if (!isDragging && !interactionLocked) {
        globeGroup.rotation.y += dragVelocity.x + AUTO_SPEED;
        globeGroup.rotation.x = clamp(globeGroup.rotation.x + dragVelocity.y, -1.2, 1.2);
        dragVelocity.x *= FRICTION;
        dragVelocity.y *= FRICTION;
      }

      glowCurrent.x += (glowTarget.x - glowCurrent.x) * 0.12;
      glowCurrent.y += (glowTarget.y - glowCurrent.y) * 0.12;
      if (glow) glow.style.transform = `translate3d(${(glowCurrent.x - 0.5) * 100}%, ${(glowCurrent.y - 0.5) * 100}%, 0)`;
    }

    updateHover();

    pinRecords.forEach((rec) => {
      const target = rec.id === hoveredId ? 1 : 0;
      rec.hover += (target - rec.hover) * 0.15;
      rec.dot.scale.setScalar(1 + rec.hover * 0.9);
      rec.dot.material.color.lerpColors(BASE_PIN_COLOR, HOVER_PIN_COLOR, rec.hover);
      const pulse = prefersReducedMotion ? 0 : (Math.sin(t * 1.6 + rec.ring.userData.pulsePhase) + 1) / 2;
      rec.ring.scale.setScalar(1 + pulse * 1.6 + rec.hover * 0.4);
      rec.ring.material.opacity = (0.55 + rec.hover * 0.3) * (1 - pulse * 0.7);
    });

    if (composer) composer.render();
    else renderer.render(scene, camera);
  });

  onResize(sizeRendererToCanvas);
}

/* =========================================================
   3. MODAL — detalle de investigación por ubicación
   ========================================================= */
let lenisInstance = null;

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
  let isOpen = false;
  let currentPin = null;

  function fillText() {
    if (!currentPin) return;
    photoEl.alt = pinText(currentPin, 'title');
    locationEl.textContent = pinText(currentPin, 'location');
    titleEl.textContent = pinText(currentPin, 'title');
    researcherEl.textContent = t('pin.note');
    descriptionEl.textContent = pinText(currentPin, 'desc');
  }
  onLangChange(fillText);

  photoEl.addEventListener('load', () => photoEl.classList.add('is-loaded'));

  window.__openPinModal = (pinId) => {
    const pin = PIN_DATA.find((p) => p.id === pinId);
    if (!pin) return;

    photoEl.classList.remove('is-loaded');
    photoEl.src = pin.photo;
    currentPin = pin.id;
    fillText();

    lastFocused = document.activeElement;
    isOpen = true;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    if (lenisInstance) lenisInstance.stop();
    closeBtn.focus({ preventScroll: true });
  };

  function closeModal() {
    if (!isOpen) return;
    isOpen = false;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (lenisInstance) lenisInstance.start();
    if (lastFocused) lastFocused.focus({ preventScroll: true });
    if (window.__onPinModalClose) window.__onPinModalClose();
  }

  closeBtn.addEventListener('click', closeModal);
  backdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeModal();
  });
}

function openPinModal(pinId) {
  if (window.__openPinModal) window.__openPinModal(pinId);
}

/* =========================================================
   4. SCROLL — reveal, títulos por palabras, contadores, parallax
   ========================================================= */

// Parte cada título en palabras con máscara para que suban una tras otra.
function splitTitle(el, text) {
  const clean = text.trim();
  const words = clean.split(/\s+/);
  el.dataset.splitText = clean;
  el.setAttribute('aria-label', clean);
  el.textContent = '';
  {
    words.forEach((word, i) => {
      const mask = document.createElement('span');
      mask.className = 'split-mask';
      mask.setAttribute('aria-hidden', 'true');
      const inner = document.createElement('span');
      inner.className = 'split-word';
      inner.style.setProperty('--i', i);
      inner.textContent = word;
      mask.appendChild(inner);
      el.appendChild(mask);
      if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
    });
  }
}
window.__splitTitle = splitTitle;

function splitTitles() {
  document.querySelectorAll('[data-split]').forEach((el) => {
    if (el.dataset.splitText === undefined) splitTitle(el, el.textContent);
    // el título se revela con su bloque padre si lo tiene
    if (!el.closest('[data-reveal]')) el.setAttribute('data-reveal', '');
  });
}

function setupStagger() {
  document.querySelectorAll('[data-stagger]').forEach((group) => {
    Array.from(group.children).forEach((child, i) => child.style.setProperty('--i', i));
  });
  renderTerminal();
}

// envuelve cada línea del terminal para que aparezcan escritas en orden
function renderTerminal() {
  document.querySelectorAll('[data-terminal]').forEach((code) => {
    code.innerHTML = t('terminal.code').split('\n')
      .map((line, i) => `<span class="type-line" style="--i:${i}">${line || ' '}</span>`)
      .join('\n');
  });
}

const formatNumber = (n) => new Intl.NumberFormat(getLang().locale).format(n);

function refreshCounts() {
  document.querySelectorAll('[data-count]').forEach((el) => {
    if (el.dataset.counting) return;
    el.textContent = (el.dataset.prefix || '') + formatNumber(Number(el.dataset.count));
  });
}

function animateCount(el) {
  const target = Number(el.dataset.count);
  if (!Number.isFinite(target)) return;
  const prefix = el.dataset.prefix || '';
  if (prefersReducedMotion) {
    el.textContent = prefix + formatNumber(target);
    return;
  }
  const duration = 1600;
  const start = performance.now();
  el.dataset.counting = '1';
  el.textContent = prefix + '0';
  const stop = onFrame((now) => {
    const p = clamp((now - start) / duration, 0, 1);
    el.textContent = prefix + formatNumber(Math.round(target * easeOutCubic(p)));
    if (p >= 1) { stop(); delete el.dataset.counting; }
  });
}

function initScrollReveal() {
  splitTitles();
  setupStagger();

  const targets = document.querySelectorAll('[data-reveal]');
  const reveal = (el) => {
    el.classList.add('is-visible');
    el.querySelectorAll('[data-count]').forEach(animateCount);
  };

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach(reveal);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        reveal(entry.target);
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -10% 0px' }
  );
  targets.forEach((el) => observer.observe(el));
}

// Todo lo que depende del scroll se calcula en un solo sitio, una vez por
// frame, y solo toca transform/opacity (nada que provoque reflow).
function initScrollEffects(lenis) {
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('scroll-progress-bar');
  const hero = document.getElementById('top');
  const heroContent = document.getElementById('hero-content');
  const heroCanvas = document.getElementById('tardigrade-canvas');
  const navLinks = Array.from(document.querySelectorAll('[data-nav]'));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.nav))
    .filter(Boolean);

  let lastY = window.scrollY;
  let headerHidden = false;
  let activeId = null;
  let heroHeight = hero ? hero.offsetHeight : window.innerHeight;
  let docHeight = document.documentElement.scrollHeight - window.innerHeight;
  let sectionTops = [];
  let lastHeroP = -1;

  function measure() {
    heroHeight = hero ? hero.offsetHeight : window.innerHeight;
    docHeight = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    sectionTops = sections.map((s) => s.getBoundingClientRect().top + window.scrollY);
  }
  measure();
  onResize(measure);
  window.addEventListener('load', measure);

  function update(y) {
    if (header) {
      header.classList.toggle('is-scrolled', y > 24);
      // se esconde al bajar y vuelve al subir; nunca dentro del hero
      const delta = y - lastY;
      if (y > heroHeight * 0.6 && delta > 4 && !headerHidden) {
        headerHidden = true;
        header.classList.add('is-hidden');
      } else if ((delta < -4 || y < heroHeight * 0.6) && headerHidden) {
        headerHidden = false;
        header.classList.remove('is-hidden');
      }
    }
    lastY = y;

    if (progressBar) progressBar.style.transform = `scaleX(${clamp(y / docHeight, 0, 1)})`;

    const heroP = clamp(y / heroHeight, 0, 1);
    window.__heroProgress = heroP;
    if (!prefersReducedMotion && heroP !== lastHeroP) {
      lastHeroP = heroP;
      if (heroContent) {
        heroContent.style.transform = `translate3d(0, ${heroP * -90}px, 0)`;
        heroContent.style.opacity = String(1 - heroP * 1.25);
      }
      if (heroCanvas) heroCanvas.style.opacity = String(1 - heroP * 0.7);
    }

    const probe = y + window.innerHeight * 0.35;
    let current = null;
    sectionTops.forEach((top, i) => { if (probe >= top) current = sections[i].id; });
    if (current !== activeId) {
      activeId = current;
      navLinks.forEach((link) => link.classList.toggle('is-active', link.dataset.nav === current));
    }
  }

  update(window.scrollY);
  if (lenis) lenis.on('scroll', ({ scroll }) => update(scroll));
  else window.addEventListener('scroll', () => update(window.scrollY), { passive: true });
}

/* =========================================================
   5. MICRO-INTERACCIONES — botones magnéticos y foco en tarjetas
   ========================================================= */
function initMicroInteractions() {
  if (!canHover || prefersReducedMotion) return;

  // Botones magnéticos: se inclinan un poco hacia el cursor. Solo escriben
  // variables CSS; la transición de transform hace el suavizado.
  document.querySelectorAll('[data-magnetic]').forEach((btn) => {
    const STRENGTH = 0.22;
    btn.addEventListener('pointermove', (e) => {
      const r = btn.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * STRENGTH;
      const y = (e.clientY - r.top - r.height / 2) * STRENGTH;
      btn.style.setProperty('--mx', `${x.toFixed(1)}px`);
      btn.style.setProperty('--my', `${y.toFixed(1)}px`);
    });
    btn.addEventListener('pointerleave', () => {
      btn.style.setProperty('--mx', '0px');
      btn.style.setProperty('--my', '0px');
    });
  });

  // Tarjetas: un halo neón sigue al cursor por dentro de la celda.
  document.querySelectorAll('.cell, .form-card, .terminal').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--sx', `${e.clientX - r.left}px`);
      card.style.setProperty('--sy', `${e.clientY - r.top}px`);
    }, { passive: true });
  });
}

/* =========================================================
   6. FORMULARIO — toasts, drag & drop + POST a la API
   ========================================================= */

// Construido con DOM API (no innerHTML) para que un nombre de archivo con
// caracteres especiales nunca se interprete como HTML.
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
  closeBtn.setAttribute('aria-label', t('toast.close'));
  closeBtn.textContent = '✕';

  toast.append(icon, text, closeBtn);
  container.appendChild(toast);
  requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add('is-visible')));

  let dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    clearTimeout(timer);
    toast.classList.remove('is-visible');
    toast.classList.add('is-leaving');
    toast.addEventListener('transitionend', () => toast.remove(), { once: true });
    setTimeout(() => toast.remove(), 600);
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

  const MAX_SIZE_BYTES = 10 * 1024 * 1024;
  const ALLOWED_EXTENSIONS = ['pdf', 'doc', 'docx', 'png', 'jpg', 'jpeg'];
  const isValid = (file) =>
    ALLOWED_EXTENSIONS.includes(file.name.split('.').pop().toLowerCase()) && file.size <= MAX_SIZE_BYTES;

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

  // "accept" solo filtra el selector nativo — validamos aquí en los dos casos.
  function acceptFile(file) {
    const extension = file.name.split('.').pop().toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(extension)) {
      showToast(t('toast.badFormat'), 'error');
      dropzone.classList.add('is-shake');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      showToast(t('toast.tooBig', { name: file.name }), 'error');
      dropzone.classList.add('is-shake');
      return;
    }
    showFile(file);
    showToast(t('toast.fileReady', { name: file.name }), 'success');
  }
  dropzone.addEventListener('animationend', () => dropzone.classList.remove('is-shake'));

  dropzone.addEventListener('click', (e) => {
    if (removeBtn.contains(e.target)) return;
    fileInput.click();
  });
  dropzone.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      fileInput.click();
    }
  });
  fileInput.addEventListener('change', () => {
    const file = fileInput.files[0];
    if (!file) return;
    if (!isValid(file)) fileInput.value = '';
    acceptFile(file);
  });

  ['dragenter', 'dragover'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
  });
  ['dragleave', 'dragend'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      // dragleave también salta al pasar sobre un hijo; ignoramos esos
      if (evt === 'dragleave' && dropzone.contains(e.relatedTarget)) return;
      dropzone.classList.remove('is-dragover');
    });
  });
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropzone.classList.remove('is-dragover');
    const file = e.dataTransfer.files[0];
    if (!file) return;
    // solo asignamos al input real cuando el archivo es válido
    if (isValid(file)) fileInput.files = e.dataTransfer.files;
    acceptFile(file);
  });

  removeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearFile();
  });

  window.__resetDropzone = clearFile;
}

function initCollaboratorForm() {
  const form = document.getElementById('colaborador-form');
  if (!form) return;

  const statusEl = document.getElementById('form-status');
  const submitBtn = form.querySelector('button[type="submit"]');
  const submitLabel = submitBtn.querySelector('.btn-label') || submitBtn;
  const API_URL = 'http://localhost:3000/api/v1/colaboradores';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    // El backend solo define estos 5 campos como JSON; el archivo del
    // dropzone no viaja (haría falta un endpoint multipart/form-data).
    const payload = {
      fullName: form.fullName.value.trim(),
      email: form.email.value.trim(),
      institution: form.institution.value.trim(),
      collaborationType: form.collaborationType.value,
      termsAccepted: form.termsAccepted.checked,
    };

    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email);
    if (!payload.fullName || !emailOk || !payload.institution || !payload.collaborationType || !payload.termsAccepted) {
      statusEl.textContent = !emailOk && payload.email ? t('form.errEmail') : t('form.errFields');
      statusEl.className = 'form-status is-error';
      form.classList.remove('is-shake');
      void form.offsetWidth; // reinicia la animación
      form.classList.add('is-shake');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    submitLabel.textContent = t('form.sending');
    statusEl.textContent = '';

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`Respuesta ${response.status}`);

      statusEl.textContent = t('form.ok');
      statusEl.className = 'form-status is-success';
      showToast(t('toast.ok'), 'success');
      form.reset();
      if (window.__resetDropzone) window.__resetDropzone();
    } catch {
      statusEl.textContent = t('form.fail');
      statusEl.className = 'form-status is-error';
      showToast(t('toast.fail'), 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.classList.remove('is-loading');
      submitLabel.textContent = t('form.submit');
    }
  });
  form.addEventListener('animationend', () => form.classList.remove('is-shake'));
}

/* =========================================================
   7. CHATBOT FLOTANTE — asistente virtual con apertura "nanobots"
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

  const scrollToBottom = () => messagesEl.scrollTo({ top: messagesEl.scrollHeight, behavior: prefersReducedMotion ? 'auto' : 'smooth' });

  function addBubble(text, sender) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender}`;
    bubble.textContent = text;
    messagesEl.appendChild(bubble);
    scrollToBottom();
  }

  function showTyping() {
    const typing = document.createElement('div');
    typing.className = 'chat-typing';
    typing.id = 'chat-typing-indicator';
    typing.innerHTML = '<span></span><span></span><span></span>';
    messagesEl.appendChild(typing);
    scrollToBottom();
  }

  function hideTyping() {
    document.getElementById('chat-typing-indicator')?.remove();
  }

  // Respuestas de ejemplo — sustituye handleUserMessage() por tu backend/LLM.
  const CANNED_REPLIES = ['chat.reply1', 'chat.reply2', 'chat.reply3'];
  let replyIndex = 0;

  function handleUserMessage() {
    showTyping();
    setTimeout(() => {
      hideTyping();
      addBubble(t(CANNED_REPLIES[replyIndex % CANNED_REPLIES.length]), 'bot');
      replyIndex += 1;
    }, 900 + Math.random() * 500);
  }

  // Los nanobots viajan con transform (en GPU) en vez de animar left/top.
  function spawnNanobots(originRect, targetRect, count = 18) {
    if (prefersReducedMotion || !nanobotsContainer) return;
    nanobotsContainer.textContent = '';
    const originX = originRect.left + originRect.width / 2;
    const originY = originRect.top + originRect.height / 2;

    for (let i = 0; i < count; i++) {
      const bot = document.createElement('span');
      bot.className = 'nanobot';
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

      requestAnimationFrame(() => requestAnimationFrame(() => {
        bot.style.transform = `translate3d(${tx - originX}px, ${ty - originY}px, 0)`;
        bot.style.opacity = '1';
      }));
    }
    setTimeout(() => { nanobotsContainer.textContent = ''; }, 700);
  }

  function openChat() {
    clearTimeout(closeTimeout);
    chatWindow.classList.remove('hidden', 'closing');

    const originRect = toggleBtn.getBoundingClientRect();
    chatWindow.style.visibility = 'hidden';
    const targetRect = chatWindow.getBoundingClientRect();
    chatWindow.style.visibility = '';

    spawnNanobots(originRect, targetRect);
    requestAnimationFrame(() => chatWindow.classList.add('open'));

    toggleBtn.setAttribute('aria-expanded', 'true');
    toggleBtn.classList.add('is-open');
    chatWindow.setAttribute('aria-hidden', 'false');
    isOpen = true;

    if (!messagesEl.children.length) {
      addBubble(t('chat.greeting'), 'bot');
    }
    setTimeout(() => input.focus({ preventScroll: true }), 200);
  }

  function closeChat() {
    chatWindow.classList.remove('open');
    chatWindow.classList.add('closing');
    toggleBtn.setAttribute('aria-expanded', 'false');
    toggleBtn.classList.remove('is-open');
    chatWindow.setAttribute('aria-hidden', 'true');
    isOpen = false;

    closeTimeout = setTimeout(() => {
      chatWindow.classList.remove('closing');
      chatWindow.classList.add('hidden');
    }, prefersReducedMotion ? 0 : 420);
  }

  toggleBtn.addEventListener('click', () => (isOpen ? closeChat() : openChat()));
  if (minimizeBtn) minimizeBtn.addEventListener('click', closeChat);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) closeChat();
  });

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
   8. SMOOTH SCROLLING — Lenis
   ========================================================= */
function initSmoothScroll() {
  if (prefersReducedMotion) return null;

  // lerp en vez de duración fija: el scroll sigue a la rueda de forma
  // continua y se puede interrumpir en cualquier momento sin saltos.
  const lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const hash = link.getAttribute('href');
      if (!hash || hash.length <= 1) return;
      const target = document.querySelector(hash);
      if (!target) return;
      e.preventDefault();
      if (window.__closeMobileMenu) window.__closeMobileMenu();
      lenis.scrollTo(target, {
        offset: hash === '#top' ? 0 : -72,
        duration: 1.3,
        easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
      });
    });
  });

  return lenis;
}

/* =========================================================
   9. IDIOMAS, MENÚ MÓVIL Y PISTAS DEL GLOBO
   ========================================================= */
function renderGlobeHints() {
  const touch = isCoarse || !canHover;
  document.querySelectorAll('[data-globe-hint]').forEach((el) => {
    const kind = el.dataset.globeHint; // drag | click
    el.innerHTML = t(`globe.hint.${kind}${touch ? 'Touch' : ''}`);
  });
}

function initLanguageSwitch() {
  document.querySelectorAll('[data-lang-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.langBtn));
  });
}

function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const menu = document.getElementById('mobile-menu');
  const header = document.getElementById('site-header');
  if (!toggle || !menu) return;

  let open = false;
  function setOpen(next) {
    open = next;
    toggle.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-hidden', String(!open));
    menu.classList.toggle('is-open', open);
    header?.classList.toggle('menu-open', open);
  }
  window.__closeMobileMenu = () => open && setOpen(false);

  toggle.addEventListener('click', () => setOpen(!open));
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) setOpen(false); });
  window.matchMedia('(min-width: 768px)').addEventListener('change', (e) => { if (e.matches) setOpen(false); });
}

/* =========================================================
   10. CURSOR — un tardígrado pequeño que camina tras el ratón
   ========================================================= */
const TARDIGRADE_SVG = `
<svg viewBox="0 0 64 40" width="44" height="28" aria-hidden="true">
  <g class="tc-legs" stroke="#3bff8c" stroke-width="3.2" stroke-linecap="round" fill="none">
    <path class="tc-leg tc-a" d="M18 12 L15 4" />
    <path class="tc-leg tc-b" d="M28 11 L27 3" />
    <path class="tc-leg tc-a" d="M38 11 L39 3" />
    <path class="tc-leg tc-b" d="M47 13 L51 6" />
    <path class="tc-leg tc-b" d="M18 28 L15 36" />
    <path class="tc-leg tc-a" d="M28 29 L27 37" />
    <path class="tc-leg tc-b" d="M38 29 L39 37" />
    <path class="tc-leg tc-a" d="M47 27 L51 34" />
  </g>
  <path d="M10 20 C10 11 20 8 32 8 C45 8 56 12 58 20 C56 28 45 32 32 32 C20 32 10 29 10 20 Z"
        fill="#0d2618" stroke="#3bff8c" stroke-width="2" />
  <path d="M22 10 C20 16 20 24 22 30 M32 8.5 C30 15 30 25 32 31.5 M42 9.5 C40 16 40 24 42 30.5"
        stroke="#3bff8c" stroke-opacity="0.45" stroke-width="1.4" fill="none" />
  <circle cx="53" cy="17" r="1.6" fill="#b8ffd6" />
  <circle cx="53" cy="23" r="1.6" fill="#b8ffd6" />
  <circle cx="59" cy="20" r="1.4" fill="#3bff8c" />
</svg>`;

function initTardigradeCursor() {
  if (!canHover || prefersReducedMotion) return;

  const dot = document.createElement('div');
  dot.className = 'tc-dot';
  const critter = document.createElement('div');
  critter.className = 'tc-critter';
  critter.innerHTML = TARDIGRADE_SVG;
  document.body.append(critter, dot);
  document.documentElement.classList.add('has-tardi-cursor');

  const INTERACTIVE = 'a, button, [role="button"], label, select, summary, .lang-btn';
  const TEXT_INPUT = 'input:not([type="checkbox"]):not([type="radio"]):not([type="file"]), textarea';

  const target = { x: -100, y: -100 };
  const pos = { x: -100, y: -100 };
  let angle = 0;
  let visible = false;
  let hovering = false;
  let walking = false;

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    target.x = e.clientX;
    target.y = e.clientY;
    dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    if (!visible) {
      visible = true;
      pos.x = target.x - 30;
      pos.y = target.y;
      document.documentElement.classList.add('tc-visible');
    }
    const el = e.target instanceof Element ? e.target : null;
    const over = !!el && (el.closest(INTERACTIVE) || el.style?.cursor === 'pointer');
    if (over !== hovering) {
      hovering = over;
      critter.classList.toggle('is-hover', hovering);
      dot.classList.toggle('is-hover', hovering);
    }
    const typing = !!el && !!el.closest(TEXT_INPUT);
    document.documentElement.classList.toggle('tc-typing', typing);
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    visible = false;
    document.documentElement.classList.remove('tc-visible');
  });
  window.addEventListener('pointerdown', () => critter.classList.add('is-press'), { passive: true });
  window.addEventListener('pointerup', () => critter.classList.remove('is-press'), { passive: true });

  // Camina hacia el punto, sin pisarlo: se queda a unos px detrás del cursor.
  const FOLLOW_GAP = 26;
  onFrame(() => {
    if (!visible) return;
    const dx = target.x - pos.x;
    const dy = target.y - pos.y;
    const dist = Math.hypot(dx, dy);
    const moving = dist > FOLLOW_GAP + 1.5;
    if (moving) {
      const step = (dist - FOLLOW_GAP) * 0.16;
      pos.x += (dx / dist) * step;
      pos.y += (dy / dist) * step;
      const targetAngle = Math.atan2(dy, dx);
      let diff = targetAngle - angle;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      angle += diff * 0.2;
    }
    if (moving !== walking) {
      walking = moving;
      critter.classList.toggle('is-walking', walking);
    }
    critter.style.transform =
      `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0) rotate(${angle.toFixed(3)}rad)`;
  });
}

/* =========================================================
   INIT
   ========================================================= */
document.getElementById('year').textContent = new Date().getFullYear();

applyTranslations();
renderGlobeHints();
onLangChange(() => {
  renderTerminal();
  refreshCounts();
  renderGlobeHints();
});

initLoader();
lenisInstance = initSmoothScroll();
startMainLoop(lenisInstance);
initScrollReveal();
initScrollEffects(lenisInstance);
initHeroScene();
initGlobeScene();
initPinModal();
initMicroInteractions();
initDropzone();
initCollaboratorForm();
initChatWidget();
initLanguageSwitch();
initMobileMenu();
initTardigradeCursor();
