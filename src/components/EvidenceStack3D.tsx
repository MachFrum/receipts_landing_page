import React, { useEffect, useRef, useState } from 'react';
import type { SpecimenReceipt } from '../data/landingFixtures';

interface EvidenceStack3DProps {
  specimen: SpecimenReceipt;
  onClose: () => void;
}

function verdictHex(verdict: SpecimenReceipt['verdict']): string {
  switch (verdict) {
    case 'Supported':
      return '#1F6B45';
    case 'Contradicted':
      return '#8C2D19';
    case 'Missing Context':
      return '#9A6314';
    case 'On the Record':
      return '#0D5C63';
    default:
      return '#4D5562';
  }
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): void {
  const words = text.split(/\s+/);
  let line = '';
  let lineCount = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineCount * lineHeight);
      line = words[i];
      lineCount += 1;
      if (lineCount >= maxLines - 1) {
        const rest = [line, ...words.slice(i + 1)].join(' ');
        let clipped = rest;
        while (clipped.length > 3 && ctx.measureText(`${clipped}…`).width > maxWidth) {
          clipped = clipped.slice(0, -1);
        }
        ctx.fillText(clipped === rest ? clipped : `${clipped}…`, x, y + lineCount * lineHeight);
        return;
      }
    } else {
      line = testLine;
    }
  }
  if (line && lineCount < maxLines) {
    ctx.fillText(line, x, y + lineCount * lineHeight);
  }
}

function makePaperCanvas(params: {
  bg: string;
  accent: string;
  kicker: string;
  title: string;
  body: string;
  footer: string;
  strikeSpan?: string;
}): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = params.bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle archival fiber noise speckles
  ctx.fillStyle = 'rgba(14, 16, 19, 0.025)';
  for (let i = 0; i < 420; i++) {
    const rx = (i * 197) % canvas.width;
    const ry = (i * 313) % canvas.height;
    ctx.fillRect(rx, ry, 2, 1);
  }

  // Outer ledger border
  ctx.strokeStyle = '#DDD6C8';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  // Top strong rule
  ctx.fillStyle = '#0E1013';
  ctx.fillRect(18, 18, canvas.width - 36, 10);

  // Kicker
  ctx.fillStyle = params.accent;
  ctx.font = '600 22px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(params.kicker.toUpperCase(), 48, 78);

  // Title
  ctx.fillStyle = '#0E1013';
  ctx.font = '700 38px Georgia, serif';
  wrapCanvasText(ctx, params.title, 48, 134, canvas.width - 96, 48, 3);

  // Optional redline strike bar for contradicted specimen
  if (params.strikeSpan) {
    ctx.strokeStyle = '#8C2D19';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(48, 286);
    ctx.lineTo(340, 276);
    ctx.stroke();

    ctx.fillStyle = '#8C2D19';
    ctx.font = '600 20px "IBM Plex Mono", ui-monospace, monospace';
    ctx.fillText(`REDLINED: "${params.strikeSpan}"`, 48, 322);
  }

  // Divider
  ctx.fillStyle = '#DDD6C8';
  ctx.fillRect(48, 344, canvas.width - 96, 2);

  // Body
  ctx.fillStyle = '#3E424B';
  ctx.font = '400 24px Georgia, serif';
  wrapCanvasText(ctx, params.body, 48, 382, canvas.width - 96, 32, 2);

  // Footer
  ctx.fillStyle = '#6B707B';
  ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText(params.footer, 48, 444);

  return canvas;
}

