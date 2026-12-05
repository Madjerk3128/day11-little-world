import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import stitchIslandImg from '../assets/stitch-island.png';
import {
  ISLAND_LOCATIONS,
  type ExperienceStage,
  type LocationId,
} from '../data/islandData';
import { FallbackIsland3D } from './FallbackIsland3D';

interface StitchIsland3DProps {
  stage: ExperienceStage;
  activeLocation: LocationId | null;
  resetCameraNonce: number;
  forceFallback?: boolean;
  onTeddyClick: () => void;
  onModeChange?: (mode: 'webgl' | 'fallback') => void;
}

function checkWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const c = document.createElement('canvas');
    return Boolean(
      c.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
        c.getContext('webgl', { failIfMajorPerformanceCaveat: false })
    );
  } catch {
    return false;
  }
}

// Create fibrous mottled brown plush fur texture + shell fuzz alpha map
function createPlushFurTextures() {
  const size = 256;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cctx = colorCanvas.getContext('2d')!;
  cctx.fillStyle = '#9e6836';
  cctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 3 + Math.random() * 5;
    const ang = Math.random() * Math.PI * 2;
    cctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(209, 152, 92, 0.55)'
        : i % 3 === 1
          ? 'rgba(105, 62, 24, 0.55)'
          : 'rgba(163, 108, 56, 0.45)';
    cctx.lineWidth = 1.2 + Math.random() * 1.1;
    cctx.beginPath();
    cctx.moveTo(x, y);
    cctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    cctx.stroke();
  }

  const shellCanvas = document.createElement('canvas');
  shellCanvas.width = size;
  shellCanvas.height = size;
  const sctx = shellCanvas.getContext('2d')!;
  sctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.8 + Math.random() * 1.4;
    sctx.fillStyle =
      i % 2 === 0 ? 'rgba(202, 144, 84, 0.72)' : 'rgba(128, 78, 34, 0.72)';
    sctx.beginPath();
    sctx.arc(x, y, r, 0, Math.PI * 2);
    sctx.fill();
  }

  const furColorTex = new THREE.CanvasTexture(colorCanvas);
  furColorTex.wrapS = THREE.RepeatWrapping;
  furColorTex.wrapT = THREE.RepeatWrapping;
  furColorTex.repeat.set(2, 2);
  furColorTex.colorSpace = THREE.SRGBColorSpace;

  const furShellTex = new THREE.CanvasTexture(shellCanvas);
  furShellTex.wrapS = THREE.RepeatWrapping;
  furShellTex.wrapT = THREE.RepeatWrapping;
  furShellTex.repeat.set(3, 3);
  furShellTex.colorSpace = THREE.SRGBColorSpace;

  return { furColorTex, furShellTex };
}

function addPlushPart(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  baseMat: THREE.Material,
  shellMat: THREE.Material,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1]
) {
  const holder = new THREE.Group();
  holder.position.set(...pos);
  holder.rotation.set(...rot);
  holder.scale.set(...scale);

  const core = new THREE.Mesh(geo, baseMat);
  core.castShadow = true;
  core.receiveShadow = true;
  holder.add(core);

  // 3 concentric plush fur shell layers for soft fuzzy silhouette (never plastic!)
  [1.03, 1.06, 1.09].forEach((s) => {
    const shell = new THREE.Mesh(geo, shellMat);
    shell.scale.set(s, s, s);
    holder.add(shell);
  });

  parent.add(holder);
  return holder;
}

