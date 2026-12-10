/**
 * Spinning 3D Earth (Three.js): dotted continents, a lime atmosphere,
 * light-beam pins on each country and travelling arcs between them.
 */
import * as THREE from 'three';
import { SITE_CONFIG } from '../config/site.config.js';
import { esc } from '../core/dom.js';
import { clamp, lerp, prefersReducedMotion, watchVisibility } from '../core/motion.js';
import { resolveImage } from '../services/cloudinary.js';

const RADIUS = 1;
const DOT_COUNT = 13000;
const CAMERA_Z = 4.2;
const LIME = new THREE.Color('#c6f432');
const DOT = new THREE.Color('#e9e7e2');
const UP = new THREE.Vector3(0, 1, 0);

/* ── Geometry helpers ── */

export function latLonToVector(lat, lon, radius = RADIUS) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

function loadImageData(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 512;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(ctx.getImageData(0, 0, canvas.width, canvas.height));
    };
    image.onerror = reject;
    image.src = url;
  });
}

function glowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.18, 'rgba(230,255,160,0.95)');
  gradient.addColorStop(0.45, 'rgba(198,244,50,0.35)');
  gradient.addColorStop(1, 'rgba(198,244,50,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ── Scene parts ── */

function createCore() {
  return new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS * 0.985, 96, 96),
    new THREE.ShaderMaterial({
      uniforms: { uBase: { value: new THREE.Color('#060606') }, uRim: { value: LIME.clone().multiplyScalar(0.28) } },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vView = normalize(-mv.xyz);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uBase;
        uniform vec3 uRim;
        varying vec3 vNormal;
        varying vec3 vView;
        void main() {
          float rim = pow(1.0 - max(dot(vNormal, vView), 0.0), 2.6);
          gl_FragColor = vec4(mix(uBase, uRim, rim), 1.0);
        }`,
    }),
  );
}

function createAtmosphere() {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS, 64, 64),
    new THREE.ShaderMaterial({
      uniforms: { uColor: { value: LIME } },
      vertexShader: /* glsl */ `
        varying vec3 vNormal;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec3 vNormal;
        void main() {
          float intensity = pow(0.62 - dot(vNormal, vec3(0.0, 0.0, 1.0)), 3.2);
          gl_FragColor = vec4(uColor, 1.0) * intensity * 0.55;
        }`,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    }),
  );
  mesh.scale.setScalar(1.17);
  return mesh;
}

/** Fibonacci-sphere dots, kept only where the mask shows land. */
function createLandDots(imageData, pixelRatio) {
  const positions = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < DOT_COUNT; i += 1) {
    const y = 1 - (i / (DOT_COUNT - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const x = Math.cos(theta) * r;
    const z = Math.sin(theta) * r;

    if (imageData) {
      const lat = THREE.MathUtils.radToDeg(Math.asin(y));
      const lon = THREE.MathUtils.radToDeg(Math.atan2(z, -x)) - 180;
      const u = (((lon + 180) % 360) + 360) % 360 / 360;
      const v = (90 - lat) / 180;
      const px = Math.min(imageData.width - 1, Math.floor(u * imageData.width));
      const py = Math.min(imageData.height - 1, Math.floor(v * imageData.height));
      const isWater = imageData.data[(py * imageData.width + px) * 4] > 128;
      if (isWater) continue;
    }
    positions.push(x * RADIUS, y * RADIUS, z * RADIUS);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: DOT },
      uSize: { value: imageData ? 3.1 : 2.2 },
      uPixelRatio: { value: pixelRatio },
      uOpacity: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uSize;
      uniform float uPixelRatio;
      varying float vFacing;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normalize(position));
        vFacing = dot(n, normalize(-mv.xyz));
        gl_PointSize = uSize * uPixelRatio * (${CAMERA_Z.toFixed(1)} / -mv.z);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      varying float vFacing;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        if (d > 0.5) discard;
        float edge = smoothstep(0.5, 0.15, d);
        float light = smoothstep(-0.05, 0.85, vFacing);
        gl_FragColor = vec4(uColor * (0.4 + 0.6 * light), edge * uOpacity * (0.2 + 0.8 * light));
      }`,
    transparent: true,
    depthWrite: false,
  });

  return new THREE.Points(geometry, material);
}

