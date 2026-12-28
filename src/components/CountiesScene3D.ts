import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { CountyFiscalRecord } from '../data/countyOagData';
import { KENYA_COUNTY_PATHS, type CountyMapPath } from '../data/kenyaMapPaths';

export interface LandmarkMaterials {
  paper: THREE.MeshStandardMaterial;
  inkLine: THREE.LineBasicMaterial;
  terracotta: THREE.MeshStandardMaterial;
  brass: THREE.MeshStandardMaterial;
}

export interface ProjectedPin {
  code: string;
  x: number;
  y: number;
  role: 'selected' | 'compareA' | 'compareB' | 'hovered';
  visible: boolean;
}

export interface CountiesSceneCallbacks {
  onSelectCounty: (code: string) => void;
  onHoverCounty: (code: string | null) => void;
  onContextLost: () => void;
  onProjectedPins?: (pins: ProjectedPin[]) => void;
}

export interface CountiesSceneController {
  updateState: (params: {
    selectedCode: string | null;
    compareA: string | null;
    compareB: string | null;
    compareArmed: boolean;
  }) => void;
  resetView: () => void;
  dispose: () => void;
}

const SCALE = 0.022;
const CENTER_X = 210;
const CENTER_Y = 263;
const DEFAULT_CAM_POS = new THREE.Vector3(1.1, 10.2, 11.1);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.25, 0.15);

function toWorldXZ(x: number, y: number): [number, number] {
  return [(x - CENTER_X) * SCALE, (y - CENTER_Y) * SCALE];
}

/** Procedural diagonal hatch texture for unsubmitted audits (Isiolo 011) */
function createHatchTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#CFC8BC';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#535B68';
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
  tex.repeat.set(0.6, 0.6);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Subtle matte stone grain texture for the architectural plinth deck */
function createPlinthGrainTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ECE5D8';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 1800; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const alpha = Math.random() * 0.045;
      ctx.fillStyle = i % 2 === 0 ? `rgba(14,16,19,${alpha})` : `rgba(255,255,255,${alpha * 1.4})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Parse simplified SVG M ... Z subpaths into THREE.Shape[] in XZ-ready local XY plane */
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
      // RotateX(-PI/2) maps shape (x, y) -> world (x, 0, -y), so negate sy to match north-up
      const [wx, wz] = toWorldXZ(sx, sy);
      pts.push(new THREE.Vector2(wx, -wz));
    }
    if (pts.length < 3) continue;
    const shape = new THREE.Shape(pts);
    shapes.push(shape);
  }
  return shapes;
}

function getCollectionHeight(record: CountyFiscalRecord | undefined): number {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 0.09;
  }
  const pct = Math.max(20, Math.min(130, record.collectionPct));
  return 0.14 + ((pct - 20) / 110) * 0.46;
}

function getCountyBaseHex(record: CountyFiscalRecord | undefined): number {
  if (!record || record.oagStatus === 'not_submitted' || record.collectionPct === null) {
    return 0xcfc8bc; // Isiolo neutral hatched stone
  }
  if (record.collectionPct >= 100) return 0x2c6b49; // Forest ink
  if (record.collectionPct >= 80) return 0xe3d2b6; // Warm limestone
  if (record.collectionPct >= 60) return 0xb87a3d; // Ochre bronze
  return 0x99422e; // Deep terracotta clay
}

function disposeLandmarkGroup(group: THREE.Group): void {
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments) {
      obj.geometry.dispose();
    }
  });
}

/** Shared Landmark Consistency Contract: bottom-center origin, shared materials, <= 12 meshes */
function createCountyLandmark(code: string, materials: LandmarkMaterials): THREE.Group {
  const g = new THREE.Group();

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.31, 0.05, 16),
    materials.brass,
  );
  pad.position.y = 0.025;
  g.add(pad);

  if (code === '047') {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.16, 12), materials.paper);
    base.position.y = 0.13;
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.88, 16), materials.paper);
    shaft.position.y = 0.58;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.12, 0.1, 16), materials.brass);
    collar.position.y = 0.99;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.05, 16), materials.terracotta);
    crown.position.y = 1.06;
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.025, 0.26, 8), materials.brass);
    spire.position.y = 1.2;
    g.add(base, shaft, collar, crown, spire);
  } else if (code === '001') {
    for (const side of [-1, 1]) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.26, 0.04, 0),
        new THREE.Vector3(side * 0.18, 0.44, 0),
        new THREE.Vector3(side * 0.01, 0.74, 0),
      ]);
      const tusk = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.045, 8, false), materials.paper);
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.07, 10), materials.brass);
      collar.position.set(side * 0.25, 0.08, 0);
      g.add(tusk, collar);
    }
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.06), materials.terracotta);
    cross.position.y = 0.72;
    g.add(cross);
  } else if (code === '019') {
    const peakA = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.9, 6), materials.paper);
    peakA.position.set(-0.04, 0.49, 0.02);
    const capA = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.26, 6), materials.brass);
    capA.position.set(-0.04, 0.82, 0.02);
    const peakB = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.62, 5), materials.terracotta);
    peakB.position.set(0.14, 0.35, -0.04);
    g.add(peakA, capA, peakB);
  } else if (code === '005') {
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.14), materials.terracotta);
    hull.position.y = 0.1;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.68, 8), materials.brass);
    mast.position.set(-0.04, 0.46, 0);
    const sailShape = new THREE.Shape([
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.34, 0.1),
      new THREE.Vector2(0.02, 0.62),
    ]);
    const sail = new THREE.Mesh(
      new THREE.ExtrudeGeometry(sailShape, { depth: 0.025, bevelEnabled: false }),
      materials.paper,
    );
    sail.position.set(-0.04, 0.2, -0.012);
    g.add(hull, mast, sail);
  } else if (code === '042') {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.16), materials.paper);
    deck.position.y = 0.14;
    for (const x of [-0.16, 0.16]) {
      const piling = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 8), materials.brass);
      piling.position.set(x, 0.07, 0);
      g.add(piling);
    }
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.46, 10), materials.paper);
    beacon.position.set(0.12, 0.4, 0);
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), materials.terracotta);
    lantern.position.set(0.12, 0.66, 0);
    g.add(deck, beacon, lantern);
  } else if (code === '032') {
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.055, 8, 20), materials.paper);
    outer.rotation.x = Math.PI / 2;
    outer.position.y = 0.12;
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 18), materials.terracotta);
    inner.rotation.x = Math.PI / 2;
    inner.position.y = 0.22;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 16), materials.brass);
    core.position.y = 0.21;
    g.add(outer, inner, core);
  } else if (code === '027') {
    const left = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.09), materials.paper);
    left.position.set(-0.15, 0.32, 0);
    const right = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.56, 0.09), materials.paper);
    right.position.set(0.15, 0.32, 0);
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.12), materials.terracotta);
    lintel.position.y = 0.62;
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), materials.brass);
    finial.position.y = 0.76;
    g.add(left, right, lintel, finial);
  } else if (code === '023') {
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.12, 0.32), materials.paper);
    s1.position.y = 0.1;
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.24), materials.terracotta);
    s2.position.y = 0.22;
    const spire = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.52, 0.08), materials.brass);
    spire.position.set(0, 0.52, 0);
    g.add(s1, s2, spire);
  } else {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 0.44, 10), materials.brass);
    shaft.position.y = 0.26;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), materials.terracotta);
    head.position.y = 0.52;
    g.add(shaft, head);
  }

  g.traverse((o) => {
    o.userData.countyCode = code;
    if (o instanceof THREE.Mesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  g.scale.setScalar(0.32);
  return g;
}

/** Architectural brushed-brass compass rose mounted in north-west corner of plinth */
function createCompassRose(brassMat: THREE.MeshStandardMaterial, darkMat: THREE.MeshStandardMaterial): THREE.Group {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.025, 8, 32), brassMat);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.014, 8, 24), darkMat);
  innerRing.rotation.x = Math.PI / 2;
  g.add(innerRing);

  const northArrow = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.46, 4), brassMat);
  northArrow.rotation.x = -Math.PI / 2;
  northArrow.position.set(0, 0.02, -0.24);
  g.add(northArrow);

  const southArrow = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 4), darkMat);
  southArrow.rotation.x = Math.PI / 2;
  southArrow.position.set(0, 0.02, 0.22);
  g.add(southArrow);

  const ewBar = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.018, 0.04), darkMat);
  ewBar.position.y = 0.01;
  g.add(ewBar);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.06, 12), brassMat);
  finial.position.y = 0.03;
  g.add(finial);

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

  const width = Math.max(300, container.clientWidth);
  const height = Math.max(320, container.clientHeight);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
    alpha: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const onContextLostEvent = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLostEvent);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4f0e8);
  scene.fog = new THREE.Fog(0xf4f0e8, 19, 38);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 80);
  camera.position.copy(DEFAULT_CAM_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.065;
  controls.enablePan = false;
  controls.minDistance = 5.6;
  controls.maxDistance = 19.5;
  controls.minPolarAngle = (18 * Math.PI) / 180;
  controls.maxPolarAngle = (66 * Math.PI) / 180;
  controls.target.copy(DEFAULT_TARGET);

  // Sunlit museum gallery lighting rig
  const hemi = new THREE.HemisphereLight(0xf8f9fc, 0xd4c3ab, 0.98);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xfff2dc, 1.92);
  keyLight.position.set(8.5, 14.5, 6.5);
  keyLight.castShadow = !isSoftwareGl;
  if (keyLight.castShadow) {
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 36;
    const d = 9;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd9e5f5, 0.68);
  rimLight.position.set(-9, 7, -8.5);
  scene.add(rimLight);

  // Shared Landmark & Plinth Materials
  const hatchTex = createHatchTexture();
  const grainTex = createPlinthGrainTexture();
  const sharedMaterials: LandmarkMaterials = {
    paper: new THREE.MeshStandardMaterial({ color: 0xfbf9f5, roughness: 0.78, metalness: 0.04 }),
    inkLine: new THREE.LineBasicMaterial({ color: 0x0e1013, transparent: true, opacity: 0.45 }),
    terracotta: new THREE.MeshStandardMaterial({ color: 0x8c2d19, roughness: 0.58, metalness: 0.1 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xb69553, roughness: 0.24, metalness: 0.9 }),
  };
  const obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1b1e23, roughness: 0.68, metalness: 0.15 });
  const basePlateMat = new THREE.MeshStandardMaterial({
    map: grainTex,
    color: 0xffffff,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Stepped Double-Tier Architectural Museum Plinth
  const plinthGroup = new THREE.Group();
  const plinthW = 11.2;
  const plinthD = 13.0;

  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(plinthW, 0.22, plinthD),
    basePlateMat,
  );
  basePlate.position.y = -0.11;
  basePlate.receiveShadow = true;
  plinthGroup.add(basePlate);

  // Recessed obsidian lower collar for museum display gravity
  const collarPlate = new THREE.Mesh(
    new THREE.BoxGeometry(plinthW - 0.36, 0.22, plinthD - 0.36),
    obsidianMat,
  );
  collarPlate.position.y = -0.33;
  collarPlate.receiveShadow = true;
  plinthGroup.add(collarPlate);

  // Thin brass inlay frame line on top deck
  const inlayEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(plinthW - 0.5, 0.01, plinthD - 0.5)),
    new THREE.LineBasicMaterial({ color: 0x9b7c3c, transparent: true, opacity: 0.6 }),
  );
  inlayEdges.position.y = 0.008;
  plinthGroup.add(inlayEdges);

  // Solid brushed-brass corner brackets
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const bracketA = new THREE.Mesh(
        new THREE.BoxGeometry(0.62, 0.26, 0.07),
        sharedMaterials.brass,
      );
      bracketA.position.set(sx * (plinthW / 2 - 0.28), -0.1, sz * (plinthD / 2 + 0.01));
      const bracketB = new THREE.Mesh(
        new THREE.BoxGeometry(0.07, 0.26, 0.62),
        sharedMaterials.brass,
      );
      bracketB.position.set(sx * (plinthW / 2 + 0.01), -0.1, sz * (plinthD / 2 - 0.28));
      plinthGroup.add(bracketA, bracketB);
    }
  }

  // Subtle etched cartographic grid lines on the top surface of the plinth
  const gridGroup = new THREE.Group();
  const gridMat = new THREE.LineBasicMaterial({ color: 0x9e9585, transparent: true, opacity: 0.24 });
  const gridPts: THREE.Vector3[] = [];
  for (let gx = -4; gx <= 4; gx += 2) {
    gridPts.push(new THREE.Vector3(gx, 0.006, -5.8), new THREE.Vector3(gx, 0.006, 5.8));
  }
  for (let gz = -5; gz <= 5; gz += 2.5) {
    gridPts.push(new THREE.Vector3(-4.9, 0.006, gz), new THREE.Vector3(4.9, 0.006, gz));
  }
  const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPts);
  gridGroup.add(new THREE.LineSegments(gridGeo, gridMat));
  plinthGroup.add(gridGroup);

  // 3D Sculpted Brass Compass Rose (North-West corner)
  const compass = createCompassRose(sharedMaterials.brass, obsidianMat);
  compass.position.set(-4.1, 0.01, -4.85);
  plinthGroup.add(compass);

  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(48, 48),
    new THREE.ShadowMaterial({ opacity: 0.16 }),
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -0.45;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);
  scene.add(plinthGroup);

  const recordMap = new Map<string, CountyFiscalRecord>();
  for (const r of records) recordMap.set(r.code, r);

  interface CountyEntry {
    code: string;
    pathMeta: CountyMapPath;
    group: THREE.Group;
    meshes: THREE.Mesh[];
    material: THREE.MeshStandardMaterial;
    edgeMat: THREE.LineBasicMaterial;
    edgeLines: THREE.LineSegments[];
    baseColor: number;
    baseHeight: number;
    currentY: number;
    targetY: number;
    riseProgress: number;
    riseDelay: number;
    landmark: THREE.Group | null;
    landmarkScale: number;
    landmarkTargetScale: number;
  }

  const counties = new Map<string, CountyEntry>();
  const pickableMeshes: THREE.Mesh[] = [];
  const nairobiPath = KENYA_COUNTY_PATHS.find((p) => p.code === '047');
  const [nboX, nboZ] = nairobiPath ? toWorldXZ(nairobiPath.cx, nairobiPath.cy) : [0, 0];

  for (const p of KENYA_COUNTY_PATHS) {
    const rec = recordMap.get(p.code);
    const heightVal = getCollectionHeight(rec);
    const baseHex = getCountyBaseHex(rec);
    const shapes = parseCountyShapes(p.d);
    if (shapes.length === 0) continue;

    const cGroup = new THREE.Group();
    const isUnsubmitted = !rec || rec.oagStatus === 'not_submitted';
    const mat = new THREE.MeshStandardMaterial({
      color: isUnsubmitted ? 0xffffff : baseHex,
      map: isUnsubmitted ? hatchTex : null,
      roughness: isUnsubmitted ? 0.85 : 0.68,
      metalness: 0.08,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x8c6d32,
      transparent: true,
      opacity: 0.52,
    });

    const meshes: THREE.Mesh[] = [];
    const edgeLines: THREE.LineSegments[] = [];

    for (const shape of shapes) {
      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: heightVal,
        bevelEnabled: true,
        bevelThickness: 0.018,
        bevelSize: 0.014,
        bevelSegments: 2,
      });
      geo.rotateX(-Math.PI / 2);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = !isSoftwareGl;
      mesh.receiveShadow = true;
      mesh.userData.countyCode = p.code;
      cGroup.add(mesh);
      meshes.push(mesh);
      pickableMeshes.push(mesh);

      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), edgeMat);
      cGroup.add(edges);
      edgeLines.push(edges);
    }

    const [ax, az] = toWorldXZ(p.cx, p.cy);
    const distFromNbo = Math.hypot(ax - nboX, az - nboZ);
    let landmark: THREE.Group | null = null;
    if (FLAGSHIP_CODES.has(p.code)) {
      landmark = createCountyLandmark(p.code, sharedMaterials);
      landmark.position.set(ax, heightVal + 0.018, az);
      landmark.scale.setScalar(0.32);
      cGroup.add(landmark);
    }

    if (!isSoftwareGl) {
      cGroup.scale.y = 0.08;
    }

    scene.add(cGroup);
    counties.set(p.code, {
      code: p.code,
      pathMeta: p,
      group: cGroup,
      meshes,
      material: mat,
      edgeMat,
      edgeLines,
      baseColor: baseHex,
      baseHeight: heightVal,
      currentY: 0,
      targetY: 0,
      riseProgress: isSoftwareGl ? 1 : 0,
      riseDelay: Math.min(0.36, distFromNbo * 0.048),
      landmark,
      landmarkScale: landmark ? 1 : 0,
      landmarkTargetScale: landmark ? 1 : 0,
    });
  }

  // Animated selection halo ring (sits flush beneath the active county's landmark)
  const haloGeo = new THREE.RingGeometry(0.18, 0.25, 28);
  haloGeo.rotateX(-Math.PI / 2);
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xb69553,
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const selectionHalo = new THREE.Mesh(haloGeo, haloMat);
  selectionHalo.visible = false;
  scene.add(selectionHalo);

  // Arc line + moving brass caliper bead connecting County A & County B during 2-Tap Compare
  let compareArc: THREE.Mesh | null = null;
  let compareCurve: THREE.QuadraticBezierCurve3 | null = null;
  const arcBead = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 12, 10),
    sharedMaterials.brass,
  );
  arcBead.visible = false;
  scene.add(arcBead);

  const rebuildArc = (aCode: string | null, bCode: string | null) => {
    if (compareArc) {
      scene.remove(compareArc);
      compareArc.geometry.dispose();
      compareArc = null;
    }
    compareCurve = null;
    arcBead.visible = false;
    if (!aCode || !bCode || aCode === bCode) return;
    const entryA = counties.get(aCode);
    const entryB = counties.get(bCode);
    if (!entryA || !entryB) return;

    const [ax, az] = toWorldXZ(entryA.pathMeta.cx, entryA.pathMeta.cy);
    const [bx, bz] = toWorldXZ(entryB.pathMeta.cx, entryB.pathMeta.cy);
    const dist = Math.hypot(bx - ax, bz - az);
    const midY = Math.max(entryA.baseHeight, entryB.baseHeight) + 0.8 + dist * 0.28;

    compareCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(ax, entryA.baseHeight + 0.16, az),
      new THREE.Vector3((ax + bx) / 2, midY, (az + bz) / 2),
      new THREE.Vector3(bx, entryB.baseHeight + 0.16, bz),
    );
    const geo = new THREE.TubeGeometry(compareCurve, 40, 0.042, 8, false);
    compareArc = new THREE.Mesh(geo, sharedMaterials.terracotta);
    scene.add(compareArc);
    arcBead.visible = true;
  };

  let hoveredCode: string | null = null;
  let stateRef = {
    selectedCode: null as string | null,
    compareA: null as string | null,
    compareB: null as string | null,
    compareArmed: false,
  };
  let cameraResetGoal: { pos: THREE.Vector3; target: THREE.Vector3 } | null = null;
  let introStartedAt: number | null = isSoftwareGl ? 0 : null;

  const syncVisualTargets = () => {
    let haloTarget: CountyEntry | null = null;

    for (const entry of counties.values()) {
      const isSelected = entry.code === stateRef.selectedCode;
      const isA = entry.code === stateRef.compareA;
      const isB = entry.code === stateRef.compareB;
      const isHovered = entry.code === hoveredCode;
      const isUnsubmitted = entry.material.map !== null;

      if (isA || isB) {
        entry.material.color.setHex(0x8c2d19);
        entry.edgeMat.color.setHex(0xfbf9f5);
        entry.edgeMat.opacity = 0.95;
        entry.targetY = 0.25;
        if (isA) haloTarget = entry;
      } else if (isSelected) {
        entry.material.color.setHex(isUnsubmitted ? 0x6b778a : 0x0a6c74);
        entry.edgeMat.color.setHex(0xfbf9f5);
        entry.edgeMat.opacity = 0.95;
        entry.targetY = 0.2;
        haloTarget = entry;
      } else if (isHovered) {
        entry.material.color
          .setHex(isUnsubmitted ? 0xffffff : entry.baseColor)
          .offsetHSL(0, 0.05, 0.08);
        entry.edgeMat.color.setHex(0xb69553);
        entry.edgeMat.opacity = 0.95;
        entry.targetY = 0.17;
      } else {
        entry.material.color.setHex(isUnsubmitted ? 0xffffff : entry.baseColor);
        entry.edgeMat.color.setHex(0x8c6d32);
        entry.edgeMat.opacity = 0.5;
        entry.targetY = 0;
      }

      if ((isSelected || isA || isB) && !entry.landmark) {
        const [ax, az] = toWorldXZ(entry.pathMeta.cx, entry.pathMeta.cy);
        const lm = createCountyLandmark(entry.code, sharedMaterials);
        lm.position.set(ax, entry.baseHeight + 0.018, az);
        lm.scale.setScalar(0.001);
        entry.group.add(lm);
        entry.landmark = lm;
        entry.landmarkScale = 0.01;
      }

      if (entry.landmark) {
        entry.landmarkTargetScale =
          isSelected || isA || isB ? 1.3 : FLAGSHIP_CODES.has(entry.code) ? 0.95 : 0;
      }
    }

    if (haloTarget) {
      const [hx, hz] = toWorldXZ(haloTarget.pathMeta.cx, haloTarget.pathMeta.cy);
      selectionHalo.position.set(hx, haloTarget.baseHeight + haloTarget.targetY + 0.032, hz);
      selectionHalo.visible = true;
    } else {
      selectionHalo.visible = false;
    }

    rebuildArc(stateRef.compareA, stateRef.compareB);
  };

  // Emit projected screen-space pin coordinates for small-county clarity
  const projVec = new THREE.Vector3();
  let lastPinSignature = '';
  const emitProjectedPins = () => {
    if (!callbacks.onProjectedPins) return;
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    if (w < 10 || h < 10) return;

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
      const [wx, wz] = toWorldXZ(entry.pathMeta.cx, entry.pathMeta.cy);
      const liftY = entry.currentY + entry.baseHeight + (entry.landmark ? 0.44 : 0.18);
      projVec.set(wx, liftY, wz).project(camera);
      const visible =
        projVec.z >= -1 && projVec.z <= 1 && Math.abs(projVec.x) <= 0.96 && Math.abs(projVec.y) <= 0.94;
      pins.push({
        code: c.code,
        role: c.role,
        x: Math.round(((projVec.x + 1) / 2) * w),
        y: Math.round(((-projVec.y + 1) / 2) * h),
        visible,
      });
    }

    const sig = pins.map((p) => `${p.code}:${p.role}:${p.x}:${p.y}:${p.visible}`).join('|');
    if (sig !== lastPinSignature) {
      lastPinSignature = sig;
      callbacks.onProjectedPins(pins);
    }
  };

  let frameId = 0;
  let inViewport = true;
  let disposed = false;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();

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
    if (disposed || !inViewport) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame(() => {
      renderBusy = false;
      if (disposed || !inViewport) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      let stillMoving = false;

      // 1-shot architectural relief extrusion settle on first scroll-into-view
      if (introStartedAt === null && !isSoftwareGl) {
        introStartedAt = now;
      }
      const introElapsed = introStartedAt ? (now - introStartedAt) / 1000 : 10;

      for (const entry of counties.values()) {
        if (!isSoftwareGl && entry.riseProgress < 1) {
          const localT = Math.max(0, Math.min(1, (introElapsed - entry.riseDelay) / 0.55));
          const eased = 1 - Math.pow(1 - localT, 3);
          entry.riseProgress = localT;
          entry.group.scale.y = 0.08 + eased * 0.92;
          stillMoving = true;
        }
        if (Math.abs(entry.currentY - entry.targetY) > 0.002) {
          entry.currentY = THREE.MathUtils.damp(entry.currentY, entry.targetY, 12, dt);
          entry.group.position.y = entry.currentY;
          stillMoving = true;
        }
        if (entry.landmark && Math.abs(entry.landmarkScale - entry.landmarkTargetScale) > 0.005) {
          entry.landmarkScale = THREE.MathUtils.damp(
            entry.landmarkScale,
            entry.landmarkTargetScale,
            10,
            dt,
          );
          entry.landmark.scale.setScalar(0.32 * Math.max(0.001, entry.landmarkScale));
          stillMoving = true;
        }
      }

      // Gentle halo pulse + caliper bead slide while active
      if (selectionHalo.visible && !isSoftwareGl) {
        const pulse = 1 + Math.sin(now * 0.004) * 0.14;
        selectionHalo.scale.setScalar(pulse);
        haloMat.opacity = 0.45 + (1 - (pulse - 0.86) / 0.28) * 0.42;
        stillMoving = true;
      }
      if (compareCurve && arcBead.visible && !isSoftwareGl) {
        const t = (Math.sin(now * 0.0018) + 1) / 2;
        arcBead.position.copy(compareCurve.getPoint(t));
        stillMoving = true;
      } else if (compareCurve && arcBead.visible) {
        arcBead.position.copy(compareCurve.getPoint(0.5));
      }

      // Smooth camera reset flight
      if (cameraResetGoal) {
        camera.position.lerp(cameraResetGoal.pos, 0.12);
        controls.target.lerp(cameraResetGoal.target, 0.12);
        if (
          camera.position.distanceTo(cameraResetGoal.pos) < 0.04 &&
          controls.target.distanceTo(cameraResetGoal.target) < 0.02
        ) {
          camera.position.copy(cameraResetGoal.pos);
          controls.target.copy(cameraResetGoal.target);
          cameraResetGoal = null;
        } else {
          stillMoving = true;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      emitProjectedPins();

      const finish = () => {
        if (renderDirty || stillMoving) {
          renderDirty = false;
          requestRender();
        }
      };
      if (isSoftwareGl) afterDraw(finish);
      else finish();
    });
  };

  controls.addEventListener('change', requestRender);
  controls.addEventListener('start', () => {
    cameraResetGoal = null;
  });

  const io = new IntersectionObserver(
    (entries) => {
      inViewport = entries.some((e) => e.isIntersecting);
      if (inViewport) requestRender();
    },
    { threshold: 0.08 },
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
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
      syncVisualTargets();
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
    if (dist > 6) return;
    const hit = getHitCode(e.clientX, e.clientY);
    if (hit) callbacks.onSelectCounty(hit);
  };

  const onResize = () => {
    if (disposed) return;
    const w = Math.max(300, container.clientWidth);
    const h = Math.max(320, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  };

  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  window.addEventListener('resize', onResize);

  syncVisualTargets();
  requestRender();

  return {
    updateState(next) {
      stateRef = next;
      syncVisualTargets();
      requestRender();
    },
    resetView() {
      cameraResetGoal = {
        pos: DEFAULT_CAM_POS.clone(),
        target: DEFAULT_TARGET.clone(),
      };
      requestRender();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      io.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLostEvent);
      window.removeEventListener('resize', onResize);

      if (compareArc) compareArc.geometry.dispose();
      arcBead.geometry.dispose();
      haloGeo.dispose();
      haloMat.dispose();
      gridGeo.dispose();
      gridMat.dispose();
      basePlateMat.dispose();
      obsidianMat.dispose();
      hatchTex.dispose();
      grainTex.dispose();

      plinthGroup.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
          o.geometry.dispose();
        }
      });

      for (const entry of counties.values()) {
        for (const m of entry.meshes) m.geometry.dispose();
        for (const e of entry.edgeLines) e.geometry.dispose();
        entry.edgeMat.dispose();
        entry.material.dispose();
        if (entry.landmark) disposeLandmarkGroup(entry.landmark);
      }
      Object.values(sharedMaterials).forEach((m) => m.dispose());
      envTex.dispose();
      renderer.dispose();
    },
  };
}