export function StitchIsland3D({
  stage,
  activeLocation,
  resetCameraNonce,
  forceFallback = false,
  onTeddyClick,
  onModeChange,
}: StitchIsland3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglOk] = useState<boolean>(() => checkWebGL());
  const useFallback = forceFallback || !webglOk;

  const stageRef = useRef(stage);
  const locRef = useRef(activeLocation);
  const resetRef = useRef(resetCameraNonce);
  const onTeddyClickRef = useRef(onTeddyClick);

  stageRef.current = stage;
  locRef.current = activeLocation;
  onTeddyClickRef.current = onTeddyClick;

  // Interactive camera drag/zoom offsets
  const dragOffsetRef = useRef({ yaw: 0, pitch: 0, zoomDelta: 0 });

  useEffect(() => {
    if (resetCameraNonce !== resetRef.current) {
      resetRef.current = resetCameraNonce;
      dragOffsetRef.current = { yaw: 0, pitch: 0, zoomDelta: 0 };
    }
  }, [resetCameraNonce]);

  useEffect(() => {
    onModeChange?.(useFallback ? 'fallback' : 'webgl');
  }, [useFallback, onModeChange]);

  useEffect(() => {
    if (useFallback) return;
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#160e24');

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 9.2);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Warm sunset & soft studio lighting for the Teddy & Stitch diorama
    const hemiLight = new THREE.HemisphereLight('#ffe3d4', '#2a1d3d', 1.35);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight('#ffd39c', 1.75);
    sunLight.position.set(3.5, 4.5, 5.5);
    sunLight.castShadow = true;
    scene.add(sunLight);

    const rimLight = new THREE.PointLight('#ff9ebb', 1.5, 18);
    rimLight.position.set(-4, 2.5, 3);
    scene.add(rimLight);

    const pinkIslandLight = new THREE.PointLight('#ff85b3', 0.0, 16);
    pinkIslandLight.position.set(0, 0.6, 3.8);
    scene.add(pinkIslandLight);

    // Exact Google Stitch Island Diorama Backdrop (gently curved 3D panoramic mesh!)
    const loader = new THREE.TextureLoader();
    const islandTex = loader.load(stitchIslandImg);
    islandTex.colorSpace = THREE.SRGBColorSpace;

    const backdropGeo = new THREE.PlaneGeometry(16, 9, 40, 24);
    const posAttr = backdropGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      // Subtle concave panoramic curvature + slight island center depth lift
      const dist = Math.hypot(vx * 0.12, vy * 0.18);
      const zCurve = Math.max(-0.5, 0.45 - dist * 0.55);
      posAttr.setZ(i, zCurve);
    }
    backdropGeo.computeVertexNormals();

    const backdropMat = new THREE.MeshBasicMaterial({
      map: islandTex,
    });
    const islandMesh = new THREE.Mesh(backdropGeo, backdropMat);
    islandMesh.position.set(0, 0, -1.6);
    scene.add(islandMesh);

    // Animated Rainbow Shimmer Arc (Scene 6)
    const rainbowGroup = new THREE.Group();
    const rbCols = ['#ff7eb3', '#ffae70', '#ffe36e', '#7ee8a2', '#70cfff'];
    rbCols.forEach((col, i) => {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(1.15 - i * 0.07, 0.022, 8, 42, Math.PI),
        new THREE.MeshBasicMaterial({
          color: col,
          transparent: true,
          opacity: 0.0,
        })
      );
      rainbowGroup.add(arc);
    });
    rainbowGroup.position.set(0.15, -0.45, 0.4);
    scene.add(rainbowGroup);

    // Peaceful Lake Water Ripple Rings (Scene 7)
    const rippleGroup = new THREE.Group();
    const ripples: THREE.Mesh[] = [];
    for (let r = 0; r < 3; r++) {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(0.18, 0.22, 32),
        new THREE.MeshBasicMaterial({
          color: '#b8f3ff',
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
        })
      );
      ring.rotation.x = -Math.PI / 2.4;
      rippleGroup.add(ring);
      ripples.push(ring);
    }
    rippleGroup.position.set(-1.35, -0.55, 0.8);
    scene.add(rippleGroup);

    // Glowing Fireflies / Sunset Sparkles
    const fireflyGeo = new THREE.SphereGeometry(0.032, 8, 8);
    const fireflyMat = new THREE.MeshBasicMaterial({
      color: '#ffe89e',
      transparent: true,
      opacity: 0.85,
    });
    const fireflies: { mesh: THREE.Mesh; base: THREE.Vector3; phase: number }[] = [];
    for (let i = 0; i < 24; i++) {
      const m = new THREE.Mesh(fireflyGeo, fireflyMat);
      const base = new THREE.Vector3(
        (Math.random() - 0.5) * 8.5,
        (Math.random() - 0.45) * 4.2,
        0.5 + Math.random() * 2.2
      );
      m.position.copy(base);
      scene.add(m);
      fireflies.push({ mesh: m, base, phase: Math.random() * Math.PI * 2 });
    }

    // 3D Fluttering Butterflies
    const butterflies: {
      grp: THREE.Group;
      wingL: THREE.Mesh;
      wingR: THREE.Mesh;
      base: THREE.Vector3;
      phase: number;
    }[] = [];
    const wingGeo = new THREE.PlaneGeometry(0.11, 0.08);
    for (let b = 0; b < 6; b++) {
      const grp = new THREE.Group();
      const mat = new THREE.MeshBasicMaterial({
        color: b % 2 === 0 ? '#ffb1c7' : '#ffd980',
        side: THREE.DoubleSide,
      });
      const wingL = new THREE.Mesh(wingGeo, mat);
      wingL.position.x = -0.055;
      const wingR = new THREE.Mesh(wingGeo, mat);
      wingR.position.x = 0.055;
      grp.add(wingL, wingR);
      const base = new THREE.Vector3(
        -2.8 + Math.random() * 5.2,
        -0.8 + Math.random() * 1.8,
        1.2 + Math.random() * 1.2
      );
      grp.position.copy(base);
      scene.add(grp);
      butterflies.push({ grp, wingL, wingR, base, phase: b * 1.1 });
    }

    // =========================================================================
    // REALISTIC MULTI-SHELL PLUSH TEDDY BEAR (Matching Reference Photo)
    // =========================================================================
    const { furColorTex, furShellTex } = createPlushFurTextures();
    const plushBaseMat = new THREE.MeshStandardMaterial({
      map: furColorTex,
      bumpMap: furColorTex,
      bumpScale: 0.035,
      roughness: 0.94,
      metalness: 0.0,
    });
    const plushShellMat = new THREE.MeshStandardMaterial({
      map: furShellTex,
      alphaMap: furShellTex,
      transparent: true,
      opacity: 0.72,
      roughness: 0.98,
      metalness: 0.0,
      depthWrite: false,
    });
    const fleeceMat = new THREE.MeshStandardMaterial({
      color: '#ecd8be',
      bumpMap: furColorTex,
      bumpScale: 0.015,
      roughness: 0.92,
      metalness: 0.0,
    });
    const padMat = new THREE.MeshStandardMaterial({
      color: '#cdb290',
      bumpMap: furColorTex,
      bumpScale: 0.02,
      roughness: 0.92,
    });
    const noseMat = new THREE.MeshStandardMaterial({
      color: '#4a2715',
      roughness: 0.75,
    });
    const eyeMat = new THREE.MeshStandardMaterial({
      color: '#0c0806',
      roughness: 0.06,
      metalness: 0.15,
    });

    const teddyRoot = new THREE.Group();
    teddyRoot.position.set(-1.8, -1.1, 2.1);
    teddyRoot.scale.set(0.75, 0.75, 0.75);
    scene.add(teddyRoot);

    const sphereGeo = new THREE.SphereGeometry(1, 28, 22);

    // Torso (plump cuddly sitting body)
    const torsoGroup = addPlushPart(
      teddyRoot,
      sphereGeo,
      plushBaseMat,
      plushShellMat,
      [0, 0.34, 0],
      [0, 0, 0],
      [0.33, 0.36, 0.29]
    );

    // Head Pivot
    const headPivot = new THREE.Group();
    headPivot.position.set(0, 0.68, 0.02);
    teddyRoot.add(headPivot);

    addPlushPart(
      headPivot,
      sphereGeo,
      plushBaseMat,
      plushShellMat,
      [0, 0.22, 0.02],
      [0, 0, 0],
      [0.34, 0.31, 0.31]
    );

    // Round Teddy Ears
    addPlushPart(
      headPivot,
      sphereGeo,
      plushBaseMat,
      plushShellMat,
      [-0.25, 0.45, -0.02],
      [0, 0, 0.35],
      [0.125, 0.125, 0.075]
    );
    addPlushPart(
      headPivot,
      sphereGeo,
      plushBaseMat,
      plushShellMat,
      [0.25, 0.45, -0.02],
      [0, 0, -0.35],
      [0.125, 0.125, 0.075]
    );

    // Cream Muzzle
    const muzzle = new THREE.Mesh(sphereGeo, fleeceMat);
    muzzle.position.set(0, 0.13, 0.27);
    muzzle.scale.set(0.16, 0.125, 0.11);
    headPivot.add(muzzle);

    // Dark Brown Nose
    const nose = new THREE.Mesh(sphereGeo, noseMat);
    nose.position.set(0, 0.18, 0.37);
    nose.scale.set(0.062, 0.044, 0.042);
    headPivot.add(nose);

    // Stitched Smile
    const smileGeo = new THREE.TorusGeometry(0.055, 0.007, 8, 18, Math.PI * 0.75);
    const smile = new THREE.Mesh(smileGeo, noseMat);
    smile.position.set(0, 0.135, 0.368);
    smile.rotation.z = Math.PI * 1.12;
    headPivot.add(smile);

    // Shiny Black Eyes + Catchlights + Eyelids
    const eyelids: THREE.Mesh[] = [];
    [-1, 1].forEach((s) => {
      const eye = new THREE.Mesh(sphereGeo, eyeMat);
      eye.position.set(s * 0.12, 0.27, 0.285);
      eye.scale.set(0.036, 0.036, 0.03);
      headPivot.add(eye);

      const catchlight = new THREE.Mesh(
        sphereGeo,
        new THREE.MeshBasicMaterial({ color: '#ffffff' })
      );
      catchlight.position.set(s * 0.12 + 0.01, 0.282, 0.312);
      catchlight.scale.set(0.01, 0.01, 0.008);
      headPivot.add(catchlight);

      const lid = new THREE.Mesh(sphereGeo, plushBaseMat);
      lid.position.set(s * 0.12, 0.28, 0.288);
      lid.scale.set(0.042, 0.004, 0.036);
      headPivot.add(lid);
      eyelids.push(lid);
    });

    // Plush Arms (Shoulder Pivots for natural wave & raised-paw surprise)
    const armLPivot = new THREE.Group();
    armLPivot.position.set(-0.27, 0.54, 0.04);
    teddyRoot.add(armLPivot);
    addPlushPart(
      armLPivot,
      sphereGeo,
      plushBaseMat,
      plushShellMat,
      [-0.07, -0.16, 0.09],
      [-0.4, 0, -0.25],
      [0.115, 0.21, 0.115]
    );

    const armRPivot = new THREE.Group();
    armRPivot.position.set(0.27, 0.54, 0.04);
    teddyRoot.add(armRPivot);
    addPlushPart(
      armRPivot,
      sphereGeo,
      plushBaseMat,
      plushShellMat,
      [0.07, -0.16, 0.09],
      [-0.4, 0, 0.25],
      [0.115, 0.21, 0.115]
    );

    // Sitting Plump Legs + Tan-Cream Foot Pads
    [-1, 1].forEach((s) => {
      addPlushPart(
        teddyRoot,
        sphereGeo,
        plushBaseMat,
        plushShellMat,
        [s * 0.2, 0.12, 0.23],
        [-1.32, s * 0.36, 0],
        [0.135, 0.24, 0.135]
      );
      const pad = new THREE.Mesh(sphereGeo, padMat);
      pad.position.set(s * 0.27, 0.14, 0.44);
      pad.rotation.set(-0.25, s * 0.36, 0);
      pad.scale.set(0.095, 0.125, 0.03);
      teddyRoot.add(pad);
    });

    // Glowing Pink Heart Surprise (between paws in Scene 9-10)
    const heartGroup = new THREE.Group();
    const heartShape = new THREE.Shape();
    heartShape.moveTo(0, 0.08);
    heartShape.bezierCurveTo(0.08, 0.18, 0.24, 0.14, 0.24, 0.02);
    heartShape.bezierCurveTo(0.24, -0.1, 0.08, -0.18, 0, -0.25);
    heartShape.bezierCurveTo(-0.08, -0.18, -0.24, -0.1, -0.24, 0.02);
    heartShape.bezierCurveTo(-0.24, 0.14, -0.08, 0.18, 0, 0.08);
    const heartGeo = new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 4,
    });
    heartGeo.center();
    const heartMesh = new THREE.Mesh(
      heartGeo,
      new THREE.MeshStandardMaterial({
        color: '#ff85b3',
        emissive: '#ff4f8b',
        emissiveIntensity: 0.9,
        roughness: 0.25,
      })
    );
    heartGroup.add(heartMesh);
    heartGroup.position.set(0, 0.62, 0.42);
    heartGroup.scale.set(0.001, 0.001, 0.001);
    teddyRoot.add(heartGroup);

    // Raycaster to detect direct clicks on the 3D Teddy Bear
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let dragging = false;
    let movedDist = 0;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      movedDist = 0;
      lastX = e.clientX;
      lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      movedDist += Math.hypot(dx, dy);
      lastX = e.clientX;
      lastY = e.clientY;
      dragOffsetRef.current.yaw = THREE.MathUtils.clamp(
        dragOffsetRef.current.yaw + dx * 0.0028,
        -0.55,
        0.55
      );
      dragOffsetRef.current.pitch = THREE.MathUtils.clamp(
        dragOffsetRef.current.pitch + dy * 0.0022,
        -0.35,
        0.35
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (movedDist < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const hits = raycaster.intersectObject(teddyRoot, true);
        if (hits.length > 0) {
          onTeddyClickRef.current();
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      dragOffsetRef.current.zoomDelta = THREE.MathUtils.clamp(
        dragOffsetRef.current.zoomDelta + e.deltaY * 0.0022,
        -2.2,
        2.4
      );
    };

    const dom = renderer.domElement;
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const st = stageRef.current;
      const locId = locRef.current;
      const isMobile = (container.clientWidth || window.innerWidth) < 768;

      // Camera target per stage & location
      let targetCamX = 0;
      let targetCamY = 0.05;
      let targetCamZ = isMobile ? 10.8 : 8.6;

      if (st === 'invitation') {
        targetCamZ = isMobile ? 12.2 : 9.8;
      } else if (st === 'welcome' || st === 'teddy_intro') {
        targetCamX = -0.7;
        targetCamY = -0.3;
        targetCamZ = isMobile ? 9.5 : 7.3;
      } else if (st === 'explore' && locId) {
        const found = ISLAND_LOCATIONS.find((l) => l.id === locId);
        if (found) {
          targetCamX = found.focus3D.camX;
          targetCamY = found.focus3D.camY;
          targetCamZ = found.focus3D.camZ + (isMobile ? 2.1 : 0);
        }
      } else if (st === 'surprise' || st === 'finale') {
        targetCamX = 0;
        targetCamY = 0;
        targetCamZ = isMobile ? 9.2 : 7.0;
      }

      const d = dragOffsetRef.current;
      const desiredX = targetCamX + d.yaw * 2.2;
      const desiredY = targetCamY - d.pitch * 1.4;
      const desiredZ = THREE.MathUtils.clamp(
        targetCamZ + d.zoomDelta,
        4.4,
        13.5
      );

      camera.position.x += (desiredX - camera.position.x) * 0.045;
      camera.position.y += (desiredY - camera.position.y) * 0.045;
      camera.position.z += (desiredZ - camera.position.z) * 0.045;
      camera.lookAt(desiredX * 0.55, desiredY * 0.55, 0);

      // Teddy target position & animated behavior
      let tx = -1.6;
      let ty = -1.05;
      let tz = 2.0;
      let tyaw = 0.25;
      let tScale = 0.72;

      if (st === 'invitation') {
        tx = -1.4;
        ty = -1.25;
        tz = 1.6;
        tScale = 0.45;
      } else if (st === 'teddy_intro') {
        tx = -1.1;
        ty = -0.95;
        tz = 2.4;
        tyaw = 0.22;
        tScale = 0.88;
      } else if (st === 'explore' && locId) {
        const found = ISLAND_LOCATIONS.find((l) => l.id === locId);
        if (found) {
          tx = found.focus3D.teddyX;
          ty = found.focus3D.teddyY;
          tz = found.focus3D.teddyZ;
          tyaw = found.focus3D.yaw;
          tScale = 0.82;
          if (locId === 'bridge') {
            tx += Math.sin(t * 0.7) * 0.65;
            tyaw = Math.cos(t * 0.7) > 0 ? 0.55 : -0.55;
          } else if (locId === 'sunset') {
            tx += Math.sin(t * 1.5) * 0.16;
            ty += Math.abs(Math.sin(t * 1.5)) * 0.08;
          }
        }
      } else if (st === 'surprise' || st === 'finale') {
        tx = 0;
        ty = st === 'finale' ? -0.45 : -0.65;
        tz = 2.9;
        tyaw = 0;
        tScale = 1.05;
      }

      const distMove = Math.hypot(tx - teddyRoot.position.x, tz - teddyRoot.position.z);
      teddyRoot.position.x += (tx - teddyRoot.position.x) * 0.055;
      teddyRoot.position.z += (tz - teddyRoot.position.z) * 0.055;
      const hop = distMove > 0.06 ? Math.abs(Math.sin(t * 8)) * 0.07 : 0;
      teddyRoot.position.y += (ty + hop - teddyRoot.position.y) * 0.07;
      teddyRoot.rotation.y += (tyaw - teddyRoot.rotation.y) * 0.07;
      teddyRoot.scale.setScalar(
        teddyRoot.scale.x + (tScale - teddyRoot.scale.x) * 0.06
      );

      // Teddy natural breathing
      torsoGroup.scale.y = 0.36 * (1 + Math.sin(t * 2.2) * 0.028);

      // Teddy head turn & tilt
      let headYaw = Math.sin(t * 0.8) * 0.09;
      let headTilt = Math.cos(t * 0.9) * 0.04;
      if (st === 'teddy_intro') {
        headYaw = 0.18 + Math.sin(t * 1.5) * 0.06;
        headTilt = 0.12;
      } else if (locId === 'lake') {
        headYaw = -0.35;
      }
      headPivot.rotation.y += (headYaw - headPivot.rotation.y) * 0.08;
      headPivot.rotation.z += (headTilt - headPivot.rotation.z) * 0.08;

      // Natural blinking every ~3.4s
      const bPhase = t % 3.4;
      const lidH =
        bPhase < 0.15 ? 0.04 * Math.sin((bPhase / 0.15) * Math.PI) : 0.004;
      eyelids.forEach((lid) => {
        lid.scale.y = Math.max(0.004, lidH);
      });

      // Teddy arm wave & Scene 9 raised paws
      let targetArmR = Math.sin(t * 1.5) * 0.06;
      let targetArmL = -Math.sin(t * 1.3 + 1) * 0.06;
      if (st === 'teddy_intro' || st === 'finale') {
        targetArmR = 1.65 + Math.sin(t * 5.2) * 0.38;
      } else if (st === 'surprise') {
        targetArmR = 1.45 + Math.sin(t * 2.4) * 0.12;
        targetArmL = -1.45 - Math.sin(t * 2.4) * 0.12;
      }
      armRPivot.rotation.z += (targetArmR - armRPivot.rotation.z) * 0.12;
      armLPivot.rotation.z += (targetArmL - armLPivot.rotation.z) * 0.12;

      // Glowing heart surprise floats toward camera in Scene 9-10
      const showHeart = st === 'surprise' || st === 'finale';
      const targetHeartScale = showHeart ? 1.05 + Math.sin(t * 3) * 0.1 : 0.001;
      heartGroup.scale.setScalar(
        heartGroup.scale.x + (targetHeartScale - heartGroup.scale.x) * 0.08
      );
      heartGroup.position.z = showHeart ? 0.55 + Math.sin(t * 2.2) * 0.12 : 0.42;
      heartGroup.rotation.y = Math.sin(t * 1.4) * 0.28;

      // Pink Island Aura Glow in Scene 9-10
      const targetPink = showHeart ? 2.4 : 0;
      pinkIslandLight.intensity += (targetPink - pinkIslandLight.intensity) * 0.05;

      // Rainbow shimmer in Scene 6
      rainbowGroup.children.forEach((child, idx) => {
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        const targetOp = locId === 'bridge' ? 0.58 - idx * 0.05 : 0.0;
        mat.opacity += (targetOp - mat.opacity) * 0.06;
      });

      // Peaceful Lake water ripples in Scene 7
      ripples.forEach((ring, idx) => {
        const mat = ring.material as THREE.MeshBasicMaterial;
        if (locId === 'lake') {
          const p = ((t * 0.45 + idx * 0.33) % 1);
          ring.scale.setScalar(0.5 + p * 2.2);
          mat.opacity = (1 - p) * 0.65;
        } else {
          mat.opacity += (0 - mat.opacity) * 0.1;
        }
      });

      // Fireflies floating
      fireflies.forEach((f) => {
        f.mesh.position.y = f.base.y + Math.sin(t * 1.4 + f.phase) * 0.18;
        f.mesh.position.x = f.base.x + Math.cos(t * 0.9 + f.phase) * 0.14;
      });

      // Butterflies fluttering
      butterflies.forEach((b) => {
        const flap = Math.sin(t * 14 + b.phase) * 0.75;
        b.wingL.rotation.y = flap;
        b.wingR.rotation.y = -flap;
        b.grp.position.x = b.base.x + Math.sin(t * 0.8 + b.phase) * 0.45;
        b.grp.position.y = b.base.y + Math.cos(t * 1.3 + b.phase) * 0.22;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    };
  }, [useFallback]);

  if (useFallback) {
    return (
      <FallbackIsland3D
        stage={stage}
        activeLocation={activeLocation}
        onTeddyClick={onTeddyClick}
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#120b1a]">
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
    </div>
  );
}
