import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { CountyFiscalRecord } from '../data/countyOagData';
import { KENYA_COUNTY_PATHS, type CountyMapPath } from '../data/kenyaMapPaths';

export type HeightMetric = 'rate' | 'kes';
export type LegendFilter =
  | 'all'
  | 'exceeded'
  | 'mid_high'
  | 'mid_low'
  | 'deep'
  | 'not_submitted';

export interface AuditSweepTick {
  active: boolean;
  phase: 'exceeded' | 'shortfall' | 'not_submitted' | 'done';
  revealed: number;
}

export interface LandmarkMaterials {
  paper: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  terracotta: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
  obsidian: THREE.MeshStandardMaterial;
  verdigris: THREE.MeshStandardMaterial;
}

export interface ProjectedPin {
  code: string;
  x: number;
  y: number;
  role: 'selected' | 'compareA' | 'compareB' | 'hovered';
  visible: boolean;
}

export interface ProjectedArcPeak {
  x: number;
  y: number;
  visible: boolean;
}

export interface CountiesSceneCallbacks {
  onSelectCounty: (code: string | null, shiftKey?: boolean) => void;
  onHoverCounty: (code: string | null) => void;
  onContextLost: () => void;
  onPerformanceFallback?: () => void;
  onProjectedPins?: (pins: ProjectedPin[]) => void;
  onProjectedArcPeak?: (peak: ProjectedArcPeak | null) => void;
  onAuditSweepTick?: (tick: AuditSweepTick) => void;
}

export interface CountiesSceneController {
  updateState: (params: {
    selectedCode: string | null;
    compareA: string | null;
    compareB: string | null;
    compareArmed: boolean;
    heightMetric: HeightMetric;
    legendFilter: LegendFilter;
    focusCamera?: boolean;
    theme?: 'light' | 'dark';
  }) => void;
  replayAuditWave: () => void;
  zoomBy: (factor: number) => void;
  resetView: () => void;
  dispose: () => void;
}

// Projection from geoBoundaries viewBox (0..420, 0..526) into world XZ
const SCALE = 0.022;
const CENTER_X = 210;
const CENTER_Y = 263;

// Locked convenient 3/4 editorial viewing direction
const LOCKED_CAM_DIR = new THREE.Vector3(0.16, 0.84, 0.88).normalize();
const WORLD_UP = new THREE.Vector3(0, 1, 0);

// Archival broadside palette tuned for the warm #F4F0E8 vellum surface
const BRASS_HEX = 0xb89248;
const TERRACOTTA_HEX = 0x99301a;
const VERDIGRIS_SELECT_HEX = 0x0a6c74;
const FOREST_HEX = 0x2a6946;
const LIMESTONE_HEX = 0xddcaa7;
const OCHRE_HEX = 0xb6783b;
const DEEP_CLAY_HEX = 0x8f301c;
const UNSUBMITTED_HEX = 0xc9c3b8;
const SPOTLIGHT_DIM_HEX = 0xcbc4b7;
const FILTER_MUTED_HEX = 0xe7e1d6;
const SPOTLIGHT_DIM_DARK_HEX = 0x2c323c;
const FILTER_MUTED_DARK_HEX = 0x1e2229;

// Balanced sqrt scale reference (Nairobi actual ~10.56B, budgeted ~18.28B)
const MAX_KES_REF = 10_560_000_000;

// Pre-allocated scratch math helpers (zero GC in render loop)
const _tmpColor = new THREE.Color();
const _targetColor = new THREE.Color();
const _sideColor = new THREE.Color();
const _projVec = new THREE.Vector3();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _midVec = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function toWorldXZ(x: number, y: number): [number, number] {
  return [(x - CENTER_X) * SCALE, (y - CENTER_Y) * SCALE];
}

function toShapeVec(sx: number, sy: number): THREE.Vector2 {
  const [wx, wz] = toWorldXZ(sx, sy);
  return new THREE.Vector2(wx, -wz);
}

export function getCountyBucket(record: CountyFiscalRecord | undefined): Exclude<LegendFilter, 'all'> {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 'not_submitted';
  }
  if (record.collectionPct >= 100) return 'exceeded';
  if (record.collectionPct >= 80) return 'mid_high';
  if (record.collectionPct >= 60) return 'mid_low';
  return 'deep';
}

function getRateHeight(record: CountyFiscalRecord | undefined): number {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 0.14;
  }
  const pct = Math.max(20, Math.min(130, record.collectionPct));
  return 0.22 + ((pct - 20) / 110) * 0.72;
}

function getKesHeight(kesAmount: number | null | undefined): number {
  if (!kesAmount || kesAmount <= 0) return 0.12;
  const norm = Math.sqrt(kesAmount / MAX_KES_REF);
  return 0.16 + norm * 1.56;
}

function getTargetHeightForMetric(
  record: CountyFiscalRecord | undefined,
  metric: HeightMetric,
): number {
  if (metric === 'kes') {
    if (!record || record.oagStatus === 'not_submitted') return 0.12;
    return Math.min(1.85, getKesHeight(record.actualOsrKes));
  }
  return getRateHeight(record);
}

function getCountyBaseHex(record: CountyFiscalRecord | undefined): number {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return UNSUBMITTED_HEX;
  }
  if (record.collectionPct >= 100) return FOREST_HEX;
  if (record.collectionPct >= 80) return LIMESTONE_HEX;
  if (record.collectionPct >= 60) return OCHRE_HEX;
  return DEEP_CLAY_HEX;
}

/** Procedural diagonal hatch texture for unsubmitted audits (Isiolo 011) */
function createHatchTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d3cdc2';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#48505e';
    ctx.lineWidth = 10;
    for (let i = -size; i < size * 2; i += 28) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + size, size);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(0.65, 0.65);
  tex.anisotropy = maxAniso;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Subtle matte ceramic/plaster bump map (linear data space) */
function createCeramicBumpTexture(maxAniso: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);
    let seed = 9187;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 2000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const v = Math.floor(106 + rand() * 44);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.6, 1.6);
  tex.anisotropy = maxAniso;
  return tex;
}

function parseCountyShapes(d: string): THREE.Shape[] {
  const shapes: THREE.Shape[] = [];
  const subpaths = d.split(/[Mm]/).filter((s) => s.trim().length > 0);
  for (const sub of subpaths) {
    const cleaned = sub.replace(/[Zz]/g, ' ').trim();
    const nums = cleaned.match(/-?\d+(?:\.\d+)?/g);
    if (!nums || nums.length < 6) continue;
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i < nums.length - 1; i += 2) {
      const sx = Number(nums[i]);
      const sy = Number(nums[i + 1]);
      if (!Number.isFinite(sx) || !Number.isFinite(sy)) continue;
      pts.push(toShapeVec(sx, sy));
    }
    if (pts.length < 3) continue;
    shapes.push(new THREE.Shape(pts));
  }
  return shapes;
}

function addCrispEdges(
  parent: THREE.Object3D,
  mesh: THREE.Mesh,
  mat: THREE.LineBasicMaterial,
  threshold = 32,
): void {
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, threshold), mat);
  edges.position.copy(mesh.position);
  edges.rotation.copy(mesh.rotation);
  edges.scale.copy(mesh.scale);
  parent.add(edges);
}

function disposeLandmarkGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
    }
  });
}

