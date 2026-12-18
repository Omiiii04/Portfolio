import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import type { TopologyId } from '../data/portfolio';
import type { ThemeMode } from '../theme/tokens';

export interface SceneCanvasProps {
  topology: TopologyId;
  theme: ThemeMode;
  warp: boolean;
  shattered: boolean;
  pulseSeq: number;
  scrollProgress: number;
  reducedMotion: boolean;
}

const STRUCT_COUNT = 300;
const STAR_COUNT = 440;
const TOTAL_NODES = STRUCT_COUNT + STAR_COUNT;
const MAX_EDGES = 620;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normalize3(x: number, y: number, z: number): [number, number, number] {
  const len = Math.hypot(x, y, z) || 1;
  return [x / len, y / len, z / len];
}

// Builds 80 flat-shaded icosahedron triangles + wireframe edges for the lit 3D core
function buildCrystalMesh(radius: number) {
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawVerts: [number, number, number][] = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
  ].map(([x, y, z]) => normalize3(x, y, z));

  const baseFaces: [number, number, number][] = [
    [0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11],
    [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8],
    [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9],
    [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1],
  ];

  const subFaces: [[number, number, number], [number, number, number], [number, number, number]][] = [];
  for (const [ia, ib, ic] of baseFaces) {
    const a = rawVerts[ia];
    const b = rawVerts[ib];
    const c = rawVerts[ic];
    const ab = normalize3((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
    const bc = normalize3((b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5, (b[2] + c[2]) * 0.5);
    const ca = normalize3((c[0] + a[0]) * 0.5, (c[1] + a[1]) * 0.5, (c[2] + a[2]) * 0.5);
    subFaces.push([a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]);
  }

  const triCount = subFaces.length;
  const basePos = new Float32Array(triCount * 9);
  const baseNorm = new Float32Array(triCount * 9);
  const centers = new Float32Array(triCount * 3);
  const wireBase = new Float32Array(triCount * 18);

  for (let f = 0; f < triCount; f++) {
    const [p0, p1, p2] = subFaces[f];
    const v0 = [p0[0] * radius, p0[1] * radius, p0[2] * radius];
    const v1 = [p1[0] * radius, p1[1] * radius, p1[2] * radius];
    const v2 = [p2[0] * radius, p2[1] * radius, p2[2] * radius];

    const cx = (v0[0] + v1[0] + v2[0]) / 3;
    const cy = (v0[1] + v1[1] + v2[1]) / 3;
    const cz = (v0[2] + v1[2] + v2[2]) / 3;
    centers[f * 3] = cx;
    centers[f * 3 + 1] = cy;
    centers[f * 3 + 2] = cz;

    const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
    const wx = v2[0] - v0[0], wy = v2[1] - v0[1], wz = v2[2] - v0[2];
    let nx = uy * wz - uz * wy;
    let ny = uz * wx - ux * wz;
    let nz = ux * wy - uy * wx;
    if (nx * cx + ny * cy + nz * cz < 0) {
      nx = -nx; ny = -ny; nz = -nz;
    }
    const [nnx, nny, nnz] = normalize3(nx, ny, nz);

    const verts = [v0, v1, v2];
    for (let k = 0; k < 3; k++) {
      const o = f * 9 + k * 3;
      basePos[o] = verts[k][0];
      basePos[o + 1] = verts[k][1];
      basePos[o + 2] = verts[k][2];
      baseNorm[o] = nnx;
      baseNorm[o + 1] = nny;
      baseNorm[o + 2] = nnz;
    }

    const edges = [
      [v0, v1],
      [v1, v2],
      [v2, v0],
    ];
    for (let e = 0; e < 3; e++) {
      const o = f * 18 + e * 6;
      wireBase[o] = edges[e][0][0] * 1.02;
      wireBase[o + 1] = edges[e][0][1] * 1.02;
      wireBase[o + 2] = edges[e][0][2] * 1.02;
      wireBase[o + 3] = edges[e][1][0] * 1.02;
      wireBase[o + 4] = edges[e][1][1] * 1.02;
      wireBase[o + 5] = edges[e][1][2] * 1.02;
    }
  }

  return { triCount, basePos, baseNorm, centers, wireBase };
}

function makePerspective(fovY: number, aspect: number, near: number, far: number) {
  const f = 1.0 / Math.tan(fovY * 0.5);
  const nf = 1.0 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0,
  ]);
}

function makeLookAt(
  ex: number, ey: number, ez: number,
  cx: number, cy: number, cz: number,
  ux: number, uy: number, uz: number
) {
  let zx = ex - cx, zy = ey - cy, zz = ez - cz;
  let len = Math.hypot(zx, zy, zz) || 1;
  zx /= len; zy /= len; zz /= len;

  let xx = uy * zz - uz * zy;
  let xy = uz * zx - ux * zz;
  let xz = ux * zy - uy * zx;
  len = Math.hypot(xx, xy, xz) || 1;
  xx /= len; xy /= len; xz /= len;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  return new Float32Array([
    xx, yx, zx, 0,
    xy, yy, zy, 0,
    xz, yz, zz, 0,
    -(xx * ex + xy * ey + xz * ez),
    -(yx * ex + yy * ey + yz * ez),
    -(zx * ex + zy * ey + zz * ez),
    1,
  ]);
}

