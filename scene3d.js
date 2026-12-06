/**
 * scene3d.js — Procedural Three.js WebGL Choreography ("Autonomous Telemetry Lab")
 *
 * Single persistent <canvas> using setScissor/setViewport for:
 *  1. Ambient Telemetry Lattice + Footer Orbital Burst Shockwave
 *  2. Hero Stage: PID-Stabilized Neural Gyro Core (real-time cursor disturbance & click pulse)
 *  3. Core AI Milestones Viewport (STS412, Multi-Agent Triangle, CNN Feature Planes)
 *  4. Selected Projects Blueprint Viewport (CEFM, Kumaran, Self-Balancing Robot, PROTOBERG, Power BI, E-Yantra)
 */

import * as THREE from 'three';

const THEMES = {
  light: {
    ink: 0x0E1116,
    muted: 0x5B6574,
    grid: 0xC4CBBF,
    accent: 0x0055FF,
    status: 0x059669,
    amber: 0xD97706,
    planeOpacity: 0.11,
    ambientOpacity: 0.34,
  },
  dark: {
    ink: 0xF1F3F5,
    muted: 0x6F7A89,
    grid: 0x1F2732,
    accent: 0x00E5FF,
    status: 0x10B981,
    amber: 0xFFB020,
    planeOpacity: 0.14,
    ambientOpacity: 0.42,
  },
};

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Helper to create crisp wireframe edges for any BufferGeometry.
 */
function makeEdges(geometry, material) {
  const edges = new THREE.EdgesGeometry(geometry);
  geometry.dispose();
  return new THREE.LineSegments(edges, material);
}

/**
 * Helper to create a clean CAD reference floor grid.
 */