function createPin({ lat, lon }, texture) {
  const normal = latLonToVector(lat, lon).normalize();
  const pin = new THREE.Group();
  pin.position.copy(normal).multiplyScalar(RADIUS);
  pin.quaternion.setFromUnitVectors(UP, normal);

  const additive = { color: LIME, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const beamHeight = 0.26;

  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0022, 0.006, beamHeight, 8, 1, true),
    new THREE.MeshBasicMaterial({ ...additive, opacity: 0.9 }),
  );
  beam.position.y = beamHeight / 2;

  const head = new THREE.Sprite(new THREE.SpriteMaterial({ ...additive, map: texture, color: 0xffffff }));
  head.scale.setScalar(0.14);
  head.position.y = beamHeight;

  const base = new THREE.Sprite(new THREE.SpriteMaterial({ ...additive, map: texture, color: 0xffffff }));
  base.scale.setScalar(0.09);
  base.position.y = 0.004;

  const rings = [0, 0.5].map((phase) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.03, 0.036, 48),
      new THREE.MeshBasicMaterial({ ...additive, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.003;
    ring.userData.phase = phase;
    return ring;
  });

  pin.add(beam, head, base, ...rings);
  pin.userData = { head, rings, anchor: new THREE.Vector3(0, beamHeight + 0.02, 0) };
  return pin;
}

function createArc(from, to, offset) {
  const start = latLonToVector(from.lat, from.lon);
  const end = latLonToVector(to.lat, to.lon);
  const lift = 1 + start.distanceTo(end) * 0.32;
  const mid = start.clone().add(end).normalize().multiplyScalar(RADIUS * lift);
  const points = new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(120);

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  geometry.setAttribute('aT', new THREE.Float32BufferAttribute(points.map((_, i) => i / (points.length - 1)), 1));

  return new THREE.Line(
    geometry,
    new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uOffset: { value: offset }, uColor: { value: LIME } },
      vertexShader: /* glsl */ `
        attribute float aT;
        varying float vT;
        void main() {
          vT = aT;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uOffset;
        uniform vec3 uColor;
        varying float vT;
        void main() {
          float head = fract(uTime * 0.22 + uOffset) * 1.4 - 0.2;
          float d = head - vT;
          float trail = d > 0.0 && d < 0.3 ? 1.0 - d / 0.3 : 0.0;
          gl_FragColor = vec4(uColor, 0.1 + trail * 0.9);
        }`,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
}

/* ── Public entry ── */

