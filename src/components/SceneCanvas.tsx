import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import type { TopologyId } from '../data/portfolio';
import { PALETTES, type ThemeMode } from '../theme/tokens';

export interface SceneCanvasProps {
  topology: TopologyId;
  theme: ThemeMode;
  warp: boolean;
  shattered: boolean;
  pulseSeq: number;
  scrollProgress: number;
  reducedMotion: boolean;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
  mix: number;
}

function generateNativeNodes(topology: TopologyId, shattered: boolean): Vec3[] {
  const count = 48;
  const nodes: Vec3[] = [];
  for (let i = 0; i < count; i++) {
    const frac = i / count;
    const a = frac * Math.PI * 2;
    let x = 0, y = 0, z = 0;
    if (topology === 'helix') {
      const s = i % 2;
      x = Math.cos(a * 2.5 + s * Math.PI) * 1.4;
      y = (frac - 0.5) * 3.8;
      z = Math.sin(a * 2.5 + s * Math.PI) * 1.4;
    } else if (topology === 'inference') {
      const cluster = i < 10 ? 0 : 1 + (i % 5);
      const ang = ((cluster - 1) / 5) * Math.PI * 2;
      const cx = cluster === 0 ? 0 : Math.cos(ang) * 1.8;
      const cy = cluster === 0 ? 1.1 : -0.9;
      const cz = cluster === 0 ? 0 : Math.sin(ang) * 1.8;
      x = cx + Math.cos(i * 1.7) * 0.35;
      y = cy + Math.sin(i * 2.1) * 0.35;
      z = cz + Math.cos(i * 2.9) * 0.35;
    } else if (topology === 'vortex') {
      const r = 0.4 + frac * 2.5;
      x = Math.cos(frac * Math.PI * 6) * r;
      y = Math.sin(frac * Math.PI * 3) * 0.4;
      z = Math.sin(frac * Math.PI * 6) * r;
    } else {
      const r = 1.65 + 0.5 * Math.cos(3 * a);
      x = r * Math.cos(2 * a);
      y = r * Math.sin(2 * a) * 0.78;
      z = 0.85 * Math.sin(3 * a);
    }
    const explode = shattered ? 1.75 : 1.0;
    nodes.push({ x: x * explode, y: y * explode, z: z * explode, mix: frac });
  }
  return nodes;
}

export function SceneCanvas({
  topology,
  theme,
  warp,
  shattered,
  scrollProgress,
  reducedMotion,
}: SceneCanvasProps) {
  const { width, height } = useWindowDimensions();
  const palette = PALETTES[theme];
  const [angle, setAngle] = useState(0.4);
  const dragOffset = useRef(0);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6,
        onPanResponderMove: (_, g) => {
          dragOffset.current += g.vx * 0.04;
        },
      }),
    []
  );

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;
    let last = Date.now();
    const tick = () => {
      const now = Date.now();
      const dt = Math.min((now - last) * 0.001, 0.05);
      last = now;
      setAngle((prev) => prev + dt * (warp ? 1.1 : 0.35) + dragOffset.current * 0.08);
      dragOffset.current *= 0.92;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [warp, reducedMotion]);

  const nodes = useMemo(() => generateNativeNodes(topology, shattered), [topology, shattered]);

  const projected = useMemo(() => {
    const yaw = angle + scrollProgress * 1.4;
    const cosY = Math.cos(yaw);
    const sinY = Math.sin(yaw);
    const scale = Math.min(width, height) * 0.24;
    return nodes.map((n) => {
      const rx = n.x * cosY + n.z * sinY;
      const rz = -n.x * sinY + n.z * cosY;
      const depth = 5.4 - rz;
      const persp = 4.2 / Math.max(depth, 1.5);
      return {
        sx: width * 0.5 + rx * scale * persp,
        sy: height * 0.38 + n.y * scale * persp,
        r: Math.max(2, 5.5 * persp),
        opacity: Math.min(0.9, Math.max(0.2, persp * 0.85)),
        mix: n.mix,
      };
    });
  }, [nodes, angle, scrollProgress, width, height]);

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: palette.bg }]} {...panResponder.panHandlers}>
      <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
        {projected.map((p, idx) => {
          const next = projected[(idx + 1) % projected.length];
          return (
            <Line
              key={`e-${idx}`}
              x1={p.sx}
              y1={p.sy}
              x2={next.sx}
              y2={next.sy}
              stroke={idx % 3 === 0 ? palette.b : palette.a}
              strokeOpacity={0.22}
              strokeWidth={1.1}
            />
          );
        })}
        {projected.map((p, idx) => (
          <Circle
            key={`n-${idx}`}
            cx={p.sx}
            cy={p.sy}
            r={p.r}
            fill={p.mix > 0.7 ? palette.c : p.mix > 0.4 ? palette.b : palette.a}
            fillOpacity={p.opacity}
          />
        ))}
      </Svg>
    </View>
  );
}