function makeCadGrid(size, divisions, material) {
  const half = size / 2;
  const step = size / divisions;
  const vertices = [];
  for (let i = 0; i <= divisions; i++) {
    const p = -half + i * step;
    vertices.push(-half, 0, p, half, 0, p);
    vertices.push(p, 0, -half, p, 0, half);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  return new THREE.LineSegments(geo, material);
}

/**
 * Initialize and manage the single persistent Three.js engine.
 */
export function createTelemetryEngine(options) {
  const {
    canvas,
    heroStageEl,
    milestoneStageEl,
    projectStageEl,
    initialTheme = 'light',
    initialActive = true,
    onHeroTelemetry,
  } = options;

  if (!canvas) {
    return { supported: false };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    return { supported: false, error: err };
  }

  if (!renderer.getContext()) {
    return { supported: false };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.setScissorTest(true);

  const palette = THEMES[initialTheme] || THEMES.light;

  // Shared Dynamic Materials (updated cleanly in O(1) on theme toggle)
  const mats = {
    inkLine: new THREE.LineBasicMaterial({ color: palette.ink, transparent: true, opacity: 0.82 }),
    mutedLine: new THREE.LineBasicMaterial({ color: palette.muted, transparent: true, opacity: 0.42 }),
    gridLine: new THREE.LineBasicMaterial({ color: palette.grid, transparent: true, opacity: 0.52 }),
    accentLine: new THREE.LineBasicMaterial({ color: palette.accent, transparent: true, opacity: 0.92 }),
    statusLine: new THREE.LineBasicMaterial({ color: palette.status, transparent: true, opacity: 0.88 }),
    amberLine: new THREE.LineBasicMaterial({ color: palette.amber, transparent: true, opacity: 0.88 }),
    inkSolid: new THREE.MeshBasicMaterial({ color: palette.ink, wireframe: false }),
    accentSolid: new THREE.MeshBasicMaterial({ color: palette.accent }),
    statusSolid: new THREE.MeshBasicMaterial({ color: palette.status }),
    amberSolid: new THREE.MeshBasicMaterial({ color: palette.amber }),
    translucentAccent: new THREE.MeshBasicMaterial({
      color: palette.accent,
      transparent: true,
      opacity: palette.planeOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    translucentInk: new THREE.MeshBasicMaterial({
      color: palette.ink,
      transparent: true,
      opacity: palette.planeOpacity * 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    pulseRing: new THREE.MeshBasicMaterial({
      color: palette.accent,
      transparent: true,
      opacity: 0,
      wireframe: true,
    }),
  };

  // =========================================================================
  // 1. AMBIENT BACKGROUND SCENE (Coordinate Lattice + Orbital Impulse Burst)
  // =========================================================================
  const ambientScene = new THREE.Scene();
  const ambientCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  ambientCamera.position.set(0, 0, 14);

  const ambientCount = 190;
  const ambientPos = new Float32Array(ambientCount * 3);
  const ambientSeed = new Float32Array(ambientCount);
  for (let i = 0; i < ambientCount; i++) {
    ambientPos[i * 3] = (Math.random() - 0.5) * 24;
    ambientPos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    ambientPos[i * 3 + 2] = (Math.random() - 0.5) * 8 - 2;
    ambientSeed[i] = Math.random() * Math.PI * 2;
  }
  const ambientGeo = new THREE.BufferGeometry();
  ambientGeo.setAttribute('position', new THREE.BufferAttribute(ambientPos, 3));
  ambientGeo.setAttribute('aSeed', new THREE.BufferAttribute(ambientSeed, 1));

  const ambientUniforms = {
    uTime: { value: 0 },
    uImpulseAge: { value: 10.0 },
    uImpulseOrigin: { value: new THREE.Vector2(0, 0) },
    uColor: { value: new THREE.Color(palette.muted) },
    uAccent: { value: new THREE.Color(palette.accent) },
    uBaseOpacity: { value: palette.ambientOpacity },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };

  const ambientPointMat = new THREE.ShaderMaterial({
    uniforms: ambientUniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      attribute float aSeed;
      uniform float uTime;
      uniform float uImpulseAge;
      uniform vec2 uImpulseOrigin;
      uniform float uPixelRatio;
      varying float vBoost;

      void main() {
        vec3 p = position;
        p.y += sin(uTime * 0.45 + aSeed) * 0.14;
        p.x += cos(uTime * 0.32 + aSeed * 1.3) * 0.10;

        float dist = distance(p.xy, uImpulseOrigin);
        float waveRadius = uImpulseAge * 13.0;
        float wave = exp(-pow(dist - waveRadius, 2.0) * 0.35) * step(uImpulseAge, 2.6);
        p.z += wave * 1.8;
        vBoost = clamp(wave, 0.0, 1.0);

        vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
        gl_PointSize = (2.8 + vBoost * 4.5) * uPixelRatio * (10.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform vec3 uAccent;
      uniform float uBaseOpacity;
      varying float vBoost;

      void main() {
        float d = length(gl_PointCoord - vec2(0.5));
        if (d > 0.5) discard;
        vec3 col = mix(uColor, uAccent, vBoost);
        float alpha = uBaseOpacity + vBoost * 0.65;
        gl_FragColor = vec4(col, alpha * (1.0 - d * 1.4));
      }
    `,
  });

  const ambientPoints = new THREE.Points(ambientGeo, ambientPointMat);
  ambientScene.add(ambientPoints);

  // Expanding Orbital Burst Rings for Footer Impulse Callback
  const burstGroup = new THREE.Group();
  const burstRings = [];
  for (let i = 0; i < 3; i++) {
    const ringMat = new THREE.LineBasicMaterial({
      color: i === 1 ? palette.status : palette.accent,
      transparent: true,
      opacity: 0,
    });
    const ring = makeEdges(new THREE.TorusGeometry(1, 0.015, 6, 72), ringMat);
    ring.userData = { mat: ringMat, delay: i * 0.14 };
    burstGroup.add(ring);
    burstRings.push(ring);
  }
  ambientScene.add(burstGroup);

  // =========================================================================
  // 2. HERO SCENE — "PID-Stabilized Neural Gyro Core"
  // =========================================================================
  const heroScene = new THREE.Scene();
  const heroCamera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
  heroCamera.position.set(0, 0.25, 6.2);
  heroCamera.lookAt(0, 0, 0);

  const heroAssembly = new THREE.Group();
  heroScene.add(heroAssembly);

  // Outer calibrated gimbal ring + 36 vernier degree ticks
  const outerGimbal = new THREE.Group();
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.015, 10, 96),
    mats.inkSolid
  );
  outerGimbal.add(outerRing);

  const tickGeo = new THREE.BoxGeometry(0.014, 0.075, 0.014);
  const tickInstanced = new THREE.InstancedMesh(tickGeo, mats.inkSolid, 36);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 36; i++) {
    const angle = (i / 36) * Math.PI * 2;
    const isMajor = i % 3 === 0;
    dummy.position.set(Math.cos(angle) * 1.86, Math.sin(angle) * 1.86, 0);
    dummy.rotation.set(0, 0, angle + Math.PI / 2);
    dummy.scale.set(isMajor ? 1.4 : 0.8, isMajor ? 1.5 : 0.7, 1);
    dummy.updateMatrix();
    tickInstanced.setMatrixAt(i, dummy.matrix);
  }
  outerGimbal.add(tickInstanced);
  heroAssembly.add(outerGimbal);

  // Middle pitch gimbal ring
  const midGimbal = new THREE.Group();
  const midRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.017, 10, 80),
    mats.accentSolid
  );
  midRing.rotation.x = Math.PI / 3;
  midGimbal.add(midRing);

  // 4 bearing nodes on middle ring
  const bearingGeo = new THREE.BoxGeometry(0.06, 0.06, 0.06);
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    const pin = makeEdges(bearingGeo.clone(), mats.inkLine);
    pin.position.set(Math.cos(a) * 1.38, Math.sin(a) * 1.38 * Math.cos(Math.PI / 3), Math.sin(a) * 1.38 * Math.sin(Math.PI / 3));
    midGimbal.add(pin);
  }
  bearingGeo.dispose();
  heroAssembly.add(midGimbal);

  // Inner roll gimbal ring
  const innerGimbal = new THREE.Group();
  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.02, 0.013, 10, 64),
    mats.inkSolid
  );
  innerRing.rotation.y = Math.PI / 2.6;
  innerGimbal.add(innerRing);
  heroAssembly.add(innerGimbal);

  // Icosahedral Neural Core
  const neuralCore = new THREE.Group();
  const coreIcoGeo = new THREE.IcosahedronGeometry(0.58, 1);
  const coreWire = makeEdges(coreIcoGeo.clone(), mats.accentLine);
  neuralCore.add(coreWire);

  const coreInner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.42, 0),
    mats.translucentAccent
  );
  neuralCore.add(coreInner);

  // Deduplicate vertices of IcosahedronGeometry(0.58, 1) for clean neural nodes
  const posAttr = coreIcoGeo.getAttribute('position');
  const uniqueVerts = [];
  const seenKeys = new Set();
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const y = posAttr.getY(i);
    const z = posAttr.getZ(i);
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      uniqueVerts.push(new THREE.Vector3(x, y, z));
    }
  }
  coreIcoGeo.dispose();

  const nodeMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.025, 8, 8),
    mats.inkSolid,
    uniqueVerts.length
  );
  uniqueVerts.forEach((v, idx) => {
    dummy.position.copy(v);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    nodeMesh.setMatrixAt(idx, dummy.matrix);
  });
  neuralCore.add(nodeMesh);
  heroAssembly.add(neuralCore);

  // 3 Orbiting Autonomous Agent Satellites + Dynamic Telemetry Vectors
  const agentColors = [mats.statusSolid, mats.accentSolid, mats.amberSolid];
  const agentConfigs = [
    { radius: 1.54, speed: 0.72, tiltX: 0.48, tiltZ: 0.25, phase: 0 },
    { radius: 1.46, speed: -0.58, tiltX: -0.62, tiltZ: 0.78, phase: 2.1 },
    { radius: 1.62, speed: 0.46, tiltX: 0.92, tiltZ: -0.52, phase: 4.2 },
  ];
  const satellites = [];
  const telemetryVectorsPos = new Float32Array(3 * 2 * 3);
  const telemetryVectorsGeo = new THREE.BufferGeometry();
  telemetryVectorsGeo.setAttribute('position', new THREE.BufferAttribute(telemetryVectorsPos, 3));
  const telemetryVectors = new THREE.LineSegments(telemetryVectorsGeo, mats.accentLine);
  heroAssembly.add(telemetryVectors);

  agentConfigs.forEach((cfg, idx) => {
    const orbitPlane = new THREE.Group();
    orbitPlane.rotation.set(cfg.tiltX, 0, cfg.tiltZ);
    const orbitPath = new THREE.LineLoop(
      createCirclePoints(cfg.radius, 64),
      mats.mutedLine
    );
    orbitPath.rotation.x = Math.PI / 2;
    orbitPlane.add(orbitPath);

    const sat = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.072, 0),
      agentColors[idx]
    );
    orbitPlane.add(sat);
    heroAssembly.add(orbitPlane);
    satellites.push({ cfg, orbitPlane, sat });
  });

  // Hero Shockwave Pulse Ring
  const heroShockwave = new THREE.Mesh(
    new THREE.TorusGeometry(0.6, 0.016, 8, 64),
    mats.pulseRing
  );
  heroAssembly.add(heroShockwave);

  // Real-Time PID Controller State
  const pid = {
    angleX: 0.14,
    angleY: -0.18,
    velX: 0,
    velY: 0,
    intX: 0,
    intY: 0,
    prevErrX: -0.14,
    prevErrY: 0.18,
    disturbanceX: 0,
    disturbanceY: 0,
    lastCursorX: 0,
    lastCursorY: 0,
    hasCursor: false,
    shockwaveAge: 99,
    pulseCount: 0,
    lastHudEmit: 0,
  };

  // =========================================================================
  // 3. PROCEDURAL PROJECT & MILESTONE CAD SCHEMATICS
  // =========================================================================
  function createCirclePoints(radius, segments) {
    const pts = [];
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    return new THREE.BufferGeometry().setFromPoints(pts);
  }

  function buildSchematic(kind) {
    const root = new THREE.Group();
    const grid = makeCadGrid(3.0, 6, mats.gridLine);
    grid.position.y = -1.15;
    root.add(grid);

    const model = new THREE.Group();
    root.add(model);

    if (kind === 'ml-intern') {
      // Scow Tech ML Workflow: 3 cascaded pipeline stages + telemetry spline
      const stages = [];
      for (let i = 0; i < 3; i++) {
        const ring = makeEdges(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 16), i === 1 ? mats.accentLine : mats.inkLine);
        ring.position.set((i - 1) * 1.15, (i - 1) * 0.25, 0);
        ring.rotation.z = Math.PI / 2;
        model.add(ring);
        stages.push(ring);
      }
      const beam = makeEdges(new THREE.BoxGeometry(2.6, 0.08, 0.08), mats.statusLine);
      model.add(beam);
      const packet = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), mats.accentSolid);
      model.add(packet);

      root.userData.update = (t) => {
        stages.forEach((s, i) => {
          s.rotation.x = t * (0.6 + i * 0.2);
        });
        const phase = ((t * 0.55) % 1) * 2 - 1;
        packet.position.set(phase * 1.25, phase * 0.27, 0);
        packet.rotation.y = t * 2.2;
      };
    } else if (kind === 'multi-agent') {
      // Autonomous Multi-Agent System: 3-node orbiting data-flow triangle + streaming packets
      const R = 1.15;
      const triPts = [];
      const agentNodes = [];
      const nodeColors = [mats.statusSolid, mats.accentSolid, mats.amberSolid];

      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2;
        const p = new THREE.Vector3(Math.cos(a) * R, 0.12, Math.sin(a) * R);
        triPts.push(p);

        const nodeGroup = new THREE.Group();
        nodeGroup.position.copy(p);
        nodeGroup.add(makeEdges(new THREE.OctahedronGeometry(0.24, 0), mats.inkLine));
        nodeGroup.add(new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), nodeColors[i]));
        const halo = new THREE.LineLoop(createCirclePoints(0.36, 32), mats.accentLine);
        nodeGroup.add(halo);
        model.add(nodeGroup);
        agentNodes.push(nodeGroup);
      }

      const triangleGeo = new THREE.BufferGeometry().setFromPoints(triPts);
      const triangleLoop = new THREE.LineLoop(triangleGeo, mats.accentLine);
      model.add(triangleLoop);

      // Center orchestration hub
      const hub = makeEdges(new THREE.IcosahedronGeometry(0.26, 0), mats.mutedLine);
      hub.position.y = 0.12;
      model.add(hub);

      // Streaming particle packets along the 3 edges
      const packetCount = 18;
      const packets = new THREE.InstancedMesh(
        new THREE.BoxGeometry(0.065, 0.065, 0.065),
        mats.accentSolid,
        packetCount
      );
      model.add(packets);

      root.userData.update = (t) => {
        model.rotation.y = t * 0.35;
        hub.rotation.y = -t * 0.9;
        hub.rotation.x = t * 0.4;
        agentNodes.forEach((n, idx) => {
          n.children[0].rotation.y = t * (0.9 + idx * 0.2);
          n.position.y = 0.12 + Math.sin(t * 2 + idx * 2.1) * 0.08;
        });
        for (let i = 0; i < packetCount; i++) {
          const edgeIdx = Math.floor(i / 6);
          const localOffset = ((i % 6) / 6 + t * 0.38) % 1;
          const a = triPts[edgeIdx];
          const b = triPts[(edgeIdx + 1) % 3];
          dummy.position.lerpVectors(a, b, localOffset);
          dummy.position.y += Math.sin(localOffset * Math.PI) * 0.12;
          dummy.rotation.set(t * 2, t * 2, 0);
          dummy.scale.setScalar(0.85 + Math.sin(localOffset * Math.PI) * 0.45);
          dummy.updateMatrix();
          packets.setMatrixAt(i, dummy.matrix);
        }
        packets.instanceMatrix.needsUpdate = true;
      };
    } else if (kind === 'cnn-paddy') {
      // CNN Paddy Detector: Layered translucent 3D neural feature planes + scanning kernel frame
      const layerSpecs = [
        { z: -1.05, size: 1.55, grid: 5, mat: mats.inkLine },
        { z: -0.35, size: 1.25, grid: 4, mat: mats.accentLine },
        { z: 0.35, size: 0.95, grid: 3, mat: mats.statusLine },
        { z: 1.05, size: 0.65, grid: 2, mat: mats.amberLine },
      ];
      const planes = [];
      layerSpecs.forEach((spec, idx) => {
        const planeGrp = new THREE.Group();
        planeGrp.position.z = spec.z;
        const fill = new THREE.Mesh(
          new THREE.PlaneGeometry(spec.size, spec.size),
          idx % 2 === 0 ? mats.translucentInk : mats.translucentAccent
        );
        planeGrp.add(fill);
        const gridPlane = makeCadGrid(spec.size, spec.grid, spec.mat);
        gridPlane.rotation.x = Math.PI / 2;
        planeGrp.add(gridPlane);
        model.add(planeGrp);
        planes.push(planeGrp);
      });

      // Scanning convolution kernel box moving across the input plane
      const scanner = makeEdges(new THREE.BoxGeometry(0.45, 0.45, 0.08), mats.amberLine);
      scanner.position.z = -1.03;
      model.add(scanner);

      // Projection rays linking front kernel to output layer
      const rayGeo = new THREE.BufferGeometry();
      rayGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(4 * 2 * 3), 3));
      const rays = new THREE.LineSegments(rayGeo, mats.mutedLine);
      model.add(rays);

      root.userData.update = (t) => {
        model.rotation.y = -0.55 + Math.sin(t * 0.45) * 0.18;
        model.rotation.x = 0.22;
        const sx = Math.sin(t * 1.4) * 0.48;
        const sy = Math.cos(t * 0.9) * 0.48;
        scanner.position.x = sx;
        scanner.position.y = sy;

        const rAttr = rayGeo.getAttribute('position');
        const corners = [
          [-0.22, -0.22],
          [0.22, -0.22],
          [0.22, 0.22],
          [-0.22, 0.22],
        ];
        corners.forEach(([cx, cy], idx) => {
          rAttr.setXYZ(idx * 2, sx + cx, sy + cy, -1.03);
          rAttr.setXYZ(idx * 2 + 1, sx * 0.2, sy * 0.2, 1.05);
        });
        rAttr.needsUpdate = true;

        planes.forEach((p, i) => {
          p.position.y = Math.sin(t * 1.2 + i * 0.7) * 0.04;
        });
      };
    } else if (kind === 'cefm' || kind === 'kumaran') {
      // Modular floating wireframe UI architecture layers
      const isCefm = kind === 'cefm';
      const layers = [];
      const heights = [-0.45, -0.05, 0.35, 0.72];
      const sizes = isCefm
        ? [[2.1, 1.4], [1.85, 1.15], [1.45, 0.85], [0.95, 0.55]]
        : [[2.0, 1.35], [1.75, 1.1], [1.3, 0.88], [0.85, 0.52]];

      heights.forEach((y, idx) => {
        const layer = new THREE.Group();
        layer.position.y = y;
        const [w, d] = sizes[idx];
        layer.add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), idx === 2 ? mats.translucentAccent : mats.translucentInk));
        const frame = makeEdges(new THREE.BoxGeometry(w, 0.03, d), idx % 2 === 0 ? mats.inkLine : mats.accentLine);
        frame.rotation.x = 0;
        layer.children[0].rotation.x = -Math.PI / 2;
        layer.add(frame);

        // Modular UI grid blocks inside layer 1 & 2
        if (idx === 1 || idx === 2) {
          const cols = isCefm ? 2 : 3;
          for (let c = 0; c < cols; c++) {
            const card = makeEdges(
              new THREE.BoxGeometry(w / (cols + 0.6), 0.04, d * 0.52),
              mats.statusLine
            );
            card.position.set((c - (cols - 1) / 2) * (w / cols) * 0.85, 0.04, 0);
            layer.add(card);
          }
        }
        model.add(layer);
        layers.push(layer);
      });

      // Vertical alignment pillars
      [[-0.85, -0.52], [0.85, -0.52], [-0.85, 0.52], [0.85, 0.52]].forEach(([px, pz]) => {
        const pin = new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(px, -0.6, pz),
            new THREE.Vector3(px, 0.85, pz),
          ]),
          mats.mutedLine
        );
        model.add(pin);
      });

      // Distinct accent badge: Live streaming beacon (CEFM) or Locale ring (Kumaran)
      const beacon = isCefm
        ? new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), mats.statusSolid)
        : new THREE.LineLoop(createCirclePoints(0.42, 32), mats.amberLine);
      beacon.position.y = 0.92;
      model.add(beacon);

      root.userData.update = (t) => {
        model.rotation.y = 0.55 + Math.sin(t * 0.4) * 0.25;
        layers.forEach((l, i) => {
          l.position.y = heights[i] + Math.sin(t * 1.4 + i * 0.85) * 0.06;
        });
        beacon.rotation.y = t * 1.5;
        if (isCefm) {
          const s = 1 + Math.sin(t * 4) * 0.25;
          beacon.scale.setScalar(s);
        }
      };
    } else if (kind === 'self-balancing') {
      // Wireframe 2-wheeled inverted pendulum chassis dynamically oscillating and stabilizing
      const bot = new THREE.Group();
      bot.position.y = -0.68;
      model.add(bot);

      // Twin spoked wheels along X-axis
      const wheels = [];
      [-0.74, 0.74].forEach((wx) => {
        const wheelGrp = new THREE.Group();
        wheelGrp.position.set(wx, 0, 0);
        const tire = makeEdges(new THREE.CylinderGeometry(0.45, 0.45, 0.14, 24), mats.inkLine);
        tire.rotation.z = Math.PI / 2;
        wheelGrp.add(tire);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.015, 8, 24), mats.accentSolid);
        rim.rotation.y = Math.PI / 2;
        wheelGrp.add(rim);
        bot.add(wheelGrp);
        wheels.push(wheelGrp);
      });

      // Axle bar
      const axle = makeEdges(new THREE.CylinderGeometry(0.04, 0.04, 1.48, 8), mats.mutedLine);
      axle.rotation.z = Math.PI / 2;
      bot.add(axle);

      // Inverted Pendulum Body pivoting around axle
      const pendulum = new THREE.Group();
      bot.add(pendulum);

      // Side vertical chassis struts
      [-0.45, 0.45].forEach((sx) => {
        const strut = makeEdges(new THREE.BoxGeometry(0.06, 1.38, 0.16), mats.inkLine);
        strut.position.set(sx, 0.72, 0);
        pendulum.add(strut);
      });

      // Lower Buck Converter / Battery Deck
      const lowerDeck = makeEdges(new THREE.BoxGeometry(0.95, 0.1, 0.48), mats.amberLine);
      lowerDeck.position.set(0, 0.36, 0);
      pendulum.add(lowerDeck);

      // Upper Arduino Nano + MPU6050 IMU Deck
      const upperDeck = makeEdges(new THREE.BoxGeometry(1.0, 0.08, 0.52), mats.accentLine);
      upperDeck.position.set(0, 1.18, 0);
      pendulum.add(upperDeck);

      const mpuChip = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.07, 0.24), mats.statusSolid);
      mpuChip.position.set(0, 1.26, 0);
      pendulum.add(mpuChip);

      // PID Upright Reference Vector
      const refAxis = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(0, 1.75, 0),
        ]),
        mats.mutedLine
      );
      bot.add(refAxis);

      root.userData.update = (t) => {
        model.rotation.y = 0.65 + Math.sin(t * 0.3) * 0.22;
        // Simulated micro-disturbance & PID recovery cycle
        const cycle = t % 4.5;
        const impulse = Math.exp(-cycle * 1.45) * Math.sin(cycle * 9.5) * 0.28;
        const microJitter = Math.sin(t * 3.8) * 0.025;
        const pitch = impulse + microJitter;
        pendulum.rotation.x = pitch;
        bot.position.z = -pitch * 0.32;
        wheels.forEach((w) => {
          w.rotation.x = -pitch * 1.6 + Math.sin(t * 1.9) * 0.25;
        });
      };
    } else if (kind === 'protoberg') {
      // Isometric IoT Circuit Cube
      const cubeFrame = makeEdges(new THREE.BoxGeometry(1.32, 1.32, 1.32), mats.inkLine);
      model.add(cubeFrame);

      const innerCircuit = makeEdges(new THREE.BoxGeometry(0.84, 0.84, 0.84), mats.accentLine);
      model.add(innerCircuit);

      const brandCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.statusSolid);
      model.add(brandCore);

      // Corner pin-header nodes
      const pinOffsets = [-0.66, 0.66];
      const pinGeo = new THREE.SphereGeometry(0.045, 8, 8);
      pinOffsets.forEach((x) => {
        pinOffsets.forEach((y) => {
          pinOffsets.forEach((z) => {
            const p = new THREE.Mesh(pinGeo, mats.amberSolid);
            p.position.set(x, y, z);
            model.add(p);
          });
        });
      });

      root.userData.update = (t) => {
        model.rotation.y = t * 0.45;
        model.rotation.x = 0.38 + Math.sin(t * 0.7) * 0.1;
        innerCircuit.rotation.y = -t * 0.65;
        brandCore.rotation.x = t * 1.1;
        brandCore.rotation.z = t * 0.8;
      };
    } else if (kind === 'powerbi') {
      // Isometric 3D Telemetry Bar-Matrix + Moving Average Curve
      const cols = 5;
      const rows = 5;
      const count = cols * rows;
      const barGeo = new THREE.BoxGeometry(0.24, 1, 0.24);
      barGeo.translate(0, 0.5, 0);
      const bars = new THREE.InstancedMesh(barGeo, mats.accentSolid, count);
      bars.position.y = -0.95;
      model.add(bars);

      // Moving-average trend spline floating above bar matrix
      const curvePts = [
        new THREE.Vector3(-0.9, 0.15, -0.7),
        new THREE.Vector3(-0.45, 0.55, -0.2),
        new THREE.Vector3(0.0, 0.35, 0.1),
        new THREE.Vector3(0.45, 0.82, 0.35),
        new THREE.Vector3(0.9, 0.48, 0.75),
      ];
      const spline = new THREE.CatmullRomCurve3(curvePts);
      const trendLine = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(spline.getPoints(36)),
        mats.amberLine
      );
      model.add(trendLine);

      root.userData.update = (t) => {
        model.rotation.y = 0.65 + Math.sin(t * 0.35) * 0.22;
        let idx = 0;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const x = (c - (cols - 1) / 2) * 0.46;
            const z = (r - (rows - 1) / 2) * 0.46;
            const h = 0.32 + Math.abs(Math.sin(t * 1.4 + c * 0.65 + r * 0.45)) * 1.18;
            dummy.position.set(x, 0, z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, h, 1);
            dummy.updateMatrix();
            bars.setMatrixAt(idx++, dummy.matrix);
          }
        }
        bars.instanceMatrix.needsUpdate = true;
        trendLine.position.y = Math.sin(t * 1.3) * 0.05;
      };
    } else {
      // 'eyantra' — Articulated 3-DOF Robotic Testbed Rig
      const turret = new THREE.Group();
      turret.position.y = -0.95;
      model.add(turret);

      const base = makeEdges(new THREE.CylinderGeometry(0.62, 0.72, 0.22, 12), mats.inkLine);
      base.position.y = 0.11;
      turret.add(base);

      const shoulder = new THREE.Group();
      shoulder.position.y = 0.24;
      turret.add(shoulder);
      shoulder.add(makeEdges(new THREE.BoxGeometry(0.18, 0.95, 0.18), mats.accentLine));
      shoulder.children[0].position.y = 0.47;

      const elbow = new THREE.Group();
      elbow.position.y = 0.95;
      shoulder.add(elbow);
      elbow.add(makeEdges(new THREE.BoxGeometry(0.14, 0.85, 0.14), mats.statusLine));
      elbow.children[0].position.y = 0.42;

      const endEffector = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), mats.amberSolid);
      endEffector.position.y = 0.88;
      elbow.add(endEffector);

      root.userData.update = (t) => {
        turret.rotation.y = t * 0.55;
        shoulder.rotation.z = Math.sin(t * 1.1) * 0.36;
        elbow.rotation.z = -0.8 + Math.cos(t * 1.4) * 0.42;
        endEffector.rotation.y = t * 2.5;
      };
    }

    return root;
  }

  // Secondary viewports manager (Milestone Stage & Project Stage)
  function createBlueprintSlot(element, initialKind) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40);
    camera.position.set(0, 1.35, 4.4);
    camera.lookAt(0, -0.05, 0);

    const holder = new THREE.Group();
    scene.add(holder);

    const cache = new Map();
    function getGroup(kind) {
      if (!cache.has(kind)) {
        cache.set(kind, buildSchematic(kind));
      }
      return cache.get(kind);
    }

    let currentKind = initialKind;
    let currentObj = getGroup(initialKind);
    holder.add(currentObj);

    return {
      element,
      scene,
      camera,
      holder,
      get currentKind() { return currentKind; },
      currentObj,
      transitionAge: 1,
      pointerTiltX: 0,
      pointerTiltY: 0,
      setKind(nextKind) {
        if (!nextKind || nextKind === currentKind) return;
        holder.remove(this.currentObj);
        currentKind = nextKind;
        this.currentObj = getGroup(nextKind);
        holder.add(this.currentObj);
        this.transitionAge = 0;
      },
      update(dt, elapsed) {
        if (this.transitionAge < 1) {
          this.transitionAge = Math.min(1, this.transitionAge + dt * 4.2);
        }
        const ease = 1 - Math.pow(1 - this.transitionAge, 3);
        const s = 0.84 + 0.16 * ease;
        holder.scale.setScalar(s);
        holder.rotation.y = (1 - ease) * 0.65 + this.pointerTiltX * 0.35;
        holder.rotation.x = this.pointerTiltY * 0.22;
        if (this.currentObj && typeof this.currentObj.userData.update === 'function') {
          this.currentObj.userData.update(elapsed);
        }
      },
    };
  }

  const milestoneSlot = milestoneStageEl ? createBlueprintSlot(milestoneStageEl, 'ml-intern') : null;
  const projectSlot = projectStageEl ? createBlueprintSlot(projectStageEl, 'cefm') : null;

  // Bind gentle pointer parallax tilt inside blueprint viewports
  [milestoneSlot, projectSlot].forEach((slot) => {
    if (!slot || !slot.element) return;
    slot.element.addEventListener('pointermove', (e) => {
      const r = slot.element.getBoundingClientRect();
      if (!r.width || !r.height) return;
      slot.pointerTiltX = ((e.clientX - r.left) / r.width - 0.5) * 2;
      slot.pointerTiltY = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    slot.element.addEventListener('pointerleave', () => {
      slot.pointerTiltX = 0;
      slot.pointerTiltY = 0;
    }, { passive: true });
  });

  // =========================================================================
  // 4. HERO CURSOR PHYSICS & CLICK SHOCKWAVE
  // =========================================================================
  function injectHeroDisturbance(dx, dy) {
    pid.disturbanceX = clamp(pid.disturbanceX + dy * 12, -16, 16);
    pid.disturbanceY = clamp(pid.disturbanceY + dx * 12, -16, 16);
  }

  function triggerHeroPulse(emitAmbientWave = true) {
    pid.shockwaveAge = 0;
    pid.pulseCount += 1;
    pid.velX += (Math.random() - 0.5) * 2.2;
    pid.velY += (Math.random() - 0.5) * 2.2;
    if (emitAmbientWave && heroStageEl) {
      const r = heroStageEl.getBoundingClientRect();
      const cx = r.left + r.width * 0.5;
      const cy = r.top + r.height * 0.5;
      const worldPt = screenToAmbientWorld(cx, cy);
      ambientUniforms.uImpulseAge.value = 0;
      ambientUniforms.uImpulseOrigin.value.set(worldPt.x, worldPt.y);
      burstGroup.position.set(worldPt.x, worldPt.y, 0);
    }
  }

  function screenToAmbientWorld(screenX, screenY) {
    const ndcX = (screenX / Math.max(1, canvasWidth)) * 2 - 1;
    const ndcY = -((screenY / Math.max(1, canvasHeight)) * 2 - 1);
    const halfH = Math.tan(THREE.MathUtils.degToRad(ambientCamera.fov * 0.5)) * ambientCamera.position.z;
    const halfW = halfH * (canvasWidth / Math.max(1, canvasHeight));
    return { x: ndcX * halfW, y: ndcY * halfH };
  }

  if (heroStageEl) {
    heroStageEl.addEventListener('pointermove', (e) => {
      const r = heroStageEl.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (pid.hasCursor) {
        const vx = nx - pid.lastCursorX;
        const vy = ny - pid.lastCursorY;
        injectHeroDisturbance(vx * 3.2 + nx * 0.08, vy * 3.2 + ny * 0.08);
      }
      pid.lastCursorX = nx;
      pid.lastCursorY = ny;
      pid.hasCursor = true;
    }, { passive: true });

    heroStageEl.addEventListener('pointerleave', () => {
      pid.hasCursor = false;
    }, { passive: true });

    heroStageEl.addEventListener('click', () => {
      triggerHeroPulse();
    });

    heroStageEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerHeroPulse();
      }
    });
  }

  // =========================================================================
  // 5. RENDER LOOP & SCISSOR PASSES
  // =========================================================================
  let isActive = initialActive;
  let isDocHidden = document.hidden;
  let rafId = null;
  let lastTime = performance.now();
  let elapsed = 0;
  let canvasWidth = canvas.clientWidth || document.documentElement.clientWidth || window.innerWidth;
  let canvasHeight = canvas.clientHeight || document.documentElement.clientHeight || window.innerHeight;

  function handleResize() {
    canvasWidth = canvas.clientWidth || document.documentElement.clientWidth || window.innerWidth;
    canvasHeight = canvas.clientHeight || document.documentElement.clientHeight || window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(canvasWidth, canvasHeight, false);
    ambientUniforms.uPixelRatio.value = dpr;
  }
  handleResize();
  window.addEventListener('resize', handleResize, { passive: true });
  const canvasResizeObserver =
    typeof ResizeObserver !== 'undefined' ? new ResizeObserver(handleResize) : null;
  if (canvasResizeObserver) {
    canvasResizeObserver.observe(canvas);
  }

  function renderScissor(rect, scene, camera) {
    if (!rect || rect.width <= 4 || rect.height <= 4) return;
    if (rect.bottom <= 0 || rect.top >= canvasHeight || rect.right <= 0 || rect.left >= canvasWidth) {
      return;
    }
    const vpLeft = Math.round(rect.left);
    const vpWidth = Math.max(1, Math.round(rect.width));
    const vpHeight = Math.max(1, Math.round(rect.height));
    const vpBottom = Math.round(canvasHeight - rect.bottom);

    const scLeft = Math.max(0, vpLeft);
    const scBottom = Math.max(0, vpBottom);
    const scRight = Math.min(canvasWidth, vpLeft + vpWidth);
    const scTop = Math.min(canvasHeight, vpBottom + vpHeight);
    const scWidth = scRight - scLeft;
    const scHeight = scTop - scBottom;
    if (scWidth <= 0 || scHeight <= 0) return;

    camera.aspect = vpWidth / vpHeight;
    camera.updateProjectionMatrix();

    renderer.setViewport(vpLeft, vpBottom, vpWidth, vpHeight);
    renderer.setScissor(scLeft, scBottom, scWidth, scHeight);
    renderer.render(scene, camera);
  }

  function stepHeroPhysics(dt, now) {
    // PID stabilization to equilibrium (target 0, 0)
    const kp = 17.5;
    const ki = 2.2;
    const kd = 5.8;

    const errX = -pid.angleX;
    const errY = -pid.angleY;

    pid.intX = clamp(pid.intX + errX * dt, -1.2, 1.2);
    pid.intY = clamp(pid.intY + errY * dt, -1.2, 1.2);

    const derX = (errX - pid.prevErrX) / dt;
    const derY = (errY - pid.prevErrY) / dt;
    pid.prevErrX = errX;
    pid.prevErrY = errY;

    const torqueX = kp * errX + ki * pid.intX + kd * derX + pid.disturbanceX;
    const torqueY = kp * errY + ki * pid.intY + kd * derY + pid.disturbanceY;

    pid.disturbanceX *= Math.exp(-dt * 8.5);
    pid.disturbanceY *= Math.exp(-dt * 8.5);

    pid.velX = (pid.velX + torqueX * dt) * Math.exp(-dt * 2.1);
    pid.velY = (pid.velY + torqueY * dt) * Math.exp(-dt * 2.1);

    pid.angleX = clamp(pid.angleX + pid.velX * dt, -0.95, 0.95);
    pid.angleY = clamp(pid.angleY + pid.velY * dt, -0.95, 0.95);

    // Apply coupled gimbal rotations
    outerGimbal.rotation.x = pid.angleX * 0.45 + Math.sin(elapsed * 0.4) * 0.04;
    outerGimbal.rotation.y = pid.angleY * 0.45 + elapsed * 0.14;

    midGimbal.rotation.x = pid.angleX * 0.85 + Math.cos(elapsed * 0.5) * 0.08;
    midGimbal.rotation.y = pid.angleY * 0.72 - elapsed * 0.22;

    innerGimbal.rotation.z = pid.angleX * 0.6 + elapsed * 0.28;
    innerGimbal.rotation.y = pid.angleY * 1.1;

    neuralCore.rotation.x = pid.angleX * 1.25 + elapsed * 0.35;
    neuralCore.rotation.y = pid.angleY * 1.25 + elapsed * 0.42;

    // Update orbiting agent satellites & telemetry vectors
    const lineAttr = telemetryVectorsGeo.getAttribute('position');
    satellites.forEach((item, idx) => {
      const a = elapsed * item.cfg.speed + item.cfg.phase;
      const localPos = new THREE.Vector3(
        Math.cos(a) * item.cfg.radius,
        0,
        Math.sin(a) * item.cfg.radius
      );
      item.sat.position.copy(localPos);
      item.sat.rotation.y = elapsed * 2;

      const worldVec = localPos.clone().applyEuler(item.orbitPlane.rotation);
      lineAttr.setXYZ(idx * 2, 0, 0, 0);
      lineAttr.setXYZ(idx * 2 + 1, worldVec.x, worldVec.y, worldVec.z);
    });
    lineAttr.needsUpdate = true;

    // Click shockwave pulse ring
    if (pid.shockwaveAge < 1.2) {
      pid.shockwaveAge += dt;
      const p = pid.shockwaveAge / 1.2;
      heroShockwave.visible = true;
      heroShockwave.scale.setScalar(1 + p * 3.1);
      mats.pulseRing.opacity = (1 - p) * 0.85;
      neuralCore.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.12);
    } else {
      heroShockwave.visible = false;
      mats.pulseRing.opacity = 0;
      neuralCore.scale.setScalar(1);
    }

    // Emit HUD telemetry at ~12 Hz
    if (onHeroTelemetry && now - pid.lastHudEmit > 80) {
      pid.lastHudEmit = now;
      const errDeg = Math.hypot(pid.angleX, pid.angleY) * (180 / Math.PI);
      const stateLabel =
        pid.shockwaveAge < 0.7
          ? 'IMPULSE WAVE'
          : errDeg > 1.8
            ? 'PID STABILIZING'
            : 'EQUILIBRIUM LOCK';
      onHeroTelemetry({
        errDeg,
        stateLabel,
        pulseCount: pid.pulseCount,
      });
    }
  }

  function tick(now) {
    if (!isActive || isDocHidden) {
      rafId = null;
      return;
    }

    const rawDt = (now - lastTime) / 1000;
    lastTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    elapsed += dt;

    // Clear whole canvas once before scissored render passes
    renderer.setViewport(0, 0, canvasWidth, canvasHeight);
    renderer.setScissor(0, 0, canvasWidth, canvasHeight);
    renderer.clear();

    // Pass 1: Ambient Telemetry Lattice + Footer Orbital Burst
    ambientUniforms.uTime.value = elapsed;
    if (ambientUniforms.uImpulseAge.value < 3.0) {
      ambientUniforms.uImpulseAge.value += dt;
    }
    const burstAge = ambientUniforms.uImpulseAge.value;
    burstRings.forEach((ring) => {
      const localAge = burstAge - ring.userData.delay;
      if (localAge > 0 && localAge < 1.6) {
        const k = localAge / 1.6;
        ring.visible = true;
        ring.scale.setScalar(0.35 + k * 4.2);
        ring.rotation.x = 0.28;
        ring.rotation.y = elapsed * 0.35;
        ring.userData.mat.opacity = (1 - k) * 0.48;
      } else {
        ring.visible = false;
        ring.userData.mat.opacity = 0;
      }
    });

    ambientCamera.aspect = canvasWidth / Math.max(1, canvasHeight);
    ambientCamera.updateProjectionMatrix();
    renderer.render(ambientScene, ambientCamera);

    // Pass 2: Hero PID Gyro Core
    if (heroStageEl) {
      const heroRect = heroStageEl.getBoundingClientRect();
      if (heroRect.bottom > 0 && heroRect.top < canvasHeight) {
        stepHeroPhysics(dt, now);
        renderScissor(heroRect, heroScene, heroCamera);
      }
    }

    // Pass 3: Core AI Milestone Blueprint Stage
    if (milestoneSlot && milestoneSlot.element) {
      const mRect = milestoneSlot.element.getBoundingClientRect();
      if (mRect.bottom > 0 && mRect.top < canvasHeight) {
        milestoneSlot.update(dt, elapsed);
        renderScissor(mRect, milestoneSlot.scene, milestoneSlot.camera);
      }
    }

    // Pass 4: Project Blueprint Morphing Stage
    if (projectSlot && projectSlot.element) {
      const pRect = projectSlot.element.getBoundingClientRect();
      if (pRect.bottom > 0 && pRect.top < canvasHeight) {
        projectSlot.update(dt, elapsed);
        renderScissor(pRect, projectSlot.scene, projectSlot.camera);
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!isActive || isDocHidden || rafId !== null) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleVisibilityChange() {
    isDocHidden = document.hidden;
    if (isDocHidden) {
      stopLoop();
    } else {
      startLoop();
    }
  }
  document.addEventListener('visibilitychange', handleVisibilityChange);

  if (isActive && !isDocHidden) {
    startLoop();
  }

  return {
    supported: true,
    setTheme(theme) {
      const p = THEMES[theme] || THEMES.light;
      mats.inkLine.color.setHex(p.ink);
      mats.mutedLine.color.setHex(p.muted);
      mats.gridLine.color.setHex(p.grid);
      mats.accentLine.color.setHex(p.accent);
      mats.statusLine.color.setHex(p.status);
      mats.amberLine.color.setHex(p.amber);
      mats.inkSolid.color.setHex(p.ink);
      mats.accentSolid.color.setHex(p.accent);
      mats.statusSolid.color.setHex(p.status);
      mats.amberSolid.color.setHex(p.amber);
      mats.translucentAccent.color.setHex(p.accent);
      mats.translucentAccent.opacity = p.planeOpacity;
      mats.translucentInk.color.setHex(p.ink);
      mats.translucentInk.opacity = p.planeOpacity * 0.75;
      mats.pulseRing.color.setHex(p.accent);

      ambientUniforms.uColor.value.setHex(p.muted);
      ambientUniforms.uAccent.value.setHex(p.accent);
      ambientUniforms.uBaseOpacity.value = p.ambientOpacity;
      burstRings.forEach((ring, i) => {
        ring.userData.mat.color.setHex(i === 1 ? p.status : p.accent);
      });
    },
    setActive(nextActive) {
      isActive = Boolean(nextActive);
      if (isActive) {
        startLoop();
      } else {
        stopLoop();
      }
    },
    setMilestoneSchematic(kind) {
      if (milestoneSlot) milestoneSlot.setKind(kind);
    },
    setProjectSchematic(kind) {
      if (projectSlot) projectSlot.setKind(kind);
    },
    triggerFooterImpulse(originEl) {
      let worldPt = { x: 0, y: -3.2 };
      if (originEl && typeof originEl.getBoundingClientRect === 'function') {
        const r = originEl.getBoundingClientRect();
        worldPt = screenToAmbientWorld(r.left + r.width * 0.5, r.top + r.height * 0.5);
      }
      ambientUniforms.uImpulseAge.value = 0;
      ambientUniforms.uImpulseOrigin.value.set(worldPt.x, worldPt.y);
      burstGroup.position.set(worldPt.x, worldPt.y, 0);
      triggerHeroPulse(false);
    },
    destroy() {
      stopLoop();
      window.removeEventListener('resize', handleResize);
      if (canvasResizeObserver) canvasResizeObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.dispose();
    },
  };
}