export async function initGlobe(container, { counts }) {
  const host = container.querySelector('[data-globe-canvas]');
  const labelLayer = container.querySelector('[data-globe-labels]');
  if (!supportsWebGL()) {
    container.classList.add('is-fallback');
    return;
  }

  const { countries, globe: settings } = SITE_CONFIG;
  const reduced = prefersReducedMotion();

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  // Capped resolution: looks the same on sharp screens, far less GPU work.
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  host.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, CAMERA_Z);

  const tilt = new THREE.Group();
  tilt.rotation.set(0.22, 0, -0.08);
  const earth = new THREE.Group();
  earth.rotation.y = -1.2;
  tilt.add(earth);
  scene.add(tilt, createAtmosphere());
  earth.add(createCore());

  // Pins and labels
  const texture = glowTexture();
  const pins = countries.map((country) => {
    const pin = createPin(country, texture);
    earth.add(pin);
    const label = document.createElement('span');
    label.className = 'globe__label';
    label.innerHTML = `${esc(country.label)} <b>${counts[country.id] ?? 0}</b>`;
    labelLayer.append(label);
    return { pin, label, drawn: { x: null, y: null, opacity: null } };
  });

  // Arcs between countries
  const arcs = countries.map((country, i) => createArc(country, countries[(i + 1) % countries.length], i / countries.length));
  earth.add(...arcs);

  // Land dots (fade in once the mask is ready)
  let dots = null;
  const maskImage = resolveImage({ ...settings.landMask, preset: 'texture' });
  loadImageData(maskImage?.src)
    .catch((error) => {
      console.warn('[globe] Land mask unavailable, showing a dotted sphere.', error);
      return null;
    })
    .then((imageData) => {
      dots = createLandDots(imageData, renderer.getPixelRatio());
      earth.add(dots);
    });

  // Sizing
  let width = 0;
  let height = 0;
  const resize = () => {
    width = host.clientWidth;
    height = host.clientHeight;
    renderer.setSize(width, height, false);
    camera.aspect = width / height || 1;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(host);
  resize();

  // Drag to spin + gentle pointer tilt
  let dragging = false;
  let lastX = 0;
  let spinVelocity = 0;
  let tiltTarget = 0;
  host.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    host.setPointerCapture(event.pointerId);
  });
  host.addEventListener('pointermove', (event) => {
    const rect = host.getBoundingClientRect();
    tiltTarget = ((event.clientY - rect.top) / rect.height - 0.5) * 0.3;
    if (!dragging) return;
    spinVelocity = (event.clientX - lastX) * 0.005;
    earth.rotation.y += spinVelocity;
    lastX = event.clientX;
  });
  const endDrag = () => { dragging = false; };
  host.addEventListener('pointerup', endDrag);
  host.addEventListener('pointercancel', endDrag);
  host.addEventListener('pointerleave', () => { tiltTarget = 0; });

  // Label projection (reused vectors, no per-frame allocation)
  const world = new THREE.Vector3();
  const outward = new THREE.Vector3();
  const toCamera = new THREE.Vector3();
  const updateLabels = () => {
    for (const { pin, label, drawn } of pins) {
      pin.localToWorld(world.copy(pin.userData.anchor));
      const facing = outward.copy(world).normalize().dot(toCamera.copy(camera.position).sub(world).normalize());
      world.project(camera);
      const x = Math.round((world.x * 0.5 + 0.5) * width);
      const y = Math.round((-world.y * 0.5 + 0.5) * height);
      const opacity = clamp((facing - 0.1) * 4, 0, 1).toFixed(2);
      // Only touch the DOM when something visibly changed.
      if (x !== drawn.x || y !== drawn.y) {
        drawn.x = x;
        drawn.y = y;
        label.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -140%)`;
      }
      if (opacity !== drawn.opacity) {
        drawn.opacity = opacity;
        label.style.opacity = opacity;
      }
    }
  };

  // Animation loop (runs only while the globe is on screen)
  const clock = new THREE.Clock();
  let elapsed = 0;
  let lastScroll = window.scrollY;
  const tick = () => {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;
    // Scrolling gives the Earth an extra turn.
    const scrolled = window.scrollY - lastScroll;
    lastScroll = window.scrollY;

    if (!dragging) {
      spinVelocity *= 0.95;
      earth.rotation.y += (reduced ? 0 : settings.spinSpeed * dt + scrolled * 0.0025) + spinVelocity;
    }
    tilt.rotation.x = lerp(tilt.rotation.x, 0.22 + tiltTarget, 0.05);

    for (const { pin } of pins) {
      for (const ring of pin.userData.rings) {
        const t = (elapsed * 0.55 + ring.userData.phase) % 1;
        ring.scale.setScalar(1 + t * 3.4);
        ring.material.opacity = (1 - t) * 0.85;
      }
      pin.userData.head.material.opacity = 0.75 + Math.sin(elapsed * 3) * 0.25;
    }
    arcs.forEach((arc) => { arc.material.uniforms.uTime.value = elapsed; });
    if (dots && dots.material.uniforms.uOpacity.value < 1) {
      dots.material.uniforms.uOpacity.value = Math.min(1, dots.material.uniforms.uOpacity.value + dt * 0.8);
    }

    renderer.render(scene, camera);
    updateLabels();
  };

  watchVisibility(container, (visible) => {
    if (visible) clock.getDelta();
    renderer.setAnimationLoop(visible ? tick : null);
  });
}