export function SceneCanvas({
  topology,
  theme,
  warp,
  shattered,
  pulseSeq,
  scrollProgress,
  reducedMotion,
}: SceneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const livePropsRef = useRef({
    topology,
    theme,
    warp,
    shattered,
    scrollProgress,
    reducedMotion,
  });
  const pulseTriggerRef = useRef<((cx?: number, cy?: number) => void) | null>(null);

  livePropsRef.current = {
    topology,
    theme,
    warp,
    shattered,
    scrollProgress,
    reducedMotion,
  };

  useEffect(() => {
    if (pulseSeq > 0) {
      pulseTriggerRef.current?.();
    }
  }, [pulseSeq]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rawGl = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
      premultipliedAlpha: false,
    });

    if (!rawGl) return;
    const gl: WebGL2RenderingContext = rawGl;

    const MAX_POINT_SIZE = Math.min((gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)?.[1] as number) || 64, 64);

    const compileShader = (type: number, source: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const createProgram = (vsSrc: string, fsSrc: string) => {
      const vs = compileShader(gl.VERTEX_SHADER, vsSrc);
      const fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      if (!p) return null;
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        gl.deleteProgram(p);
        return null;
      }
      return p;
    };

    // Pass 1: Atmospheric shader backdrop
    const bgProg = createProgram(
      `#version 300 es
      precision highp float;
      const vec2 POS[3] = vec2[](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
      out vec2 vUv;
      void main() {
        vec2 p = POS[gl_VertexID];
        vUv = p * 0.5 + 0.5;
        gl_Position = vec4(p, 0.0, 1.0);
      }`,
      `#version 300 es
      precision highp float;
      in vec2 vUv;
      uniform float uTime;
      uniform vec2 uMouse;
      uniform float uTheme;
      uniform float uWarp;
      uniform float uAspect;
      out vec4 fragColor;

      void main() {
        vec2 centered = (vUv - 0.5) * vec2(uAspect, 1.0);
        vec2 m = (uMouse * 0.5) * vec2(uAspect, 1.0);
        float drift = uTime * 0.14;
        vec2 p1 = vec2(0.32 + sin(drift) * 0.07, 0.14 + cos(drift * 0.8) * 0.06);
        vec2 p2 = vec2(-0.34 + cos(drift * 0.7) * 0.07, -0.18 + sin(drift * 0.9) * 0.06);

        float g1 = exp(-dot(centered - p1, centered - p1) * 2.5);
        float g2 = exp(-dot(centered - p2, centered - p2) * 2.8);
        float cursorGlow = exp(-dot(centered - m, centered - m) * 5.0);

        float warpRing = sin(length(centered) * 18.0 - uTime * (2.5 + uWarp * 6.0)) * 0.5 + 0.5;
        float warpStreak = smoothstep(0.28, 1.15, length(centered)) * warpRing * uWarp * 0.18;

        vec3 darkBase = vec3(0.019, 0.027, 0.059);
        vec3 lightBase = vec3(0.956, 0.965, 0.988);
        vec3 colA = mix(vec3(0.486, 0.592, 1.0), vec3(0.165, 0.282, 0.91), uTheme);
        vec3 colB = mix(vec3(1.0, 0.541, 0.420), vec3(0.784, 0.263, 0.106), uTheme);
        vec3 colC = mix(vec3(0.278, 0.898, 0.737), vec3(0.051, 0.561, 0.447), uTheme);

        vec3 darkGlow = colA * g1 * 0.25 + colB * g2 * 0.17 + colC * cursorGlow * 0.12 + colA * warpStreak;
        vec3 lightWash = mix(lightBase, colA, g1 * 0.15);
        lightWash = mix(lightWash, colB, g2 * 0.10);
        lightWash = mix(lightWash, colC, cursorGlow * 0.09);

        fragColor = vec4(mix(darkBase + darkGlow, lightWash, uTheme), 1.0);
      }`
    );

    // Pass 2: Lit faceted 3D icosahedron crystal shader
    const meshProg = createProgram(
      `#version 300 es
      precision highp float;
      layout(location = 0) in vec3 aPos;
      layout(location = 1) in vec3 aNorm;

      uniform mat4 uProj;
      uniform mat4 uView;
      uniform vec3 uCorePos;

      out vec3 vNormal;
      out vec3 vWorldPos;

      void main() {
        vec3 world = aPos + uCorePos;
        vWorldPos = world;
        vNormal = aNorm;
        gl_Position = uProj * uView * vec4(world, 1.0);
      }`,
      `#version 300 es
      precision highp float;
      in vec3 vNormal;
      in vec3 vWorldPos;

      uniform vec3 uCamPos;
      uniform float uTheme;
      uniform float uShatter;

      out vec4 fragColor;

      void main() {
        vec3 N = normalize(vNormal);
        vec3 V = normalize(uCamPos - vWorldPos);
        vec3 L1 = normalize(vec3(3.2, 2.5, 4.0) - vWorldPos);
        vec3 L2 = normalize(vec3(-3.0, -2.0, 2.0) - vWorldPos);

        float diff1 = max(dot(N, L1), 0.0);
        float diff2 = max(dot(N, L2), 0.0);
        vec3 H1 = normalize(L1 + V);
        float spec1 = pow(max(dot(N, H1), 0.0), 28.0);
        float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.5);

        vec3 baseCol = mix(vec3(0.082, 0.141, 0.294), vec3(0.84, 0.88, 0.98), uTheme);
        vec3 colA = mix(vec3(0.486, 0.592, 1.0), vec3(0.165, 0.282, 0.91), uTheme);
        vec3 colB = mix(vec3(1.0, 0.541, 0.420), vec3(0.784, 0.263, 0.106), uTheme);

        vec3 lit = baseCol * 0.62
          + colA * diff1 * 0.58
          + colB * diff2 * 0.44
          + mix(colA, colB, uShatter) * fresnel * 0.72
          + vec3(1.0) * spec1 * 0.35;

        float alpha = mix(0.76, 0.52, uTheme) * (1.0 - uShatter * 0.25);
        fragColor = vec4(lit, alpha);
      }`
    );

    // Pass 3: 3D filaments & orbital rings with traveling data packets
    const lineProg = createProgram(
      `#version 300 es
      precision highp float;
      layout(location = 0) in vec3 aPos;
      layout(location = 1) in float aEdgeT;
      layout(location = 2) in float aEdgePhase;
      layout(location = 3) in float aEdgeMix;

      uniform mat4 uProj;
      uniform mat4 uView;

      out float vEdgeT;
      out float vPhase;
      out float vMix;
      out float vDepth;

      void main() {
        vec4 viewPos = uView * vec4(aPos, 1.0);
        vDepth = -viewPos.z;
        vEdgeT = aEdgeT;
        vPhase = aEdgePhase;
        vMix = aEdgeMix;
        gl_Position = uProj * viewPos;
      }`,
      `#version 300 es
      precision highp float;
      in float vEdgeT;
      in float vPhase;
      in float vMix;
      in float vDepth;

      uniform float uTime;
      uniform float uTheme;
      uniform float uWarp;
      uniform float uPulseBoost;

      out vec4 fragColor;

      void main() {
        float speed = 0.55 + uWarp * 1.15 + uPulseBoost * 0.85;
        float packetPos = fract(uTime * speed + vPhase);
        float dist = abs(vEdgeT - packetPos);
        dist = min(dist, 1.0 - dist);
        float packet = exp(-dist * dist * 175.0);

        vec3 colA = mix(vec3(0.486, 0.592, 1.0), vec3(0.165, 0.282, 0.91), uTheme);
        vec3 colB = mix(vec3(1.0, 0.541, 0.420), vec3(0.784, 0.263, 0.106), uTheme);
        vec3 colC = mix(vec3(0.278, 0.898, 0.737), vec3(0.051, 0.561, 0.447), uTheme);

        vec3 wireCol = mix(colA, colB, vMix);
        vec3 pulseCol = mix(colC, vec3(1.0), 0.35 * (1.0 - uTheme));
        float depthFade = clamp(1.15 - vDepth * 0.045, 0.15, 1.0);
        float baseAlpha = mix(0.15, 0.18, uTheme);
        float alpha = (baseAlpha + packet * (0.68 + uPulseBoost * 0.3)) * depthFade;

        fragColor = vec4(mix(wireCol, pulseCol, packet * 0.85), clamp(alpha, 0.0, 0.92));
      }`
    );

    // Pass 4: Luminous 3D nodes & depth stars
    const pointProg = createProgram(
      `#version 300 es
      precision highp float;
      layout(location = 0) in vec3 aPos;
      layout(location = 1) in float aSize;
      layout(location = 2) in float aMix;
      layout(location = 3) in float aAlpha;

      uniform mat4 uProj;
      uniform mat4 uView;
      uniform float uDpr;
      uniform float uMaxSize;
      uniform float uShockWave;

      out float vMix;
      out float vAlpha;
      out float vDepth;

      void main() {
        vec4 viewPos = uView * vec4(aPos, 1.0);
        vDepth = -viewPos.z;
        float scale = (uDpr * 130.0) / max(vDepth, 0.9);
        gl_PointSize = clamp(aSize * scale * (1.0 + uShockWave * 0.22), 1.5, uMaxSize);
        vMix = aMix;
        vAlpha = aAlpha;
        gl_Position = uProj * viewPos;
      }`,
      `#version 300 es
      precision highp float;
      in float vMix;
      in float vAlpha;
      in float vDepth;
      uniform float uTheme;
      out vec4 fragColor;

      void main() {
        vec2 p = gl_PointCoord * 2.0 - 1.0;
        float r2 = dot(p, p);
        if (r2 > 1.0) discard;

        float r = sqrt(r2);
        float core = smoothstep(0.42, 0.0, r);
        float halo = exp(-r2 * 3.8) * 0.68;
        float ringD = (r - 0.56) * 7.5;
        float ring = exp(-ringD * ringD) * 0.35;

        vec3 colA = mix(vec3(0.486, 0.592, 1.0), vec3(0.165, 0.282, 0.91), uTheme);
        vec3 colB = mix(vec3(1.0, 0.541, 0.420), vec3(0.784, 0.263, 0.106), uTheme);
        vec3 colC = mix(vec3(0.278, 0.898, 0.737), vec3(0.051, 0.561, 0.447), uTheme);

        vec3 tint = vMix < 0.5
          ? mix(colA, colB, vMix * 2.0)
          : mix(colB, colC, (vMix - 0.5) * 2.0);
        vec3 finalCol = mix(tint, vec3(1.0), core * 0.6 * (1.0 - uTheme));
        float depthFade = clamp(1.22 - vDepth * 0.042, 0.18, 1.0);
        float intensity = (core + halo + ring) * vAlpha * depthFade;

        fragColor = vec4(finalCol, clamp(intensity, 0.0, 0.98));
      }`
    );

    if (!bgProg || !meshProg || !lineProg || !pointProg) return;

    const rand = mulberry32(202704);
    const crystal = buildCrystalMesh(1.18);
    const dynCrystalPos = new Float32Array(crystal.basePos.length);
    const dynCrystalNorm = new Float32Array(crystal.baseNorm.length);
    const dynWirePos = new Float32Array(crystal.wireBase.length);

    // 2 tilted gyroscope rings (each 48 segments = 48 edges = 96 vertices)
    const RING_SEGS = 48;
    const RING_EDGES = RING_SEGS * 2;
    const MAX_TOTAL_LINES = MAX_EDGES + crystal.triCount * 3 + RING_EDGES;

    const currPos = new Float32Array(TOTAL_NODES * 3);
    const targetPos = new Float32Array(TOTAL_NODES * 3);
    const nodeSize = new Float32Array(TOTAL_NODES);
    const nodeMix = new Float32Array(TOTAL_NODES);
    const nodeAlpha = new Float32Array(TOTAL_NODES);
    const nodePhase = new Float32Array(TOTAL_NODES);

    for (let i = 0; i < TOTAL_NODES; i++) {
      nodePhase[i] = rand() * Math.PI * 2;
      if (i < STRUCT_COUNT) {
        nodeSize[i] = 0.24 + rand() * 0.32;
        nodeMix[i] = i % 7 === 0 ? 0.85 : rand() * 0.72;
        nodeAlpha[i] = 0.75 + rand() * 0.25;
      } else {
        const rad = 4.5 + rand() * 11.5;
        const theta = rand() * Math.PI * 2;
        const phi = Math.acos(2 * rand() - 1);
        currPos[i * 3] = targetPos[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
        currPos[i * 3 + 1] = targetPos[i * 3 + 1] = rad * Math.sin(phi) * Math.sin(theta) * 0.78;
        currPos[i * 3 + 2] = targetPos[i * 3 + 2] = rad * Math.cos(phi) - 2.2;
        nodeSize[i] = 0.08 + rand() * 0.14;
        nodeMix[i] = rand() * 0.65;
        nodeAlpha[i] = 0.24 + rand() * 0.48;
      }
    }

    const edgePairs: [number, number][] = [];
    const edgePhases = new Float32Array(MAX_EDGES);
    const edgeMixes = new Float32Array(MAX_EDGES);

    function buildTopologyTargets(name: TopologyId) {
      edgePairs.length = 0;
      if (name === 'manifold') {
        for (let i = 0; i < STRUCT_COUNT; i++) {
          const idx = i * 3;
          if (i < 220) {
            const t = (i / 220) * Math.PI * 2;
            const tubeR = 0.44 + (i % 5) * 0.07;
            const tubeA = (i * 2.39996) % (Math.PI * 2);
            const r = 2.25 + 0.72 * Math.cos(3 * t);
            targetPos[idx] = r * Math.cos(2 * t) + Math.cos(tubeA) * tubeR * 0.65;
            targetPos[idx + 1] = r * Math.sin(2 * t) * 0.78 + Math.sin(tubeA) * tubeR * 0.65;
            targetPos[idx + 2] = 0.98 * Math.sin(3 * t) + Math.sin(tubeA + t) * tubeR * 0.65;
            nodeMix[i] = (Math.sin(3 * t) * 0.5 + 0.5) * 0.65;
          } else {
            const k = i - 220;
            const ang = (k / 80) * Math.PI * 2;
            const r = 3.45 + Math.sin(k * 1.7) * 0.35;
            targetPos[idx] = Math.cos(ang) * r;
            targetPos[idx + 1] = Math.sin(ang * 2) * 0.85;
            targetPos[idx + 2] = Math.sin(ang) * r;
            nodeMix[i] = 0.82;
          }
        }
        for (let i = 0; i < 220 && edgePairs.length < MAX_EDGES; i++) {
          edgePairs.push([i, (i + 1) % 220]);
          if (i % 2 === 0 && edgePairs.length < MAX_EDGES) edgePairs.push([i, (i + 7) % 220]);
          if (i % 3 === 0 && edgePairs.length < MAX_EDGES) edgePairs.push([i, 220 + (i % 80)]);
        }
      } else if (name === 'osint') {
        for (let i = 0; i < STRUCT_COUNT; i++) {
          const idx = i * 3;
          if (i < 55) {
            const u = (i / 55) * Math.PI * 2;
            const v = Math.acos(1 - 2 * ((i * 0.6180339) % 1));
            const r = 1.45 + (i % 3) * 0.12;
            targetPos[idx] = r * Math.sin(v) * Math.cos(u);
            targetPos[idx + 1] = r * Math.cos(v);
            targetPos[idx + 2] = r * Math.sin(v) * Math.sin(u);
            nodeMix[i] = 0.92;
          } else {
            const band = i % 3;
            const k = i - 55;
            const ang = (k / 245) * Math.PI * 6;
            const rad = 2.25 + band * 0.68;
            const tilt = (band - 1) * 0.55;
            targetPos[idx] = Math.cos(ang) * rad;
            targetPos[idx + 1] = Math.sin(ang) * rad * Math.sin(tilt) + (band - 1) * 0.35;
            targetPos[idx + 2] = Math.sin(ang) * rad * Math.cos(tilt);
            nodeMix[i] = band === 0 ? 0.12 : band === 1 ? 0.45 : 0.7;
          }
        }
        for (let i = 55; i < STRUCT_COUNT && edgePairs.length < MAX_EDGES; i++) {
          if (i % 2 === 0) edgePairs.push([i, i % 55]);
          if (i + 3 < STRUCT_COUNT && edgePairs.length < MAX_EDGES) edgePairs.push([i, i + 3]);
        }
      } else if (name === 'inference') {
        const hubs = [
          [0, 1.55, 0],
          [-2.5, -0.85, 0.85],
          [-1.3, -1.15, -1.9],
          [0.1, -1.35, 2.1],
          [1.55, -1.05, -1.7],
          [2.6, -0.75, 0.9],
        ];
        for (let i = 0; i < STRUCT_COUNT; i++) {
          const idx = i * 3;
          const cluster = i < 65 ? 0 : 1 + ((i - 65) % 5);
          const [hx, hy, hz] = hubs[cluster];
          const u = (i * 2.39996) % (Math.PI * 2);
          const v = Math.acos(1 - 2 * ((i * 0.38196) % 1));
          const r = cluster === 0 ? 0.68 : 0.54;
          targetPos[idx] = hx + r * Math.sin(v) * Math.cos(u);
          targetPos[idx + 1] = hy + r * Math.cos(v);
          targetPos[idx + 2] = hz + r * Math.sin(v) * Math.sin(u);
          nodeMix[i] = cluster === 0 ? 0.55 : (cluster / 5) * 0.85;
        }
        for (let i = 65; i < STRUCT_COUNT && edgePairs.length < MAX_EDGES; i++) {
          if (i % 3 === 0) edgePairs.push([i % 65, i]);
          if (i + 5 < STRUCT_COUNT && edgePairs.length < MAX_EDGES) edgePairs.push([i, i + 5]);
        }
      } else if (name === 'agents') {
        const stations = [
          [-1.9, 1.0, 0.85],
          [1.9, 1.0, -0.85],
          [1.7, -1.05, 1.15],
          [-1.7, -1.05, -1.15],
        ];
        for (let i = 0; i < STRUCT_COUNT; i++) {
          const idx = i * 3;
          if (i < 224) {
            const st = i % 4;
            const [sx, sy, sz] = stations[st];
            const u = (i * 1.91) % (Math.PI * 2);
            const v = Math.acos(1 - 2 * ((i * 0.431) % 1));
            const r = 0.66 + (i % 4) * 0.08;
            targetPos[idx] = sx + r * Math.sin(v) * Math.cos(u);
            targetPos[idx + 1] = sy + r * Math.cos(v);
            targetPos[idx + 2] = sz + r * Math.sin(v) * Math.sin(u);
            nodeMix[i] = st / 3;
          } else {
            const k = i - 224;
            const pair = k % 4;
            const from = stations[pair];
            const to = stations[(pair + 1) % 4];
            const t = ((k / 4) % 18) / 18;
            targetPos[idx] = from[0] + (to[0] - from[0]) * t + Math.sin(t * Math.PI) * 0.25;
            targetPos[idx + 1] = from[1] + (to[1] - from[1]) * t + Math.sin(t * Math.PI) * 0.35;
            targetPos[idx + 2] = from[2] + (to[2] - from[2]) * t;
            nodeMix[i] = 0.92;
          }
        }
        for (let i = 0; i < 224 && edgePairs.length < MAX_EDGES; i++) {
          edgePairs.push([i, (i + 4) % 224]);
          if (i % 4 === 0 && edgePairs.length < MAX_EDGES) edgePairs.push([i, (i + 1) % 224]);
        }
        for (let i = 224; i < STRUCT_COUNT - 4 && edgePairs.length < MAX_EDGES; i++) {
          edgePairs.push([i, i + 4]);
        }
      } else if (name === 'helix') {
        for (let i = 0; i < STRUCT_COUNT; i++) {
          const idx = i * 3;
          const strand = i % 2;
          const t = (i / STRUCT_COUNT) * Math.PI * 5.5 - Math.PI * 2.75;
          targetPos[idx] = Math.cos(t + strand * Math.PI) * 1.7;
          targetPos[idx + 1] = (i / STRUCT_COUNT - 0.5) * 5.2;
          targetPos[idx + 2] = Math.sin(t + strand * Math.PI) * 1.7;
          nodeMix[i] = strand === 0 ? 0.15 : 0.78;
        }
        for (let i = 0; i < STRUCT_COUNT - 2 && edgePairs.length < MAX_EDGES; i++) {
          edgePairs.push([i, i + 2]);
          if (i % 2 === 0 && i + 1 < STRUCT_COUNT && edgePairs.length < MAX_EDGES) edgePairs.push([i, i + 1]);
        }
      } else {
        for (let i = 0; i < STRUCT_COUNT; i++) {
          const idx = i * 3;
          const arm = i % 3;
          const frac = i / STRUCT_COUNT;
          const r = 0.55 + frac * 3.85;
          const angle = frac * Math.PI * 7.5 + (arm * Math.PI * 2) / 3;
          targetPos[idx] = Math.cos(angle) * r;
          targetPos[idx + 1] = Math.sin(angle * 0.5) * 0.45 - (1 - frac) * 0.45;
          targetPos[idx + 2] = Math.sin(angle) * r;
          nodeMix[i] = frac * 0.88;
        }
        for (let i = 0; i < STRUCT_COUNT - 3 && edgePairs.length < MAX_EDGES; i++) {
          edgePairs.push([i, i + 3]);
          if (i % 6 === 0 && i + 1 < STRUCT_COUNT && edgePairs.length < MAX_EDGES) edgePairs.push([i, i + 1]);
        }
      }

      for (let e = 0; e < edgePairs.length; e++) {
        edgePhases[e] = (e * 0.137) % 1;
        edgeMixes[e] = nodeMix[edgePairs[e][0]];
      }
    }

    let activeTopology: TopologyId = livePropsRef.current.topology;
    buildTopologyTargets(activeTopology);
    currPos.set(targetPos);

    // VAOs & Buffers
    const emptyVao = gl.createVertexArray();

    const meshVao = gl.createVertexArray();
    const meshPosBuf = gl.createBuffer();
    const meshNormBuf = gl.createBuffer();
    gl.bindVertexArray(meshVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, meshPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dynCrystalPos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, meshNormBuf);
    gl.bufferData(gl.ARRAY_BUFFER, dynCrystalNorm, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

    const pointVao = gl.createVertexArray();
    const pointPosBuf = gl.createBuffer();
    const pointSizeBuf = gl.createBuffer();
    const pointMixBuf = gl.createBuffer();
    const pointAlphaBuf = gl.createBuffer();
    gl.bindVertexArray(pointVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, pointPosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, currPos, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, pointSizeBuf);
    gl.bufferData(gl.ARRAY_BUFFER, nodeSize, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, pointMixBuf);
    gl.bufferData(gl.ARRAY_BUFFER, nodeMix, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, pointAlphaBuf);
    gl.bufferData(gl.ARRAY_BUFFER, nodeAlpha, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0);

    const lineVertCount = MAX_TOTAL_LINES * 2;
    const linePosArr = new Float32Array(lineVertCount * 3);
    const lineTArr = new Float32Array(lineVertCount);
    const linePhaseArr = new Float32Array(lineVertCount);
    const lineMixArr = new Float32Array(lineVertCount);
    for (let e = 0; e < MAX_TOTAL_LINES; e++) {
      lineTArr[e * 2] = 0;
      lineTArr[e * 2 + 1] = 1;
    }

    const lineVao = gl.createVertexArray();
    const linePosBuf = gl.createBuffer();
    const lineTBuf = gl.createBuffer();
    const linePhaseBuf = gl.createBuffer();
    const lineMixBuf = gl.createBuffer();
    gl.bindVertexArray(lineVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, linePosBuf);
    gl.bufferData(gl.ARRAY_BUFFER, linePosArr, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, lineTBuf);
    gl.bufferData(gl.ARRAY_BUFFER, lineTArr, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, linePhaseBuf);
    gl.bufferData(gl.ARRAY_BUFFER, linePhaseArr, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, lineMixBuf);
    gl.bufferData(gl.ARRAY_BUFFER, lineMixArr, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, 0, 0);

    const bgU = {
      uTime: gl.getUniformLocation(bgProg, 'uTime'),
      uMouse: gl.getUniformLocation(bgProg, 'uMouse'),
      uTheme: gl.getUniformLocation(bgProg, 'uTheme'),
      uWarp: gl.getUniformLocation(bgProg, 'uWarp'),
      uAspect: gl.getUniformLocation(bgProg, 'uAspect'),
    };
    const meshU = {
      uProj: gl.getUniformLocation(meshProg, 'uProj'),
      uView: gl.getUniformLocation(meshProg, 'uView'),
      uCorePos: gl.getUniformLocation(meshProg, 'uCorePos'),
      uCamPos: gl.getUniformLocation(meshProg, 'uCamPos'),
      uTheme: gl.getUniformLocation(meshProg, 'uTheme'),
      uShatter: gl.getUniformLocation(meshProg, 'uShatter'),
    };
    const lineU = {
      uProj: gl.getUniformLocation(lineProg, 'uProj'),
      uView: gl.getUniformLocation(lineProg, 'uView'),
      uTime: gl.getUniformLocation(lineProg, 'uTime'),
      uTheme: gl.getUniformLocation(lineProg, 'uTheme'),
      uWarp: gl.getUniformLocation(lineProg, 'uWarp'),
      uPulseBoost: gl.getUniformLocation(lineProg, 'uPulseBoost'),
    };
    const pointU = {
      uProj: gl.getUniformLocation(pointProg, 'uProj'),
      uView: gl.getUniformLocation(pointProg, 'uView'),
      uDpr: gl.getUniformLocation(pointProg, 'uDpr'),
      uMaxSize: gl.getUniformLocation(pointProg, 'uMaxSize'),
      uShockWave: gl.getUniformLocation(pointProg, 'uShockWave'),
      uTheme: gl.getUniformLocation(pointProg, 'uTheme'),
    };

    const state = {
      mouseX: 0,
      mouseY: 0,
      smoothMouseX: 0,
      smoothMouseY: 0,
      dragYaw: 0,
      dragPitch: 0,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragMoved: false,
      smoothScroll: 0,
      warpVal: 0,
      themeVal: livePropsRef.current.theme === 'light' ? 1 : 0,
      shatterVal: livePropsRef.current.shattered ? 1 : 0,
      shockActive: 0,
      shockOrigin: [0, 0, 0],
      shockRadius: 0,
      pulseBoost: 0,
      simTime: 0,
      dpr: 1,
      width: 1,
      height: 1,
      projMatrix: makePerspective(0.86, 1, 0.1, 70),
    };

    const resize = () => {
      state.dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.width = Math.max(window.innerWidth, 1);
      state.height = Math.max(window.innerHeight, 1);
      canvas.width = Math.floor(state.width * state.dpr);
      canvas.height = Math.floor(state.height * state.dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      state.projMatrix = makePerspective(0.86, state.width / state.height, 0.1, 70);
    };
    resize();

    const triggerPulse = (clientX?: number, clientY?: number) => {
      const nx = typeof clientX === 'number' ? (clientX / state.width) * 2 - 1 : 0;
      const ny = typeof clientY === 'number' ? -((clientY / state.height) * 2 - 1) : 0;
      state.shockOrigin = [nx * 3, ny * 2, 0];
      state.shockRadius = 0.05;
      state.shockActive = 1.0;
      state.pulseBoost = 1.0;
      if (livePropsRef.current.reducedMotion) renderFrame(0.016);
    };
    pulseTriggerRef.current = triggerPulse;

    const onPointerMove = (e: PointerEvent) => {
      state.mouseX = (e.clientX / state.width) * 2 - 1;
      state.mouseY = -((e.clientY / state.height) * 2 - 1);
      if (state.isDragging) {
        const dx = e.clientX - state.dragStartX;
        const dy = e.clientY - state.dragStartY;
        if (Math.hypot(dx, dy) > 3) state.dragMoved = true;
        state.dragStartX = e.clientX;
        state.dragStartY = e.clientY;
        state.dragYaw += dx * 0.0055;
        state.dragPitch = Math.max(-0.9, Math.min(0.9, state.dragPitch + dy * 0.0045));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('[role="button"], [role="link"], [role="dialog"], a, button, input, [tabindex]')) return;
      state.isDragging = true;
      state.dragMoved = false;
      state.dragStartX = e.clientX;
      state.dragStartY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (state.isDragging && !state.dragMoved) {
        const target = e.target as HTMLElement | null;
        if (!target?.closest('[role="button"], [role="link"], [role="dialog"], a, button, input, [tabindex]')) {
          triggerPulse(e.clientX, e.clientY);
        }
      }
      state.isDragging = false;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });

    let lastTs = performance.now();
    let rafId = 0;

    function rotateVec(
      x: number, y: number, z: number,
      ry: number, rx: number
    ): [number, number, number] {
      const cy = Math.cos(ry), sy = Math.sin(ry);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      const cx = Math.cos(rx), sx = Math.sin(rx);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;
      return [x1, y2, z2];
    }

    function renderFrame(dt: number) {
      const props = livePropsRef.current;
      if (props.topology !== activeTopology) {
        activeTopology = props.topology;
        buildTopologyTargets(activeTopology);
      }

      const speedMult = props.warp ? 2.45 : 1.0;
      if (!props.reducedMotion) {
        state.simTime += dt * speedMult;
      }

      state.smoothMouseX += (state.mouseX - state.smoothMouseX) * 0.08;
      state.smoothMouseY += (state.mouseY - state.smoothMouseY) * 0.08;
      state.smoothScroll += (props.scrollProgress - state.smoothScroll) * 0.09;
      state.themeVal += ((props.theme === 'light' ? 1 : 0) - state.themeVal) * 0.14;
      state.warpVal += ((props.warp ? 1 : 0) - state.warpVal) * 0.09;
      state.shatterVal += ((props.shattered ? 1 : 0) - state.shatterVal) * 0.09;
      state.pulseBoost = Math.max(0, state.pulseBoost - dt * 0.85);

      if (state.shockActive > 0) {
        state.shockRadius += dt * 7.8;
        state.shockActive = Math.max(0, state.shockActive - dt * 0.72);
      }

      const t = state.simTime;
      const morphRate = props.reducedMotion ? 1.0 : Math.min(1, dt * 4.4);
      const pointerWorldX = state.smoothMouseX * 3.6;
      const pointerWorldY = state.smoothMouseY * 2.4;

      for (let i = 0; i < STRUCT_COUNT; i++) {
        const idx = i * 3;
        let x = currPos[idx] + (targetPos[idx] - currPos[idx]) * morphRate;
        let y = currPos[idx + 1] + (targetPos[idx + 1] - currPos[idx + 1]) * morphRate;
        let z = currPos[idx + 2] + (targetPos[idx + 2] - currPos[idx + 2]) * morphRate;

        if (!props.reducedMotion) {
          const ph = nodePhase[i];
          x += Math.sin(t * 0.9 + ph) * 0.012;
          y += Math.cos(t * 0.75 + ph * 1.3) * 0.012;
          z += Math.sin(t * 0.65 - ph) * 0.012;
        }

        const dx = x - pointerWorldX;
        const dy = y - pointerWorldY;
        const distSq = dx * dx + dy * dy + 0.35;
        if (distSq < 3.6) {
          const force = (0.045 / distSq) * (1.0 + state.warpVal * 0.7);
          x += dx * force - dy * force * 0.35;
          y += dy * force + dx * force * 0.35;
        }

        if (state.shockActive > 0.01) {
          const sx = x - state.shockOrigin[0];
          const sy = y - state.shockOrigin[1];
          const sz = z - state.shockOrigin[2];
          const d = Math.hypot(sx, sy, sz) || 0.01;
          const band = Math.exp(-Math.pow(d - state.shockRadius, 2) * 1.6);
          const push = band * state.shockActive * 0.14;
          x += (sx / d) * push;
          y += (sy / d) * push;
          z += (sz / d) * push;
        }

        currPos[idx] = x;
        currPos[idx + 1] = y;
        currPos[idx + 2] = z;
      }

      if (!props.reducedMotion) {
        const starSpeed = dt * (0.22 + state.warpVal * 2.4);
        for (let i = STRUCT_COUNT; i < TOTAL_NODES; i++) {
          const idx = i * 3;
          currPos[idx + 2] += starSpeed;
          if (currPos[idx + 2] > 6.5) currPos[idx + 2] = -14.0;
        }
      }

      // Camera orbit + asymmetric hero framing
      const orbitAngle = (props.reducedMotion ? 0.35 : t * 0.16) + state.smoothMouseX * 0.42 + state.smoothScroll * 1.35 + state.dragYaw;
      const camRadius = 7.6 - state.warpVal * 1.15 - Math.sin(state.smoothScroll * Math.PI) * 0.8;
      const camX = Math.sin(orbitAngle) * camRadius * 0.58;
      const camY = state.smoothMouseY * 1.4 + state.dragPitch * 2.2 + (0.5 - state.smoothScroll) * 1.6;
      const camZ = Math.cos(orbitAngle) * camRadius;
      const desktopFactor = state.width >= 900 ? 1.0 : 0.0;
      const heroOffset = -1.15 * desktopFactor * Math.max(0, 1.0 - state.smoothScroll * 3.0);
      const viewMatrix = makeLookAt(camX + heroOffset, camY, camZ, heroOffset, -state.smoothScroll * 0.2, 0, 0, 1, 0);

      // Update lit faceted crystal + shatter transformation
      const coreRotY = (props.reducedMotion ? 0.4 : t * 0.28) + state.dragYaw * 0.5;
      const coreRotX = (props.reducedMotion ? 0.2 : Math.sin(t * 0.4) * 0.22) + state.smoothMouseY * 0.18;
      const corePos: [number, number, number] = [0, Math.sin(t * 0.8) * 0.08, 0];

      for (let f = 0; f < crystal.triCount; f++) {
        const cx = crystal.centers[f * 3];
        const cy = crystal.centers[f * 3 + 1];
        const cz = crystal.centers[f * 3 + 2];
        const [dcx, dcy, dcz] = normalize3(cx, cy, cz);
        const explode = state.shatterVal * (1.45 + (f % 5) * 0.24);
        const localSpin = state.shatterVal * (1.2 + (f % 3) * 0.5);

        const [nx, ny, nz] = rotateVec(
          crystal.baseNorm[f * 9],
          crystal.baseNorm[f * 9 + 1],
          crystal.baseNorm[f * 9 + 2],
          coreRotY + localSpin,
          coreRotX + localSpin * 0.6
        );

        for (let k = 0; k < 3; k++) {
          const o = f * 9 + k * 3;
          const lx = crystal.basePos[o] - cx;
          const ly = crystal.basePos[o + 1] - cy;
          const lz = crystal.basePos[o + 2] - cz;
          const [rlx, rly, rlz] = rotateVec(lx, ly, lz, localSpin, localSpin * 0.6);
          const [px, py, pz] = rotateVec(
            cx + rlx + dcx * explode,
            cy + rly + dcy * explode,
            cz + rlz + dcz * explode,
            coreRotY,
            coreRotX
          );
          dynCrystalPos[o] = px;
          dynCrystalPos[o + 1] = py;
          dynCrystalPos[o + 2] = pz;
          dynCrystalNorm[o] = nx;
          dynCrystalNorm[o + 1] = ny;
          dynCrystalNorm[o + 2] = nz;
        }

        for (let e = 0; e < 3; e++) {
          const wo = f * 18 + e * 6;
          for (let end = 0; end < 2; end++) {
            const pOff = wo + end * 3;
            const lx = crystal.wireBase[pOff] - cx;
            const ly = crystal.wireBase[pOff + 1] - cy;
            const lz = crystal.wireBase[pOff + 2] - cz;
            const [rlx, rly, rlz] = rotateVec(lx, ly, lz, localSpin, localSpin * 0.6);
            const [px, py, pz] = rotateVec(
              cx + rlx + dcx * explode,
              cy + rly + dcy * explode,
              cz + rlz + dcz * explode,
              coreRotY,
              coreRotX
            );
            dynWirePos[pOff] = px + corePos[0];
            dynWirePos[pOff + 1] = py + corePos[1];
            dynWirePos[pOff + 2] = pz + corePos[2];
          }
        }
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, meshPosBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynCrystalPos);
      gl.bindBuffer(gl.ARRAY_BUFFER, meshNormBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, dynCrystalNorm);

      gl.bindBuffer(gl.ARRAY_BUFFER, pointPosBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, currPos);
      gl.bindBuffer(gl.ARRAY_BUFFER, pointMixBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, nodeMix);

      // Build lines: topology edges + crystal wireframe + 2 tilted gyroscope rings
      const activeTopologyEdges = Math.min(edgePairs.length, MAX_EDGES);
      let cursor = 0;

      for (let e = 0; e < activeTopologyEdges; e++) {
        const [a, b] = edgePairs[e];
        const a3 = a * 3, b3 = b * 3, v = cursor * 6;
        linePosArr[v] = currPos[a3];
        linePosArr[v + 1] = currPos[a3 + 1];
        linePosArr[v + 2] = currPos[a3 + 2];
        linePosArr[v + 3] = currPos[b3];
        linePosArr[v + 4] = currPos[b3 + 1];
        linePosArr[v + 5] = currPos[b3 + 2];
        linePhaseArr[cursor * 2] = linePhaseArr[cursor * 2 + 1] = edgePhases[e];
        lineMixArr[cursor * 2] = lineMixArr[cursor * 2 + 1] = edgeMixes[e];
        cursor++;
      }

      const wireEdgeCount = crystal.triCount * 3;
      for (let w = 0; w < wireEdgeCount; w++) {
        const v = cursor * 6;
        const w6 = w * 6;
        linePosArr[v] = dynWirePos[w6];
        linePosArr[v + 1] = dynWirePos[w6 + 1];
        linePosArr[v + 2] = dynWirePos[w6 + 2];
        linePosArr[v + 3] = dynWirePos[w6 + 3];
        linePosArr[v + 4] = dynWirePos[w6 + 4];
        linePosArr[v + 5] = dynWirePos[w6 + 5];
        linePhaseArr[cursor * 2] = linePhaseArr[cursor * 2 + 1] = (w * 0.05) % 1;
        lineMixArr[cursor * 2] = lineMixArr[cursor * 2 + 1] = 0.25 + state.shatterVal * 0.65;
        cursor++;
      }

      for (let ringIdx = 0; ringIdx < 2; ringIdx++) {
        const rad = ringIdx === 0 ? 1.72 : 2.02;
        const tiltY = ringIdx === 0 ? 0.55 + t * 0.12 : -0.65 - t * 0.09;
        const tiltX = ringIdx === 0 ? 0.95 : -0.45;
        for (let s = 0; s < RING_SEGS; s++) {
          const a0 = (s / RING_SEGS) * Math.PI * 2;
          const a1 = ((s + 1) / RING_SEGS) * Math.PI * 2;
          const [p0x, p0y, p0z] = rotateVec(Math.cos(a0) * rad, 0, Math.sin(a0) * rad, tiltY, tiltX);
          const [p1x, p1y, p1z] = rotateVec(Math.cos(a1) * rad, 0, Math.sin(a1) * rad, tiltY, tiltX);
          const v = cursor * 6;
          linePosArr[v] = p0x + corePos[0];
          linePosArr[v + 1] = p0y + corePos[1];
          linePosArr[v + 2] = p0z + corePos[2];
          linePosArr[v + 3] = p1x + corePos[0];
          linePosArr[v + 4] = p1y + corePos[1];
          linePosArr[v + 5] = p1z + corePos[2];
          linePhaseArr[cursor * 2] = linePhaseArr[cursor * 2 + 1] = s / RING_SEGS;
          lineMixArr[cursor * 2] = lineMixArr[cursor * 2 + 1] = ringIdx === 0 ? 0.18 : 0.85;
          cursor++;
        }
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, linePosBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, linePosArr.subarray(0, cursor * 6));
      gl.bindBuffer(gl.ARRAY_BUFFER, linePhaseBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, linePhaseArr.subarray(0, cursor * 2));
      gl.bindBuffer(gl.ARRAY_BUFFER, lineMixBuf);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lineMixArr.subarray(0, cursor * 2));

      // Draw 1: Background atmospheric nebula
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(bgProg);
      gl.bindVertexArray(emptyVao);
      gl.uniform1f(bgU.uTime, t);
      gl.uniform2f(bgU.uMouse, state.smoothMouseX, state.smoothMouseY);
      gl.uniform1f(bgU.uTheme, state.themeVal);
      gl.uniform1f(bgU.uWarp, state.warpVal);
      gl.uniform1f(bgU.uAspect, state.width / state.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Draw 2: Solid lit faceted 3D icosahedron crystal core
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(meshProg);
      gl.bindVertexArray(meshVao);
      gl.uniformMatrix4fv(meshU.uProj, false, state.projMatrix);
      gl.uniformMatrix4fv(meshU.uView, false, viewMatrix);
      gl.uniform3f(meshU.uCorePos, corePos[0], corePos[1], corePos[2]);
      gl.uniform3f(meshU.uCamPos, camX + heroOffset, camY, camZ);
      gl.uniform1f(meshU.uTheme, state.themeVal);
      gl.uniform1f(meshU.uShatter, state.shatterVal);
      gl.drawArrays(gl.TRIANGLES, 0, crystal.triCount * 3);

      // Draw 3: 3D lines + traveling packets + gyroscope rings
      gl.disable(gl.DEPTH_TEST);
      if (state.themeVal < 0.5) {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      } else {
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      }

      gl.useProgram(lineProg);
      gl.bindVertexArray(lineVao);
      gl.uniformMatrix4fv(lineU.uProj, false, state.projMatrix);
      gl.uniformMatrix4fv(lineU.uView, false, viewMatrix);
      gl.uniform1f(lineU.uTime, t);
      gl.uniform1f(lineU.uTheme, state.themeVal);
      gl.uniform1f(lineU.uWarp, state.warpVal);
      gl.uniform1f(lineU.uPulseBoost, state.pulseBoost);
      gl.drawArrays(gl.LINES, 0, cursor * 2);

      // Draw 4: Luminous 3D particles & ambient stars
      gl.useProgram(pointProg);
      gl.bindVertexArray(pointVao);
      gl.uniformMatrix4fv(pointU.uProj, false, state.projMatrix);
      gl.uniformMatrix4fv(pointU.uView, false, viewMatrix);
      gl.uniform1f(pointU.uDpr, state.dpr);
      gl.uniform1f(pointU.uMaxSize, MAX_POINT_SIZE);
      gl.uniform1f(pointU.uShockWave, state.shockActive);
      gl.uniform1f(pointU.uTheme, state.themeVal);
      gl.drawArrays(gl.POINTS, 0, TOTAL_NODES);
    }

    const loop = (now: number) => {
      const dt = Math.min((now - lastTs) * 0.001, 0.05);
      lastTs = now;
      renderFrame(dt);
      if (!livePropsRef.current.reducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(loop);
      } else {
        rafId = 0;
      }
    };

    const startLoop = () => {
      renderFrame(0.016);
      if (!livePropsRef.current.reducedMotion && !rafId && !document.hidden) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    };

    const onVisibility = () => {
      if (document.hidden && rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      } else {
        startLoop();
      }
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    canvas.addEventListener('webglcontextlost', onContextLost);
    startLoop();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('webglcontextlost', onContextLost);
    };
  }, []);

  // Trigger single frame render when topology/theme/shatter changes under reduced motion
  useEffect(() => {
    if (reducedMotion) {
      pulseTriggerRef.current?.();
    }
  }, [topology, theme, shattered, reducedMotion]);

  const washStyle =
    theme === 'dark'
      ? {
          backgroundImage:
            'linear-gradient(90deg, rgba(5,7,15,0.86) 0%, rgba(5,7,15,0.46) 44%, rgba(5,7,15,0.12) 100%)',
        }
      : {
          backgroundImage:
            'linear-gradient(90deg, rgba(244,246,252,0.82) 0%, rgba(244,246,252,0.42) 48%, rgba(244,246,252,0.14) 100%)',
        };

  return (
    <View style={[StyleSheet.absoluteFill, styles.root]} pointerEvents="none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />
      <View style={[StyleSheet.absoluteFill, washStyle as any]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    zIndex: 0,
  },
});