function makeSealCanvas(verdict: string, color: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#FDFBF7';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(256, 256, 210, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([12, 10]);
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(256, 256, 178, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = '#FDFBF7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 40px "IBM Plex Mono", ui-monospace, monospace';
  const label = verdict.toUpperCase();
  if (label.length > 12) {
    const parts = label.split(' ');
    const mid = Math.ceil(parts.length / 2);
    ctx.fillText(parts.slice(0, mid).join(' '), 256, 232);
    ctx.fillText(parts.slice(mid).join(' '), 256, 282);
  } else {
    ctx.fillText(label, 256, 256);
  }

  ctx.font = '600 18px "IBM Plex Mono", ui-monospace, monospace';
  ctx.fillText('KENYA RECEIPTS', 256, 355);

  return canvas;
}

function makeContactShadowCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
  grad.addColorStop(0, 'rgba(14, 16, 19, 0.34)');
  grad.addColorStop(0.55, 'rgba(14, 16, 19, 0.12)');
  grad.addColorStop(1, 'rgba(14, 16, 19, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return canvas;
}

const EvidenceStack3D: React.FC<EvidenceStack3DProps> = ({ specimen, onClose }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const explodeTargetRef = useRef(0.75);
  const resetSignalRef = useRef(0);
  const [explode, setExplode] = useState(0.75);
  const [contextLost, setContextLost] = useState(false);
  const [loading, setLoading] = useState(true);
  const [webglError, setWebglError] = useState<string | null>(null);

  useEffect(() => {
    explodeTargetRef.current = explode;
  }, [explode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    let frameId = 0;
    let isVisible = true;
    let cleanupFn: (() => void) | null = null;

    const init = async () => {
      try {
        const THREE = await import('three');
        const { RoomEnvironment } = await import(
          'three/addons/environments/RoomEnvironment.js'
        );

        if (cancelled || !mountRef.current) return;

        // Detect software WebGL strictly for rendering cost (dpr, antialias, shadows)
        const isSoftwareGl = (() => {
          const probe = document.createElement('canvas').getContext('webgl2');
          if (!probe) return true;
          const ext = probe.getExtension('WEBGL_debug_renderer_info');
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
          const gpu = String(probe.getParameter(param));
          probe.getExtension('WEBGL_lose_context')?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        })();

        const width = Math.max(container.clientWidth, 300);
        const height = Math.max(container.clientHeight, 320);

        const renderer = new THREE.WebGLRenderer({
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
        });
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        renderer.setPixelRatio(
          isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.5),
        );
        renderer.shadowMap.enabled = !isSoftwareGl;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        renderer.setSize(width, height);
        renderer.domElement.style.display = 'block';
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.touchAction = 'none';
        renderer.domElement.setAttribute(
          'aria-label',
          'Interactive 3D exploded receipt layers showing source page, claim sheet, and verdict seal',
        );

        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const scene = new THREE.Scene();
        const bgColor = new THREE.Color('#F4EFE6');
        scene.background = bgColor;
        scene.fog = new THREE.Fog('#F4EFE6', 9, 20);

        const pmrem = new THREE.PMREMGenerator(renderer);
        const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        scene.environment = envTex;
        pmrem.dispose();

        const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);

        // Warm/Cool 3-point lighting rig
        const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
        keyLight.position.set(4.5, 6.8, 5.2);
        if (!isSoftwareGl) {
          keyLight.castShadow = true;
          keyLight.shadow.mapSize.set(1024, 1024);
          keyLight.shadow.camera.near = 1;
          keyLight.shadow.camera.far = 18;
          keyLight.shadow.camera.left = -4;
          keyLight.shadow.camera.right = 4;
          keyLight.shadow.camera.top = 4;
          keyLight.shadow.camera.bottom = -4;
          keyLight.shadow.bias = -0.0005;
          keyLight.shadow.normalBias = 0.02;
        }
        scene.add(keyLight);

        const hemiLight = new THREE.HemisphereLight(0xdce6f2, 0xe8dfd0, 0.9);
        scene.add(hemiLight);

        const rimLight = new THREE.DirectionalLight(0xffffff, 0.65);
        rimLight.position.set(-4.2, 3.4, -4.8);
        scene.add(rimLight);

        const disposables: Array<{ dispose: () => void }> = [envTex];
        const maxAniso = renderer.capabilities.getMaxAnisotropy();
        const vHex = verdictHex(specimen.verdict);

        const root = new THREE.Group();
        scene.add(root);

        // Radial contact shadow plane
        const shadowCanvas = makeContactShadowCanvas();
        const shadowTex = new THREE.CanvasTexture(shadowCanvas);
        shadowTex.colorSpace = THREE.SRGBColorSpace;
        const shadowGeo = new THREE.PlaneGeometry(5.6, 4.2);
        const shadowMat = new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          depthWrite: false,
          opacity: 0.52,
        });
        const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
        shadowMesh.rotation.x = -Math.PI / 2;
        shadowMesh.position.y = -0.02;
        root.add(shadowMesh);
        disposables.push(shadowTex, shadowGeo, shadowMat);

        // Layer 1 (Bottom): Primary Source Page
        const sourceGroup = new THREE.Group();
        const slabGeo = new THREE.BoxGeometry(3.6, 0.075, 2.26);
        const slabEdgeMat = new THREE.MeshStandardMaterial({
          color: 0xd9d1c2,
          roughness: 0.9,
          metalness: 0.02,
        });
        const sourceCanvas = makePaperCanvas({
          bg: '#FBF9F5',
          accent: '#0E1013',
          kicker: `Layer 01 · Source Page (${specimen.pageAnchor})`,
          title: specimen.sourceTitle,
          body: `"${specimen.quote}"`,
          footer: `${specimen.docCode} · Sample Receipts (UI Sandbox)`,
        });
        const sourceTex = new THREE.CanvasTexture(sourceCanvas);
        sourceTex.colorSpace = THREE.SRGBColorSpace;
        sourceTex.anisotropy = maxAniso;
        const sourceTopMat = new THREE.MeshStandardMaterial({
          map: sourceTex,
          roughness: 0.86,
          metalness: 0.0,
        });
        const sourceMesh = new THREE.Mesh(slabGeo, [
          slabEdgeMat,
          slabEdgeMat,
          sourceTopMat,
          slabEdgeMat,
          slabEdgeMat,
          slabEdgeMat,
        ]);
        sourceMesh.castShadow = !isSoftwareGl;
        sourceMesh.receiveShadow = !isSoftwareGl;
        sourceMesh.position.y = 0.04;
        sourceGroup.add(sourceMesh);

        // Brass/obsidian corner rule trim on Layer 1
        const barGeo = new THREE.BoxGeometry(3.64, 0.03, 0.04);
        const darkTrimMat = new THREE.MeshStandardMaterial({
          color: 0x1e2128,
          roughness: 0.5,
          metalness: 0.35,
        });
        const topTrim = new THREE.Mesh(barGeo, darkTrimMat);
        topTrim.position.set(0, 0.07, -1.12);
        sourceGroup.add(topTrim);
        root.add(sourceGroup);

        // Layer 2 (Middle): Claim & Redline Sheet
        const claimGroup = new THREE.Group();
        const claimCanvas = makePaperCanvas({
          bg: '#FDFBF7',
          accent: vHex,
          kicker: `Layer 02 · Claim (${specimen.mode})`,
          title: specimen.claim,
          body: specimen.verdictSummary,
          footer: specimen.speakerMeta,
          strikeSpan: specimen.wrongSpan,
        });
        const claimTex = new THREE.CanvasTexture(claimCanvas);
        claimTex.colorSpace = THREE.SRGBColorSpace;
        claimTex.anisotropy = maxAniso;
        const claimTopMat = new THREE.MeshStandardMaterial({
          map: claimTex,
          roughness: 0.82,
          metalness: 0.0,
        });
        const claimGeo = new THREE.BoxGeometry(3.25, 0.065, 2.02);
        const claimMesh = new THREE.Mesh(claimGeo, [
          slabEdgeMat,
          slabEdgeMat,
          claimTopMat,
          slabEdgeMat,
          slabEdgeMat,
          slabEdgeMat,
        ]);
        claimMesh.castShadow = !isSoftwareGl;
        claimMesh.receiveShadow = !isSoftwareGl;
        claimGroup.add(claimMesh);
        root.add(claimGroup);

        // Layer 3 (Top): Composite Lacquer Wax Seal
        const sealGroup = new THREE.Group();
        const sealBaseGeo = new THREE.CylinderGeometry(0.68, 0.74, 0.14, 48);
        const sealMat = new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(vHex),
          roughness: 0.28,
          metalness: 0.08,
          clearcoat: 0.75,
          clearcoatRoughness: 0.2,
        });
        const sealBase = new THREE.Mesh(sealBaseGeo, sealMat);
        sealBase.castShadow = !isSoftwareGl;
        sealGroup.add(sealBase);

        const sealRimGeo = new THREE.TorusGeometry(0.56, 0.038, 12, 48);
        const sealRimMat = new THREE.MeshStandardMaterial({
          color: 0xfdfbf7,
          roughness: 0.45,
          metalness: 0.15,
        });
        const sealRim = new THREE.Mesh(sealRimGeo, sealRimMat);
        sealRim.rotation.x = Math.PI / 2;
        sealRim.position.y = 0.072;
        sealGroup.add(sealRim);

        const sealCanvas = makeSealCanvas(specimen.verdict, vHex);
        const sealTex = new THREE.CanvasTexture(sealCanvas);
        sealTex.colorSpace = THREE.SRGBColorSpace;
        sealTex.anisotropy = maxAniso;
        const sealFaceGeo = new THREE.CircleGeometry(0.54, 48);
        const sealFaceMat = new THREE.MeshStandardMaterial({
          map: sealTex,
          roughness: 0.36,
          metalness: 0.05,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        });
        const sealFace = new THREE.Mesh(sealFaceGeo, sealFaceMat);
        sealFace.rotation.x = -Math.PI / 2;
        sealFace.position.y = 0.073;
        sealGroup.add(sealFace);

        sealGroup.position.set(0.75, 0, 0.38);
        root.add(sealGroup);

        // Subtle alignment spine posts connecting exploded layers
        const postGeo = new THREE.CylinderGeometry(0.012, 0.012, 1, 8);
        const postMat = new THREE.MeshStandardMaterial({
          color: 0x6b707b,
          roughness: 0.65,
          metalness: 0.5,
          transparent: true,
          opacity: 0.55,
        });
        const postLeft = new THREE.Mesh(postGeo, postMat);
        postLeft.position.set(-1.42, 0, -0.82);
        const postRight = new THREE.Mesh(postGeo, postMat);
        postRight.position.set(1.42, 0, -0.82);
        root.add(postLeft, postRight);

        disposables.push(
          slabGeo,
          slabEdgeMat,
          sourceTex,
          sourceTopMat,
          barGeo,
          darkTrimMat,
          claimTex,
          claimTopMat,
          claimGeo,
          sealBaseGeo,
          sealMat,
          sealRimGeo,
          sealRimMat,
          sealTex,
          sealFaceGeo,
          sealFaceMat,
          postGeo,
          postMat,
        );

        // Pre-warm shaders on real GPUs
        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        // Camera spherical orbit state (damped manual pointer drag)
        const targetPos = new THREE.Vector3(0, 0.72, 0);
        let theta = 0.62;
        let phi = 0.94;
        let radius = 6.2;
        let targetTheta = theta;
        let targetPhi = phi;
        let currentExplode = explodeTargetRef.current;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        let lastResetSeen = resetSignalRef.current;

        let renderBusy = false;
        let renderDirty = false;
        let lastFrameTime = performance.now();

        const afterDraw = (cb: () => void) => {
          const gl = renderer.getContext() as WebGL2RenderingContext;
          if (!gl || typeof gl.fenceSync !== 'function') {
            frameId = window.setTimeout(cb, 80);
            return;
          }
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (cancelled) return;
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 8);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 8);
        };

        const applyTransforms = () => {
          const e = currentExplode;
          const claimY = 0.14 + e * 0.88;
          const sealY = claimY + 0.12 + e * 0.78;
          claimGroup.position.y = claimY;
          claimGroup.position.x = -0.06 * e;
          claimGroup.rotation.z = 0.025 * e;

          sealGroup.position.y = sealY;
          sealGroup.rotation.x = 0.04 * e;

          const postHeight = Math.max(0.18, sealY - 0.1);
          postLeft.scale.y = postHeight;
          postLeft.position.y = 0.06 + postHeight * 0.5;
          postRight.scale.y = postHeight;
          postRight.position.y = 0.06 + postHeight * 0.5;
          postMat.opacity = e > 0.05 ? 0.5 : 0;

          targetPos.y = 0.25 + e * 0.65;
          camera.position.set(
            targetPos.x + radius * Math.sin(phi) * Math.sin(theta),
            targetPos.y + radius * Math.cos(phi),
            targetPos.z + radius * Math.sin(phi) * Math.cos(theta),
          );
          camera.lookAt(targetPos);
        };

        const requestRender = () => {
          if (cancelled || !isVisible) return;
          if (renderBusy) {
            renderDirty = true;
            return;
          }
          renderBusy = true;
          frameId = requestAnimationFrame(() => {
            if (cancelled) return;
            renderDirty = false;
            const now = performance.now();
            const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
            lastFrameTime = now;

            if (resetSignalRef.current !== lastResetSeen) {
              lastResetSeen = resetSignalRef.current;
              targetTheta = 0.62;
              targetPhi = 0.94;
            }

            if (isSoftwareGl) {
              theta = targetTheta;
              phi = targetPhi;
              currentExplode = explodeTargetRef.current;
            } else {
              theta = THREE.MathUtils.damp(theta, targetTheta, 8, dt);
              phi = THREE.MathUtils.damp(phi, targetPhi, 8, dt);
              currentExplode = THREE.MathUtils.damp(
                currentExplode,
                explodeTargetRef.current,
                8,
                dt,
              );
            }

            applyTransforms();
            renderer.render(scene, camera);

            const stillMoving =
              !isSoftwareGl &&
              (Math.abs(theta - targetTheta) > 0.002 ||
                Math.abs(phi - targetPhi) > 0.002 ||
                Math.abs(currentExplode - explodeTargetRef.current) > 0.002);

            const done = () => {
              renderBusy = false;
              if (renderDirty || stillMoving) {
                requestRender();
              }
            };
            if (isSoftwareGl) afterDraw(done);
            else done();
          });
        };

        // Sync initial frame cleanly
        applyTransforms();
        setLoading(false);
        requestRender();

        const onPointerDown = (e: PointerEvent) => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          renderer.domElement.setPointerCapture(e.pointerId);
        };
        const onPointerMove = (e: PointerEvent) => {
          if (!dragging) return;
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;
          lastX = e.clientX;
          lastY = e.clientY;
          targetTheta -= dx * 0.008;
          targetPhi = THREE.MathUtils.clamp(targetPhi - dy * 0.007, 0.35, 1.38);
          requestRender();
        };
        const onPointerUp = (e: PointerEvent) => {
          dragging = false;
          try {
            renderer.domElement.releasePointerCapture(e.pointerId);
          } catch {
            // ignore
          }
        };

        const onContextLost = (e: Event) => {
          e.preventDefault();
          setContextLost(true);
        };
        const onContextRestored = () => {
          setContextLost(false);
          requestRender();
        };

        renderer.domElement.addEventListener('pointerdown', onPointerDown);
        renderer.domElement.addEventListener('pointermove', onPointerMove);
        renderer.domElement.addEventListener('pointerup', onPointerUp);
        renderer.domElement.addEventListener('pointercancel', onPointerUp);
        renderer.domElement.addEventListener('webglcontextlost', onContextLost);
        renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

        // ResizeObserver keeps viewport sharp across mobile/desktop switches
        const ro = new ResizeObserver((entries) => {
          const entry = entries[0];
          if (!entry || cancelled) return;
          const w = Math.max(Math.round(entry.contentRect.width), 280);
          const h = Math.max(Math.round(entry.contentRect.height), 300);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          requestRender();
        });
        ro.observe(container);

        // Pause rendering when scrolled offscreen
        const io = new IntersectionObserver(
          (entries) => {
            isVisible = Boolean(entries[0]?.isIntersecting);
            if (isVisible) requestRender();
          },
          { threshold: 0.05 },
        );
        io.observe(container);

        // Trigger re-renders when React slider/reset changes
        const pollInterval = window.setInterval(() => {
          if (
            Math.abs(explodeTargetRef.current - currentExplode) > 0.005 ||
            resetSignalRef.current !== lastResetSeen
          ) {
            requestRender();
          }
        }, 90);

        cleanupFn = () => {
          window.clearInterval(pollInterval);
          ro.disconnect();
          io.disconnect();
          renderer.domElement.removeEventListener('pointerdown', onPointerDown);
          renderer.domElement.removeEventListener('pointermove', onPointerMove);
          renderer.domElement.removeEventListener('pointerup', onPointerUp);
          renderer.domElement.removeEventListener('pointercancel', onPointerUp);
          renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
          renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
          disposables.forEach((d) => d.dispose());
          renderer.dispose();
          if (container.contains(renderer.domElement)) {
            container.removeChild(renderer.domElement);
          }
        };
      } catch (err) {
        if (!cancelled) {
          setLoading(false);
          setWebglError(
            err instanceof Error ? err.message : 'WebGL renderer unavailable on this device.',
          );
        }
      }
    };

    void init();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      cleanupFn?.();
    };
  }, [specimen]);

  return (
    <div className="border border-[var(--border-strong)] bg-[var(--bg-surface)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-main)] px-4 py-2.5">
        <span className="font-mono-tech text-xs font-semibold text-[var(--text-primary)]">
          3D Evidence Layers · {specimen.mode} ({specimen.verdict})
        </span>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[44px] cursor-pointer whitespace-nowrap border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 py-1 font-mono-tech text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--text-primary)] hover:text-[var(--bg-canvas)] sm:min-h-[36px]"
        >
          Return to 2D View
        </button>
      </div>

      <div className="relative h-[340px] w-full sm:h-[420px]">
        <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {loading && !webglError && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[var(--bg-surface)] font-mono-tech text-xs text-[var(--text-secondary)]">
            Loading 3D evidence layers…
          </div>
        )}

        {(contextLost || webglError) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[var(--bg-surface)] p-6 text-center">
            <p className="font-body text-sm text-[var(--text-secondary)]">
              {webglError ?? 'WebGL context paused on this browser.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] cursor-pointer border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-4 font-mono-tech text-xs font-semibold text-[var(--text-primary)]"
            >
              Return to 2D DOM
            </button>
          </div>
        )}
      </div>

      {/* Unified solid bottom control strip (no backdrop-blur over WebGL, zero side occlusion) */}
      <div className="flex flex-col gap-2 border-t border-[var(--border-main)] bg-[var(--bg-canvas)] px-4 py-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 items-center gap-3">
          <label
            htmlFor="explode-3d-range"
            className="font-mono-tech shrink-0 text-[11px] font-medium text-[var(--text-secondary)]"
          >
            Layer separation
          </label>
          <input
            id="explode-3d-range"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={explode}
            onChange={(e) => setExplode(Number(e.target.value))}
            className="civic-slider max-w-[220px] flex-1"
          />
          <span className="font-mono-tech w-10 shrink-0 text-right text-[11px] text-[var(--text-primary)]">
            {Math.round(explode * 100)}%
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="font-mono-tech text-[11px] text-[var(--text-muted)]">
            Drag to inspect · DPR ≤ 1.5
          </span>
          <button
            type="button"
            onClick={() => {
              setExplode(0.75);
              resetSignalRef.current += 1;
            }}
            className="min-h-[44px] cursor-pointer whitespace-nowrap border border-[var(--border-main)] px-3 font-mono-tech text-[11px] text-[var(--text-primary)] hover:border-[var(--text-primary)] sm:min-h-[34px]"
          >
            Reset view
          </button>
        </div>
      </div>
    </div>
  );
};

export default EvidenceStack3D;