/** Composite multi-part architectural landmarks with ink-line edges */
function createCountyLandmark(code: string, m: LandmarkMaterials): THREE.Group {
  const g = new THREE.Group();

  const baseCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.36, 0.055, 20),
    m.obsidian,
  );
  baseCollar.position.y = 0.0275;
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.045, 20), m.brass);
  pad.position.y = 0.065;
  g.add(baseCollar, pad);

  if (code === '047') {
    const podium = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.46), m.paper);
    podium.position.y = 0.15;
    addCrispEdges(g, podium, m.inkLine);

    const amphitheater = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.16, 0.14, 16),
      m.obsidian,
    );
    amphitheater.position.set(-0.08, 0.15, 0.08);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.96, 18), m.paper);
    shaft.position.y = 0.65;
    addCrispEdges(g, shaft, m.inkLine, 40);

    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.018, 6, 18), m.brass);
    ringA.rotation.x = Math.PI / 2;
    ringA.position.y = 0.45;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 6, 18), m.brass);
    ringB.rotation.x = Math.PI / 2;
    ringB.position.y = 0.78;

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.12, 0.12, 18), m.brass);
    collar.position.y = 1.13;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.23, 0.055, 18), m.terracotta);
    crown.position.y = 1.21;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.024, 0.34, 8), m.brass);
    spire.position.y = 1.4;
    g.add(podium, amphitheater, shaft, ringA, ringB, collar, crown, spire);
  } else if (code === '001') {
    const road = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.26), m.obsidian);
    road.position.y = 0.095;
    g.add(road);
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.28, 0.08, 0),
        new THREE.Vector3(side * 0.2, 0.5, 0),
        new THREE.Vector3(side * 0.01, 0.88, 0),
      ]);
      const tusk = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.048, 10, false), m.paper);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, 0.09, 12), m.brass);
      collar.position.set(side * 0.27, 0.11, 0);
      const midBand = new THREE.Mesh(new THREE.TorusGeometry(0.054, 0.012, 6, 12), m.brass);
      midBand.position.set(side * 0.2, 0.49, 0);
      midBand.rotation.x = Math.PI / 2;
      g.add(tusk, collar, midBand);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.08), m.terracotta);
    cross.position.y = 0.85;
    addCrispEdges(g, cross, m.inkLine);
    g.add(cross);
  } else if (code === '019') {
    const ridge = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.42, 7), m.obsidian);
    ridge.position.set(0, 0.29, 0);
    const peakA = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.96, 6), m.terracotta);
    peakA.position.set(-0.04, 0.56, 0.02);
    addCrispEdges(g, peakA, m.inkLine);
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.3, 6), m.paper);
    snowCap.position.set(-0.04, 0.92, 0.02);
    const peakB = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.72, 5), m.paper);
    peakB.position.set(0.14, 0.44, -0.04);
    addCrispEdges(g, peakB, m.inkLine);
    const brassCap = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.2, 5), m.brass);
    brassCap.position.set(0.14, 0.74, -0.04);
    g.add(ridge, peakA, snowCap, peakB, brassCap);
  } else if (code === '005') {
    const wake = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.03, 18), m.verdigris);
    wake.position.y = 0.095;
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.15), m.terracotta);
    hull.position.y = 0.16;
    addCrispEdges(g, hull, m.inkLine);
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.025, 0.13), m.brass);
    deck.position.y = 0.22;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.022, 0.82, 8), m.brass);
    mast.position.set(-0.05, 0.62, 0);
    const sailShape = new THREE.Shape([
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.42, 0.14),
      new THREE.Vector2(0.02, 0.76),
    ]);
    const sail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sailShape, { depth: 0.022, bevelEnabled: false }),
      m.paper,
    );
    sail.position.set(-0.04, 0.26, -0.011);
    addCrispEdges(g, sail, m.inkLine);
    g.add(wake, hull, deck, mast, sail);
  } else if (code === '042') {
    const waterPad = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.035, 0.3), m.verdigris);
    waterPad.position.y = 0.095;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.18), m.paper);
    deck.position.y = 0.2;
    addCrispEdges(g, deck, m.inkLine);
    for (const x of [-0.18, 0.18]) {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.16, 8), m.brass);
      piling.position.set(x, 0.12, 0);
      g.add(piling);
    }
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.088, 0.56, 10), m.paper);
    beacon.position.set(0.12, 0.51, 0);
    addCrispEdges(g, beacon, m.inkLine);
    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.08, 0.045, 10), m.brass);
    gallery.position.set(0.12, 0.8, 0);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), m.terracotta);
    lantern.position.set(0.12, 0.88, 0);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.09, 10), m.obsidian);
    roof.position.set(0.12, 0.98, 0);
    g.add(waterPad, deck, beacon, gallery, lantern, roof);
  } else if (code === '032') {
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.065, 10, 24), m.paper);
    outer.rotation.x = Math.PI / 2;
    outer.position.y = 0.16;
    const mid = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.05, 8, 22), m.terracotta);
    mid.rotation.x = Math.PI / 2;
    mid.position.y = 0.27;
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 8, 20), m.brass);
    innerRim.rotation.x = Math.PI / 2;
    innerRim.position.y = 0.34;
    const lake = new THREE.Mesh(new THREE.CylinderGeometry(0.098, 0.098, 0.04, 18), m.verdigris);
    lake.position.y = 0.29;
    g.add(outer, mid, innerRim, lake);
  } else if (code === '027') {
    const step = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.24), m.obsidian);
    step.position.y = 0.12;
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.1), m.paper);
    left.position.set(-0.16, 0.46, 0);
    addCrispEdges(g, left, m.inkLine);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.1), m.paper);
    right.position.set(0.16, 0.46, 0);
    addCrispEdges(g, right, m.inkLine);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.14), m.terracotta);
    lintel.position.y = 0.81;
    addCrispEdges(g, lintel, m.inkLine);
    const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.12), m.brass);
    plinthCap.position.y = 0.9;
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.072, 0.24, 6), m.brass);
    finial.position.y = 1.04;
    g.add(step, left, right, lintel, plinthCap, finial);
  } else if (code === '023') {
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.14, 0.36), m.paper);
    s1.position.y = 0.15;
    addCrispEdges(g, s1, m.inkLine);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.26), m.terracotta);
    s2.position.y = 0.29;
    addCrispEdges(g, s2, m.inkLine);
    const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.085, 0.64, 4), m.brass);
    obelisk.position.y = 0.67;
    obelisk.rotation.y = Math.PI / 4;
    const apex = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.14, 4), m.paper);
    apex.position.y = 1.06;
    apex.rotation.y = Math.PI / 4;
    g.add(s1, s2, obelisk, apex);
  } else {
    const lathePts = [
      new THREE.Vector2(0.0, 0.08),
      new THREE.Vector2(0.14, 0.08),
      new THREE.Vector2(0.11, 0.14),
      new THREE.Vector2(0.036, 0.19),
      new THREE.Vector2(0.028, 0.56),
      new THREE.Vector2(0.068, 0.62),
      new THREE.Vector2(0.03, 0.67),
      new THREE.Vector2(0.0, 0.67),
    ];
    const body = new THREE.Mesh(new THREE.LatheGeometry(lathePts, 16), m.brass);
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), m.terracotta);
    crown.position.y = 0.78;
    addCrispEdges(g, crown, m.inkLine, 20);
    g.add(body, crown);
  }

  g.traverse((o) => {
    o.userData.countyCode = code;
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return g;
}

const FLAGSHIP_CODES = new Set(['047', '001', '019', '005', '042', '032', '027', '023']);

export function mountCountiesScene3D(
  container: HTMLElement,
  records: CountyFiscalRecord[],
  callbacks: CountiesSceneCallbacks,
): CountiesSceneController {
  const isSoftwareGl = (() => {
    try {
      const probe = document.createElement('canvas');
      const gl = probe.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      return true;
    }
  })();

  const width = Math.max(240, container.clientWidth || 360);
  const height = Math.max(280, container.clientHeight || 380);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
    alpha: true,
  });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'pan-y';
  renderer.domElement.style.cursor = 'default';
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const maxAniso = isSoftwareGl ? 1 : Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const onContextLostEvent = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLostEvent);

  const scene = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);

  const hemi = new THREE.HemisphereLight(0xfefcf7, 0xcab89d, 1.08);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff0d6, 2.15);
  keyLight.position.set(8.5, 13.5, 6.2);
  keyLight.castShadow = !isSoftwareGl;
  if (keyLight.castShadow) {
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 36;
    const d = 8.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.02;
    keyLight.shadow.radius = 2.6;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd9e8f2, 0.72);
  rimLight.position.set(-9.5, 7.0, -8.5);
  scene.add(rimLight);

  const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.22 });
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), shadowFloorMat);
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -0.015;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  const hatchTex = createHatchTexture(maxAniso);
  const ceramicBump = createCeramicBumpTexture(maxAniso);

  const sharedMaterials: LandmarkMaterials = {
    paper: new THREE.MeshStandardMaterial({ color: 0xfbf7ee, roughness: 0.72, metalness: 0.05 }),
    inkLine: new THREE.LineBasicMaterial({ color: 0x161412, transparent: true, opacity: 0.55 }),
    terracotta: new THREE.MeshStandardMaterial({
      color: TERRACOTTA_HEX,
      roughness: 0.52,
      metalness: 0.12,
    }),
    brass: new THREE.MeshStandardMaterial({ color: BRASS_HEX, roughness: 0.24, metalness: 0.9 }),
    obsidian: new THREE.MeshStandardMaterial({ color: 0x1c2026, roughness: 0.48, metalness: 0.28 }),
    verdigris: new THREE.MeshStandardMaterial({ color: 0x14656c, roughness: 0.28, metalness: 0.35 }),
  };

  let currentTheme: 'light' | 'dark' =
    typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark'
      ? 'dark'
      : 'light';

  const applySceneTheme = (theme: 'light' | 'dark') => {
    currentTheme = theme;
    if (theme === 'dark') {
      hemi.color.setHex(0xe8e0cf);
      hemi.groundColor.setHex(0x1b1e23);
      hemi.intensity = 0.85;
      keyLight.color.setHex(0xffe6bf);
      keyLight.intensity = 1.9;
      rimLight.color.setHex(0x88adc7);
      rimLight.intensity = 0.95;
      shadowFloorMat.opacity = 0.46;
      sharedMaterials.paper.color.setHex(0xd9cfb9);
      sharedMaterials.inkLine.color.setHex(0x0b0d10);
      sharedMaterials.inkLine.opacity = 0.72;
      sharedMaterials.obsidian.color.setHex(0x3a404c);
    } else {
      hemi.color.setHex(0xfefcf7);
      hemi.groundColor.setHex(0xcab89d);
      hemi.intensity = 1.08;
      keyLight.color.setHex(0xfff0d6);
      keyLight.intensity = 2.15;
      rimLight.color.setHex(0xd9e8f2);
      rimLight.intensity = 0.72;
      shadowFloorMat.opacity = 0.22;
      sharedMaterials.paper.color.setHex(0xfbf7ee);
      sharedMaterials.inkLine.color.setHex(0x161412);
      sharedMaterials.inkLine.opacity = 0.55;
      sharedMaterials.obsidian.color.setHex(0x1c2026);
    }
  };

  applySceneTheme(currentTheme);

  // Subtle Lake Turkana jade water sliver inside Kenya's northern border
  const turkCoords: Array<[number, number]> = [
    [117, 64],
    [124, 72],
    [128, 102],
    [134, 130],
    [141, 151],
    [136, 155],
    [124, 136],
    [116, 106],
    [112, 74],
  ];
  const turkShape = new THREE.Shape(turkCoords.map(([x, y]) => toShapeVec(x, y)));
  const turkGeo = new THREE.ExtrudeGeometry(turkShape, { depth: 0.08, bevelEnabled: false });
  turkGeo.rotateX(-Math.PI / 2);
  const turkMat = new THREE.MeshStandardMaterial({
    color: 0x13636a,
    roughness: 0.24,
    metalness: 0.22,
  });
  const turkMesh = new THREE.Mesh(turkGeo, turkMat);
  turkMesh.position.y = 0.02;
  turkMesh.receiveShadow = true;
  scene.add(turkMesh);

  const recordMap = new Map<string, CountyFiscalRecord>();
  for (const r of records) recordMap.set(r.code, r);

  interface CountyEntry {
    code: string;
    record: CountyFiscalRecord | undefined;
    bucket: Exclude<LegendFilter, 'all'>;
    pathMeta: CountyMapPath;
    shapes: THREE.Shape[];
    group: THREE.Group;
    bodyGroup: THREE.Group; // Scaled along Y for Rate <-> KES morph without distorting landmarks
    meshes: THREE.Mesh[];
    topMat: THREE.MeshStandardMaterial;
    sideMat: THREE.MeshStandardMaterial;
    edgeMat: THREE.LineBasicMaterial;
    edgeLines: THREE.LineSegments[];
    baseColor: number;
    baseHeight: number;
    currentHeight: number;
    targetHeight: number;
    currentY: number;
    targetY: number;
    landmark: THREE.Group | null;
    landmarkScale: number;
    landmarkTargetScale: number;
    pinDropOffset: number;
    pinDropVel: number;
    targetEmissive: number;
    currentEmissive: number;
    currentColor: THREE.Color;
    targetColor: THREE.Color;
    waveDelay: number;
  }

  const counties = new Map<string, CountyEntry>();
  const pickableMeshes: THREE.Mesh[] = [];
  const mapBounds = new THREE.Box3();
  const fitPts: Array<[number, number, number]> = [];

  for (const p of KENYA_COUNTY_PATHS) {
    const rec = recordMap.get(p.code);
    const bucket = getCountyBucket(rec);
    const baseHeight = getRateHeight(rec);
    const baseHex = getCountyBaseHex(rec);
    const shapes = parseCountyShapes(p.d);
    if (shapes.length === 0) continue;

    const cGroup = new THREE.Group();
    const bodyGroup = new THREE.Group();
    cGroup.add(bodyGroup);

    const isUnsubmitted = !rec || rec.oagStatus === 'not_submitted';

    const topMat = new THREE.MeshStandardMaterial({
      color: isUnsubmitted ? 0xffffff : baseHex,
      map: isUnsubmitted ? hatchTex : null,
      bumpMap: ceramicBump,
      bumpScale: 0.012,
      roughness: isUnsubmitted ? 0.84 : 0.64,
      metalness: 0.05,
      emissive: 0x000000,
      emissiveIntensity: 0,
    });
    const sideInitial = new THREE.Color(isUnsubmitted ? 0x626973 : baseHex).multiplyScalar(0.62);
    const sideMat = new THREE.MeshStandardMaterial({
      color: sideInitial,
      roughness: 0.72,
      metalness: 0.12,
      emissive: 0x000000,
      emissiveIntensity: 0,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x3b3123,
      transparent: true,
      opacity: 0.44,
    });

    const meshes: THREE.Mesh[] = [];
    const edgeLines: THREE.LineSegments[] = [];

    for (const shape of shapes) {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: baseHeight,
        bevelEnabled: true,
        bevelThickness: 0.022,
        bevelSize: 0.014,
        bevelSegments: 2,
      });
      geo.rotateX(-Math.PI / 2);

      const mesh = new THREE.Mesh(geo, [topMat, sideMat]);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = true;
      mesh.userData.countyCode = p.code;
      bodyGroup.add(mesh);
      meshes.push(mesh);
      pickableMeshes.push(mesh);

      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), edgeMat);
      bodyGroup.add(edges);
      edgeLines.push(edges);

      geo.computeBoundingBox();
      if (geo.boundingBox) mapBounds.union(geo.boundingBox);

      const shapePts = shape.getPoints(1);
      const step = Math.max(1, Math.floor(shapePts.length / 10));
      for (let i = 0; i < shapePts.length; i += step) {
        const sp = shapePts[i];
        fitPts.push([sp.x, 0, -sp.y]);
        fitPts.push([sp.x, baseHeight + 0.04, -sp.y]);
      }
    }

    // Landmark sits as sibling to bodyGroup so scaling bodyGroup.scale.y never stretches buildings
    const [ax, az] = toWorldXZ(p.cx, p.cy);
    let landmark: THREE.Group | null = null;
    if (FLAGSHIP_CODES.has(p.code)) {
      landmark = createCountyLandmark(p.code, sharedMaterials);
      landmark.position.set(ax, baseHeight + 0.022, az);
      landmark.scale.setScalar(0.42);
      cGroup.add(landmark);
    }

    // Compute rhythmic Audit Wave delay: Beat 1 exceeded, Beat 2 shortfall, Beat 3 Isiolo
    const southToNorth = THREE.MathUtils.clamp((520 - p.cy) / 510, 0, 1);
    const waveDelay =
      bucket === 'exceeded'
        ? southToNorth * 0.45
        : bucket === 'not_submitted'
          ? 1.75
          : 0.68 + southToNorth * 0.72;

    scene.add(cGroup);
    counties.set(p.code, {
      code: p.code,
      record: rec,
      bucket,
      pathMeta: p,
      shapes,
      group: cGroup,
      bodyGroup,
      meshes,
      topMat,
      sideMat,
      edgeMat,
      edgeLines,
      baseColor: baseHex,
      baseHeight,
      currentHeight: baseHeight,
      targetHeight: baseHeight,
      currentY: 0,
      targetY: 0,
      landmark,
      landmarkScale: landmark ? 1 : 0,
      landmarkTargetScale: landmark ? 1 : 0,
      pinDropOffset: 0,
      pinDropVel: 0,
      targetEmissive: 0,
      currentEmissive: 0,
      currentColor: new THREE.Color(isUnsubmitted ? 0xffffff : baseHex),
      targetColor: new THREE.Color(isUnsubmitted ? 0xffffff : baseHex),
      waveDelay,
    });
  }

  const mapCenter = new THREE.Vector3();
  mapBounds.getCenter(mapCenter);
  mapCenter.y = 0.25;

  const computeDefaultPose = (
    aspect: number,
    metric: HeightMetric,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
  ) => {
    outTarget.copy(mapCenter);
    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const tanHalfV = Math.tan(vFov / 2);
    const tanHalfH = tanHalfV * Math.max(0.45, aspect);

    _forward.copy(LOCKED_CAM_DIR).negate();
    _right.crossVectors(_forward, WORLD_UP).normalize();
    _up.crossVectors(_right, _forward).normalize();

    const pts = fitPts.length > 0 ? fitPts : [[mapCenter.x, 0, mapCenter.z] as [number, number, number]];

    let minR = Infinity;
    let maxR = -Infinity;
    let minU = Infinity;
    let maxU = -Infinity;
    for (const [px, py, pz] of pts) {
      const rx = px - mapCenter.x;
      const ry = py - mapCenter.y;
      const rz = pz - mapCenter.z;
      const r = rx * _right.x + ry * _right.y + rz * _right.z;
      const u = rx * _up.x + ry * _up.y + rz * _up.z;
      if (r < minR) minR = r;
      if (r > maxR) maxR = r;
      if (u < minU) minU = u;
      if (u > maxU) maxU = u;
    }
    const offsetR = (minR + maxR) * 0.5;
    const offsetU = (minU + maxU) * 0.5;
    outTarget.addScaledVector(_right, offsetR).addScaledVector(_up, offsetU);

    // Extra vertical headroom in KES mode so Nairobi's tower sits cleanly inside frame
    const padBase = aspect < 0.85 ? 0.90 : 0.92;
    const pad = metric === 'kes' ? padBase + 0.08 : padBase;
    let requiredDist = 4.6;
    for (const [px, py, pz] of pts) {
      const rx = px - outTarget.x;
      const ry = py - outTarget.y;
      const rz = pz - outTarget.z;
      const projR = Math.abs(rx * _right.x + ry * _right.y + rz * _right.z) * pad;
      const projU = Math.abs(rx * _up.x + ry * _up.y + rz * _up.z) * pad;
      const projD = rx * LOCKED_CAM_DIR.x + ry * LOCKED_CAM_DIR.y + rz * LOCKED_CAM_DIR.z;
      const dForH = projR / tanHalfH + projD;
      const dForV = projU / tanHalfV + projD;
      if (dForH > requiredDist) requiredDist = dForH;
      if (dForV > requiredDist) requiredDist = dForV;
    }

    // Subtle rightward screen nudge so the western border stays unclipped without zooming out
    outTarget.addScaledVector(_right, -0.34);
    outPos.copy(outTarget).addScaledVector(LOCKED_CAM_DIR, requiredDist * 0.98);
  };

  let stateRef = {
    selectedCode: null as string | null,
    compareA: null as string | null,
    compareB: null as string | null,
    compareArmed: false,
    heightMetric: 'rate' as HeightMetric,
    legendFilter: 'all' as LegendFilter,
  };

  const currentTarget = new THREE.Vector3();
  const defaultCamGoal = new THREE.Vector3();
  const defaultTargetGoal = new THREE.Vector3();
  computeDefaultPose(width / height, stateRef.heightMetric, defaultCamGoal, defaultTargetGoal);
  camera.position.copy(defaultCamGoal);
  currentTarget.copy(defaultTargetGoal);
  camera.lookAt(currentTarget);

  // Subtle brass selection halo & one-shot drop ripple (non-flagship counties only)
  const haloGeo = new THREE.RingGeometry(0.24, 0.31, 36);
  haloGeo.rotateX(-Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xb89248,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const selectionHalo = new THREE.Mesh(haloGeo, haloMat);
  selectionHalo.visible = false;
  scene.add(selectionHalo);

  const rippleGeo = new THREE.RingGeometry(0.16, 0.22, 32);
  rippleGeo.rotateX(-Math.PI / 2);
  const rippleMat = new THREE.MeshBasicMaterial({
    color: TERRACOTTA_HEX,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const dropRipple = new THREE.Mesh(rippleGeo, rippleMat);
  dropRipple.visible = false;
  scene.add(dropRipple);
  let rippleProgress = 1;

  // Animated Caliper Bridge connecting County A & County B
  let compareArc: THREE.Mesh | null = null;
  let compareArcRail: THREE.Mesh | null = null;
  let compareCurve: THREE.QuadraticBezierCurve3 | null = null;
  let arcDrawProgress = 0;
  let arcTotalIndices = 0;
  let arcRailTotalIndices = 0;

  const arcCoreMat = new THREE.MeshStandardMaterial({
    color: TERRACOTTA_HEX,
    roughness: 0.42,
    metalness: 0.18,
  });
  const arcRailMat = new THREE.MeshBasicMaterial({
    color: BRASS_HEX,
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
  });
  const arcBead = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), sharedMaterials.brass);
  arcBead.visible = false;
  scene.add(arcBead);

  const anchorDiscGeo = new THREE.CylinderGeometry(0.15, 0.18, 0.04, 20);
  const anchorDiscA = new THREE.Mesh(anchorDiscGeo, sharedMaterials.brass);
  const anchorDiscB = new THREE.Mesh(anchorDiscGeo, sharedMaterials.brass);
  anchorDiscA.visible = false;
  anchorDiscB.visible = false;
  scene.add(anchorDiscA, anchorDiscB);

  const rebuildArc = (aCode: string | null, bCode: string | null, metric: HeightMetric) => {
    if (compareArc) {
      scene.remove(compareArc);
      compareArc.geometry.dispose();
      compareArc = null;
    }
    if (compareArcRail) {
      scene.remove(compareArcRail);
      compareArcRail.geometry.dispose();
      compareArcRail = null;
    }
    compareCurve = null;
    arcBead.visible = false;
    anchorDiscA.visible = false;
    anchorDiscB.visible = false;
    arcDrawProgress = 0;

    if (!aCode || !bCode || aCode === bCode) return;
    const entryA = counties.get(aCode);
    const entryB = counties.get(bCode);
    if (!entryA || !entryB) return;

    const isFlagA = FLAGSHIP_CODES.has(aCode);
    const isFlagB = FLAGSHIP_CODES.has(bCode);
    const hA = getTargetHeightForMetric(entryA.record, metric);
    const hB = getTargetHeightForMetric(entryB.record, metric);
    const [ax, az] = toWorldXZ(entryA.pathMeta.cx, entryA.pathMeta.cy);
    const [bx, bz] = toWorldXZ(entryB.pathMeta.cx, entryB.pathMeta.cy);
    const dist = Math.hypot(bx - ax, bz - az);
    const liftA = hA + (isFlagA ? 0.86 : 0.36);
    const liftB = hB + (isFlagB ? 0.86 : 0.36);
    const peakY = Math.max(liftA, liftB) + 0.92 + dist * 0.25;

    _vecA.set(ax, liftA, az);
    _midVec.set((ax + bx) / 2, peakY, (az + bz) / 2);
    _vecB.set(bx, liftB, bz);

    compareCurve = new THREE.QuadraticBezierCurve3(
      _vecA.clone(),
      _midVec.clone(),
      _vecB.clone(),
    );

    const coreGeo = new THREE.TubeGeometry(compareCurve, 48, 0.034, 10, false);
    compareArc = new THREE.Mesh(coreGeo, arcCoreMat);
    arcTotalIndices = coreGeo.index ? coreGeo.index.count : 0;
    if (!isSoftwareGl && arcTotalIndices > 0) coreGeo.setDrawRange(0, 0);
    scene.add(compareArc);

    const outerGeo = new THREE.TubeGeometry(compareCurve, 48, 0.056, 8, false);
    compareArcRail = new THREE.Mesh(outerGeo, arcRailMat);
    arcRailTotalIndices = outerGeo.index ? outerGeo.index.count : 0;
    if (!isSoftwareGl && arcRailTotalIndices > 0) outerGeo.setDrawRange(0, 0);
    scene.add(compareArcRail);

    anchorDiscA.position.set(ax, liftA, az);
    anchorDiscB.position.set(bx, liftB, bz);
    anchorDiscA.visible = !isFlagA;
    anchorDiscB.visible = !isFlagB;
    arcBead.visible = true;
    arcDrawProgress = isSoftwareGl ? 1 : 0;
  };

  let hoveredCode: string | null = null;
  let lastArcSignature = '';
  let lastDropCode: string | null = null;
  let focusModeActive = false;

  // Rhythmic Audit Wave state
  let waveStartedAt: number | null = null;
  let lastWaveTickSig = '';

  let cameraGoalPos: THREE.Vector3 | null = null;
  let cameraGoalTarget: THREE.Vector3 | null = null;

  const flyCameraToCounty = (code: string) => {
    const entry = counties.get(code);
    if (!entry) return;
    const h = getTargetHeightForMetric(entry.record, stateRef.heightMetric);
    const [wx, wz] = toWorldXZ(entry.pathMeta.cx, entry.pathMeta.cy);
    const aspectScale = camera.aspect < 0.85 ? 1.12 : 0.92;
    const metricScale = stateRef.heightMetric === 'kes' ? 1.14 : 1.0;
    _camGoalTarget.set(wx, h * 0.6 + 0.24, wz);
    _camGoalPos
      .copy(_camGoalTarget)
      .addScaledVector(LOCKED_CAM_DIR, 6.6 * aspectScale * metricScale);
    cameraGoalTarget = _camGoalTarget.clone();
    cameraGoalPos = _camGoalPos.clone();
  };

  const flyCameraToPair = (aCode: string, bCode: string) => {
    const eA = counties.get(aCode);
    const eB = counties.get(bCode);
    if (!eA || !eB) return;
    const [ax, az] = toWorldXZ(eA.pathMeta.cx, eA.pathMeta.cy);
    const [bx, bz] = toWorldXZ(eB.pathMeta.cx, eB.pathMeta.cy);
    const mx = (ax + bx) / 2;
    const mz = (az + bz) / 2;
    const span = Math.hypot(bx - ax, bz - az);
    const aspectScale = camera.aspect < 0.85 ? Math.max(1.06, 0.84 / Math.max(0.45, camera.aspect)) : 0.92;
    const metricScale = stateRef.heightMetric === 'kes' ? 1.1 : 1.0;
    const dist = THREE.MathUtils.clamp((5.9 + span * 1.4) * aspectScale * metricScale, 6.4, 19.5);
    _camGoalTarget.set(mx, 0.65, mz);
    _camGoalPos.copy(_camGoalTarget).addScaledVector(LOCKED_CAM_DIR, dist);
    cameraGoalTarget = _camGoalTarget.clone();
    cameraGoalPos = _camGoalPos.clone();
  };

  const syncVisualTargets = (triggerDrop = false) => {
    let haloTarget: CountyEntry | null = null;
    const hasComparePair = Boolean(
      stateRef.compareA && stateRef.compareB && stateRef.compareA !== stateRef.compareB,
    );
    const hasFocus = focusModeActive || hasComparePair || stateRef.compareArmed;
    const isFiltering = stateRef.legendFilter !== 'all';

    for (const entry of counties.values()) {
      const isSelected = entry.code === stateRef.selectedCode;
      const isA = entry.code === stateRef.compareA;
      const isB = entry.code === stateRef.compareB;
      const isHovered = entry.code === hoveredCode;
      const isUnsubmitted = entry.topMat.map !== null;
      const matchesFilter = !isFiltering || entry.bucket === stateRef.legendFilter;
      const fullHeight = getTargetHeightForMetric(entry.record, stateRef.heightMetric);

      if (!matchesFilter) {
        // Legend spotlight: flatten non-matching counties into subtle muted silhouettes
        entry.targetHeight = 0.08;
        entry.targetY = 0;
        entry.targetColor.setHex(currentTheme === 'dark' ? FILTER_MUTED_DARK_HEX : FILTER_MUTED_HEX);
        entry.edgeMat.color.setHex(currentTheme === 'dark' ? 0x3b424f : 0xb8b0a1);
        entry.edgeMat.opacity = currentTheme === 'dark' ? 0.35 : 0.25;
        entry.targetEmissive = 0;
      } else {
        entry.targetHeight = fullHeight;
        if (isA && stateRef.compareArmed && !hasComparePair) {
          // Locked County A becomes inactive/recessed so all other 46 counties invite the 2nd pick
          entry.targetHeight = Math.max(0.14, fullHeight * 0.55);
          entry.targetColor.setHex(currentTheme === 'dark' ? 0x4b4234 : 0xbfb199);
          entry.edgeMat.color.setHex(currentTheme === 'dark' ? 0xd8b874 : 0x6e5d47);
          entry.edgeMat.opacity = currentTheme === 'dark' ? 0.5 : 0.35;
          entry.targetY = 0;
          entry.targetEmissive = 0;
          haloTarget = entry;
        } else if (isA || isB) {
          entry.targetColor.setHex(
            isB && hasComparePair ? VERDIGRIS_SELECT_HEX : TERRACOTTA_HEX,
          );
          entry.edgeMat.color.setHex(currentTheme === 'dark' ? 0xf4f0e8 : 0x0e1013);
          entry.edgeMat.opacity = 0.95;
          entry.targetY = 0.34;
          entry.targetEmissive = 0.14;
          if (isA) haloTarget = entry;
        } else if (isSelected) {
          entry.targetColor.setHex(isUnsubmitted ? 0x67778e : VERDIGRIS_SELECT_HEX);
          entry.edgeMat.color.setHex(currentTheme === 'dark' ? 0xf4f0e8 : 0x0e1013);
          entry.edgeMat.opacity = 0.92;
          entry.targetY = 0.28;
          entry.targetEmissive = 0.1;
          haloTarget = entry;
        } else if (isHovered) {
          _tmpColor.setHex(isUnsubmitted ? 0xe3dfd7 : entry.baseColor).offsetHSL(0, 0.06, 0.1);
          entry.targetColor.copy(_tmpColor);
          entry.edgeMat.color.setHex(currentTheme === 'dark' ? 0xf4f0e8 : 0x0e1013);
          entry.edgeMat.opacity = 0.85;
          entry.targetY = 0.18;
          entry.targetEmissive = 0.06;
        } else if ((focusModeActive || hasComparePair) && !isFiltering) {
          _tmpColor.setHex(isUnsubmitted ? (currentTheme === 'dark' ? 0x4b515c : 0xc2bcb0) : entry.baseColor);
          _targetColor.setHex(currentTheme === 'dark' ? SPOTLIGHT_DIM_DARK_HEX : SPOTLIGHT_DIM_HEX);
          entry.targetColor.copy(_tmpColor).lerp(_targetColor, 0.56);
          entry.edgeMat.color.setHex(currentTheme === 'dark' ? 0x161920 : 0x5b5142);
          entry.edgeMat.opacity = 0.28;
          entry.targetY = 0;
          entry.targetEmissive = 0;
        } else {
          entry.targetColor.setHex(isUnsubmitted ? (currentTheme === 'dark' ? 0x8f97a3 : 0xffffff) : entry.baseColor);
          entry.edgeMat.color.setHex(currentTheme === 'dark' ? 0x0e1013 : 0x3b3123);
          entry.edgeMat.opacity = isFiltering ? 0.82 : currentTheme === 'dark' ? 0.58 : 0.44;
          entry.targetY = isFiltering ? 0.14 : 0;
          entry.targetEmissive = 0;
        }
      }

      if ((isSelected || isA || isB) && matchesFilter && !entry.landmark) {
        const [ax, az] = toWorldXZ(entry.pathMeta.cx, entry.pathMeta.cy);
        const lm = createCountyLandmark(entry.code, sharedMaterials);
        lm.position.set(ax, entry.currentHeight + 0.022, az);
        lm.scale.setScalar(0.001);
        entry.group.add(lm);
        entry.landmark = lm;
        entry.landmarkScale = 0.01;
      }

      if (entry.landmark) {
        const isActive = (isSelected || isA || isB) && matchesFilter;
        const isFlagship = FLAGSHIP_CODES.has(entry.code);
        entry.landmarkTargetScale = !matchesFilter
          ? 0
          : isFlagship
            ? isActive
              ? 1.12
              : hasFocus && !isFiltering
                ? 0.78
                : 1.0
            : isActive
              ? 1.18
              : 0;
      }
    }

    const dropTargetCode = stateRef.compareB ?? stateRef.selectedCode;
    if (triggerDrop && dropTargetCode && dropTargetCode !== lastDropCode) {
      lastDropCode = dropTargetCode;
      const dropEntry = counties.get(dropTargetCode);
      if (
        dropEntry &&
        !isSoftwareGl &&
        !FLAGSHIP_CODES.has(dropTargetCode) &&
        (!isFiltering || dropEntry.bucket === stateRef.legendFilter)
      ) {
        dropEntry.pinDropOffset = 0.68;
        dropEntry.pinDropVel = -1.2;
        const [rx, rz] = toWorldXZ(dropEntry.pathMeta.cx, dropEntry.pathMeta.cy);
        dropRipple.position.set(rx, dropEntry.targetHeight + dropEntry.targetY + 0.04, rz);
        dropRipple.visible = true;
        rippleProgress = 0;
      }
    }

    if (haloTarget && !FLAGSHIP_CODES.has(haloTarget.code)) {
      const [hx, hz] = toWorldXZ(haloTarget.pathMeta.cx, haloTarget.pathMeta.cy);
      selectionHalo.position.set(hx, haloTarget.targetHeight + haloTarget.targetY + 0.038, hz);
      selectionHalo.visible = true;
    } else {
      selectionHalo.visible = false;
    }

    const arcSig = `${stateRef.compareA ?? ''}:${stateRef.compareB ?? ''}:${stateRef.heightMetric}`;
    if (arcSig !== lastArcSignature) {
      lastArcSignature = arcSig;
      rebuildArc(stateRef.compareA, stateRef.compareB, stateRef.heightMetric);
    }
  };

  let lastPinSignature = '';
  let lastArcPeakSignature = '';
  const emitProjectedPins = () => {
    if (!callbacks.onProjectedPins && !callbacks.onProjectedArcPeak) return;
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    if (w < 10 || h < 10) return;

    if (callbacks.onProjectedPins) {
      const candidates: Array<{ code: string; role: ProjectedPin['role'] }> = [];
      if (stateRef.compareA) candidates.push({ code: stateRef.compareA, role: 'compareA' });
      if (stateRef.compareB && stateRef.compareB !== stateRef.compareA) {
        candidates.push({ code: stateRef.compareB, role: 'compareB' });
      }
      if (
        stateRef.selectedCode &&
        stateRef.selectedCode !== stateRef.compareA &&
        stateRef.selectedCode !== stateRef.compareB
      ) {
        candidates.push({ code: stateRef.selectedCode, role: 'selected' });
      }
      if (
        hoveredCode &&
        hoveredCode !== stateRef.selectedCode &&
        hoveredCode !== stateRef.compareA &&
        hoveredCode !== stateRef.compareB
      ) {
        candidates.push({ code: hoveredCode, role: 'hovered' });
      }

      const pins: ProjectedPin[] = [];
      for (const c of candidates) {
        const entry = counties.get(c.code);
        if (!entry) continue;
        if (stateRef.legendFilter !== 'all' && entry.bucket !== stateRef.legendFilter) continue;
        const [wx, wz] = toWorldXZ(entry.pathMeta.cx, entry.pathMeta.cy);
        const isFlagship = FLAGSHIP_CODES.has(c.code);
        const topRef =
          entry.currentHeight +
          (entry.landmark
            ? (isFlagship ? 0.8 : 0.56) * Math.max(0.6, entry.landmarkScale)
            : 0.24);
        const liftY = entry.currentY + topRef;
        _projVec.set(wx, liftY, wz).project(camera);
        const visible =
          _projVec.z >= -1 &&
          _projVec.z <= 1 &&
          Math.abs(_projVec.x) <= 0.96 &&
          Math.abs(_projVec.y) <= 0.94;
        const px = Math.round(((_projVec.x + 1) / 2) * w);
        const py = Math.round(((-_projVec.y + 1) / 2) * h);
        const padX = Math.min(72, w * 0.18);
        pins.push({
          code: c.code,
          role: c.role,
          x: Math.round(Math.max(padX, Math.min(w - padX, px))),
          y: Math.round(Math.max(46, Math.min(h - 14, py))),
          visible,
        });
      }

      const sig = pins.map((p) => `${p.code}:${p.role}:${p.x}:${p.y}:${p.visible}`).join('|');
      if (sig !== lastPinSignature) {
        lastPinSignature = sig;
        callbacks.onProjectedPins(pins);
      }
    }

    if (callbacks.onProjectedArcPeak) {
      if (compareCurve && stateRef.compareA && stateRef.compareB && stateRef.compareA !== stateRef.compareB) {
        compareCurve.getPoint(0.5, _midVec);
        _projVec.copy(_midVec).project(camera);
        const visible =
          _projVec.z >= -1 &&
          _projVec.z <= 1 &&
          Math.abs(_projVec.x) <= 0.95 &&
          Math.abs(_projVec.y) <= 0.92;
        const padX = Math.min(82, w * 0.2);
        const px = Math.round(Math.max(padX, Math.min(w - padX, ((_projVec.x + 1) / 2) * w)));
        const py = Math.round(Math.max(52, Math.min(h - 24, ((-_projVec.y + 1) / 2) * h)));
        const arcPeakSig = `${px}:${py}:${visible}`;
        if (arcPeakSig !== lastArcPeakSignature) {
          lastArcPeakSignature = arcPeakSig;
          callbacks.onProjectedArcPeak({ x: px, y: py, visible });
        }
      } else if (lastArcPeakSignature !== 'none') {
        lastArcPeakSignature = 'none';
        callbacks.onProjectedArcPeak(null);
      }
    }
  };

  let frameId = 0;
  let inViewport = true;
  let disposed = false;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();
  let perfCheckDone = false;
  let prevActiveFrameAt: number | null = null;
  let warmupFramesSkipped = 0;
  let perfSampleCount = 0;
  let perfTotalFrameMs = 0;
  let perfTotalRenderMs = 0;
  let severeStallCount = 0;

  const afterDraw = (cb: () => void) => {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 6);
  };

  const requestRender = () => {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      renderBusy = false;
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let stillMoving = false;

      // Active rhythmic Audit Wave calculation
      let waveElapsed: number | null = null;
      let waveRevealed = 0;
      if (waveStartedAt !== null) {
        waveElapsed = (now - waveStartedAt) / 1000;
        if (waveElapsed > 2.55) {
          waveStartedAt = null;
          waveElapsed = null;
          if (callbacks.onAuditSweepTick && lastWaveTickSig !== 'done') {
            lastWaveTickSig = 'done';
            callbacks.onAuditSweepTick({ active: false, phase: 'done', revealed: 47 });
          }
        } else {
          stillMoving = true;
        }
      }

      for (const entry of counties.values()) {
        // Compute current desired height (allowing Audit Wave override during replay)
        let desiredH = entry.targetHeight;
        if (waveElapsed !== null) {
          const localT = THREE.MathUtils.clamp((waveElapsed - entry.waveDelay) / 0.42, 0, 1);
          const eased = 1 - Math.pow(1 - localT, 3);
          desiredH = 0.05 + eased * Math.max(0.03, entry.targetHeight - 0.05);
          if (localT > 0.1) waveRevealed += 1;
        }

        if (Math.abs(entry.currentHeight - desiredH) > 0.002) {
          if (waveElapsed !== null || isSoftwareGl) {
            entry.currentHeight = desiredH;
          } else {
            entry.currentHeight = THREE.MathUtils.damp(entry.currentHeight, desiredH, 9.5, dt);
            stillMoving = true;
          }
          entry.bodyGroup.scale.y = Math.max(0.05, entry.currentHeight / entry.baseHeight);
        }

        if (Math.abs(entry.currentY - entry.targetY) > 0.002) {
          entry.currentY = THREE.MathUtils.damp(entry.currentY, entry.targetY, 11, dt);
          entry.group.position.y = entry.currentY;
          stillMoving = true;
        }

        const cDiff =
          Math.abs(entry.currentColor.r - entry.targetColor.r) +
          Math.abs(entry.currentColor.g - entry.targetColor.g) +
          Math.abs(entry.currentColor.b - entry.targetColor.b);
        if (cDiff > 0.006 || Math.abs(entry.currentEmissive - entry.targetEmissive) > 0.006) {
          const lerpAmt = isSoftwareGl ? 1 : 1 - Math.exp(-9 * dt);
          entry.currentColor.lerp(entry.targetColor, lerpAmt);
          entry.topMat.color.copy(entry.currentColor);
          _sideColor.copy(entry.currentColor).multiplyScalar(0.62);
          entry.sideMat.color.copy(_sideColor);

          entry.currentEmissive = THREE.MathUtils.damp(
            entry.currentEmissive,
            entry.targetEmissive,
            10,
            dt,
          );
          entry.topMat.emissive.copy(entry.currentColor);
          entry.topMat.emissiveIntensity = entry.currentEmissive;
          entry.sideMat.emissive.copy(_sideColor);
          entry.sideMat.emissiveIntensity = entry.currentEmissive * 0.5;
          if (!isSoftwareGl) stillMoving = true;
        }

        if (entry.landmark) {
          if (Math.abs(entry.landmarkScale - entry.landmarkTargetScale) > 0.005) {
            entry.landmarkScale = THREE.MathUtils.damp(
              entry.landmarkScale,
              entry.landmarkTargetScale,
              10,
              dt,
            );
            entry.landmark.scale.setScalar(0.42 * Math.max(0.001, entry.landmarkScale));
            stillMoving = true;
          }
          if (Math.abs(entry.pinDropOffset) > 0.003 || Math.abs(entry.pinDropVel) > 0.01) {
            const force = -165 * entry.pinDropOffset - 17 * entry.pinDropVel;
            entry.pinDropVel += force * dt;
            entry.pinDropOffset += entry.pinDropVel * dt;
            if (entry.pinDropOffset < 0) {
              entry.pinDropOffset = 0;
              entry.pinDropVel = -entry.pinDropVel * 0.28;
            }
            stillMoving = true;
          }
          // Ride landmark cleanly atop morphing county roof without stretching vertically
          entry.landmark.position.y = entry.currentHeight + 0.022 + entry.pinDropOffset;
        }
      }

      if (waveElapsed !== null && callbacks.onAuditSweepTick) {
        const phase: AuditSweepTick['phase'] =
          waveElapsed < 0.72
            ? 'exceeded'
            : waveElapsed < 1.72
              ? 'shortfall'
              : 'not_submitted';
        const sig = `${phase}:${waveRevealed}`;
        if (sig !== lastWaveTickSig) {
          lastWaveTickSig = sig;
          callbacks.onAuditSweepTick({ active: true, phase, revealed: waveRevealed });
        }
      }

      if (dropRipple.visible && rippleProgress < 1 && !isSoftwareGl) {
        rippleProgress = Math.min(1, rippleProgress + dt * 1.9);
        const eased = 1 - Math.pow(1 - rippleProgress, 3);
        dropRipple.scale.setScalar(0.8 + eased * 2.8);
        rippleMat.opacity = (1 - eased) * 0.85;
        stillMoving = true;
        if (rippleProgress >= 1) dropRipple.visible = false;
      }

      if (selectionHalo.visible && !isSoftwareGl) {
        const pulse = 1 + Math.sin(now * 0.0042) * 0.14;
        selectionHalo.scale.setScalar(pulse);
        haloMat.opacity = 0.42 + (1 - (pulse - 0.86) / 0.28) * 0.46;
        stillMoving = true;
      }

      if (compareArc && compareCurve && arcBead.visible) {
        if (!isSoftwareGl && arcDrawProgress < 1) {
          arcDrawProgress = Math.min(1, arcDrawProgress + dt * 2.25);
          const eased = 1 - Math.pow(1 - arcDrawProgress, 3);
          const count = Math.floor(arcTotalIndices * eased);
          compareArc.geometry.setDrawRange(0, Math.floor(count / 3) * 3);
          if (compareArcRail) {
            const rCount = Math.floor(arcRailTotalIndices * eased);
            compareArcRail.geometry.setDrawRange(0, Math.floor(rCount / 3) * 3);
          }
          arcBead.position.copy(compareCurve.getPoint(eased));
          stillMoving = true;
        } else if (!isSoftwareGl) {
          const t = (Math.sin(now * 0.0018) + 1) / 2;
          arcBead.position.copy(compareCurve.getPoint(t));
          stillMoving = true;
        } else {
          arcBead.position.copy(compareCurve.getPoint(0.5));
        }
      }

      if (cameraGoalPos && cameraGoalTarget) {
        if (isSoftwareGl) {
          camera.position.copy(cameraGoalPos);
          currentTarget.copy(cameraGoalTarget);
          cameraGoalPos = null;
          cameraGoalTarget = null;
        } else {
          const lambda = 6.0;
          camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraGoalPos.x, lambda, dt);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraGoalPos.y, lambda, dt);
          camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraGoalPos.z, lambda, dt);
          currentTarget.x = THREE.MathUtils.damp(currentTarget.x, cameraGoalTarget.x, lambda, dt);
          currentTarget.y = THREE.MathUtils.damp(currentTarget.y, cameraGoalTarget.y, lambda, dt);
          currentTarget.z = THREE.MathUtils.damp(currentTarget.z, cameraGoalTarget.z, lambda, dt);
          if (
            camera.position.distanceTo(cameraGoalPos) < 0.04 &&
            currentTarget.distanceTo(cameraGoalTarget) < 0.02
          ) {
            camera.position.copy(cameraGoalPos);
            currentTarget.copy(cameraGoalTarget);
            cameraGoalPos = null;
            cameraGoalTarget = null;
          } else {
            stillMoving = true;
          }
        }
      }

      camera.lookAt(currentTarget);
      const renderStart = performance.now();
      renderer.render(scene, camera);
      const renderMs = performance.now() - renderStart;
      emitProjectedPins();

      // Live performance watchdog: samples active animation frames after shader warmup
      if (!perfCheckDone && callbacks.onPerformanceFallback && inViewport && !document.hidden) {
        if (prevActiveFrameAt !== null) {
          const frameGapMs = now - prevActiveFrameAt;
          if (frameGapMs > 0 && frameGapMs < 1500) {
            warmupFramesSkipped += 1;
            if (warmupFramesSkipped > 4) {
              if (renderMs > 120) {
                severeStallCount += 1;
                if (severeStallCount >= 3) {
                  perfCheckDone = true;
                  callbacks.onPerformanceFallback();
                  return;
                }
              } else {
                severeStallCount = 0;
              }
              if (frameGapMs < 500) {
                perfSampleCount += 1;
                perfTotalFrameMs += frameGapMs;
                perfTotalRenderMs += renderMs;
                if (perfSampleCount >= 24) {
                  const avgFrameMs = perfTotalFrameMs / perfSampleCount;
                  const avgRenderMs = perfTotalRenderMs / perfSampleCount;
                  perfCheckDone = true;
                  if (avgFrameMs > 44 || avgRenderMs > 28) {
                    callbacks.onPerformanceFallback();
                    return;
                  }
                }
              }
            }
          }
        }
        prevActiveFrameAt = stillMoving || renderDirty ? now : null;
      }

      const finish = () => {
        if (inViewport && (renderDirty || stillMoving)) {
          renderDirty = false;
          requestRender();
        }
      };
      if (isSoftwareGl) afterDraw(finish);
      else finish();
    });
  };

  const applyResize = () => {
    if (disposed) return;
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w < 40 || h < 40) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    computeDefaultPose(w / h, stateRef.heightMetric, defaultCamGoal, defaultTargetGoal);
    if (!focusModeActive && !cameraGoalPos) {
      camera.position.copy(defaultCamGoal);
      currentTarget.copy(defaultTargetGoal);
      camera.lookAt(currentTarget);
    }
    requestRender();
  };

  const ro = new ResizeObserver(applyResize);
  ro.observe(container);

  const io = new IntersectionObserver(
    (entries) => {
      inViewport = entries.some((e) => e.isIntersecting);
      if (inViewport) requestRender();
    },
    { threshold: 0.02 },
  );
  io.observe(container);

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerDownPos: { x: number; y: number } | null = null;
  let lastRaycastTs = 0;

  const getHitCode = (clientX: number, clientY: number): string | null => {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(pickableMeshes, false);
    return (hits[0]?.object.userData.countyCode as string | undefined) ?? null;
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastRaycastTs < 28) return;
    lastRaycastTs = now;
    const hit = getHitCode(e.clientX, e.clientY);
    if (hit !== hoveredCode) {
      hoveredCode = hit;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'default';
      syncVisualTargets(false);
      callbacks.onHoverCounty(hit);
      requestRender();
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!pointerDownPos) return;
    const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    pointerDownPos = null;
    if (dist > 10) return;
    const hit = getHitCode(e.clientX, e.clientY);
    callbacks.onSelectCounty(hit, e.shiftKey);
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  syncVisualTargets(false);
  renderer.render(scene, camera);
  emitProjectedPins();
  requestRender();

  return {
    updateState(next) {
      const prevSel = stateRef.selectedCode;
      const prevB = stateRef.compareB;
      const prevMetric = stateRef.heightMetric;
      const prevFilter = stateRef.legendFilter;
      if (next.theme && next.theme !== currentTheme) {
        applySceneTheme(next.theme);
      }
      stateRef = {
        selectedCode: next.selectedCode,
        compareA: next.compareA,
        compareB: next.compareB,
        compareArmed: next.compareArmed,
        heightMetric: next.heightMetric,
        legendFilter: next.legendFilter,
      };
      const hasPair = Boolean(next.compareA && next.compareB && next.compareA !== next.compareB);

      if (next.focusCamera) {
        focusModeActive = true;
        if (hasPair && next.compareA && next.compareB) {
          flyCameraToPair(next.compareA, next.compareB);
        } else if (next.selectedCode) {
          flyCameraToCounty(next.selectedCode);
        }
      } else if (hasPair && next.compareA && next.compareB && next.compareB !== prevB) {
        focusModeActive = true;
        flyCameraToPair(next.compareA, next.compareB);
      } else if (next.heightMetric !== prevMetric && !focusModeActive) {
        computeDefaultPose(camera.aspect, next.heightMetric, defaultCamGoal, defaultTargetGoal);
        cameraGoalPos = defaultCamGoal.clone();
        cameraGoalTarget = defaultTargetGoal.clone();
      } else if (next.legendFilter !== prevFilter && next.legendFilter !== 'all' && !hasPair) {
        focusModeActive = false;
        computeDefaultPose(camera.aspect, next.heightMetric, defaultCamGoal, defaultTargetGoal);
        cameraGoalPos = defaultCamGoal.clone();
        cameraGoalTarget = defaultTargetGoal.clone();
      }

      const selectionChanged =
        (next.focusCamera && next.selectedCode !== prevSel) || (hasPair && next.compareB !== prevB);
      syncVisualTargets(selectionChanged);
      requestRender();
    },
    replayAuditWave() {
      if (isSoftwareGl) return;
      focusModeActive = false;
      computeDefaultPose(camera.aspect, stateRef.heightMetric, defaultCamGoal, defaultTargetGoal);
      cameraGoalPos = defaultCamGoal.clone();
      cameraGoalTarget = defaultTargetGoal.clone();
      waveStartedAt = performance.now();
      lastWaveTickSig = '';
      for (const entry of counties.values()) {
        entry.currentHeight = 0.05;
        entry.bodyGroup.scale.y = Math.max(0.05, 0.05 / entry.baseHeight);
      }
      syncVisualTargets(false);
      requestRender();
    },
    zoomBy(factor: number) {
      const basePos = cameraGoalPos ?? camera.position;
      const baseTarget = cameraGoalTarget ?? currentTarget;
      const currentDist = basePos.distanceTo(baseTarget);
      const minDist = 3.8;
      const maxDist = Math.max(18.0, defaultCamGoal.distanceTo(defaultTargetGoal) * 1.18);
      const nextDist = THREE.MathUtils.clamp(currentDist * factor, minDist, maxDist);
      cameraGoalTarget = baseTarget.clone();
      cameraGoalPos = baseTarget.clone().addScaledVector(LOCKED_CAM_DIR, nextDist);
      requestRender();
    },
    resetView() {
      focusModeActive = false;
      computeDefaultPose(camera.aspect, stateRef.heightMetric, defaultCamGoal, defaultTargetGoal);
      cameraGoalPos = defaultCamGoal.clone();
      cameraGoalTarget = defaultTargetGoal.clone();
      syncVisualTargets(false);
      requestRender();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLostEvent);

      if (compareArc) compareArc.geometry.dispose();
      if (compareArcRail) compareArcRail.geometry.dispose();
      arcCoreMat.dispose();
      arcRailMat.dispose();
      arcBead.geometry.dispose();
      anchorDiscGeo.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      rippleGeo.dispose();
      rippleMat.dispose();
      shadowFloor.geometry.dispose();
      shadowFloorMat.dispose();
      turkGeo.dispose();
      turkMat.dispose();
      hatchTex.dispose();
      ceramicBump.dispose();

      for (const entry of counties.values()) {
        for (const m of entry.meshes) m.geometry.dispose();
        for (const e of entry.edgeLines) e.geometry.dispose();
        entry.edgeMat.dispose();
        entry.topMat.dispose();
        entry.sideMat.dispose();
        if (entry.landmark) disposeLandmarkGroup(entry.landmark);
      }
      Object.values(sharedMaterials).forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
    },
  };
}
