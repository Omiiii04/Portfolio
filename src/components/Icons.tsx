import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect, G } from 'react-native-svg';
import type { ProjectId } from '../data/portfolio';
import { MOTION } from '../theme/tokens';

interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function ChatIcon({ size = 18, color = 'currentColor', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function SunIcon({ size = 18, color = 'currentColor', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx={12} cy={12} r={4} stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function MoonIcon({ size = 18, color = 'currentColor', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CopyIcon({ size = 16, color = 'currentColor', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={9} y={9} width={11} height={11} rx={2} stroke={color} strokeWidth={strokeWidth} />
      <Path
        d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </Svg>
  );
}

export function CheckIcon({ size = 16, color = 'currentColor', strokeWidth = 2.2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M5 13l4 4L19 7"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function CloseIcon({ size = 18, color = 'currentColor', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M6 6l12 12M18 6L6 18" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function MenuIcon({ size = 18, color = 'currentColor', strokeWidth = 1.9 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M4 7h16M4 12h16M4 17h16" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" />
    </Svg>
  );
}

export function PulseIcon({ size = 16, color = 'currentColor', strokeWidth = 2 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M3 12h4l3-7 4 14 3-7h4"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export function ExternalIcon({ size = 15, color = 'currentColor', strokeWidth = 1.9 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M7 17L17 7M9 7h8v8" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function SparkleIcon({ size = 16, color = 'currentColor', strokeWidth = 1.8 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="m12 3 2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4L12 3Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

// Cross-fades two icons smoothly (scale 0.25 -> 1, opacity 0 -> 1 over 300ms easeSnap)
export function CrossFadeIcon({
  active,
  size = 16,
  from,
  to,
  reducedMotion,
}: {
  active: boolean;
  size?: number;
  from: React.ReactNode;
  to: React.ReactNode;
  reducedMotion: boolean;
}) {
  const progress = useRef(new Animated.Value(active ? 1 : 0)).current;
  const didMount = useRef(false);

  useEffect(() => {
    if (!didMount.current) {
      didMount.current = true;
      progress.setValue(active ? 1 : 0);
      return;
    }
    Animated.timing(progress, {
      toValue: active ? 1 : 0,
      duration: reducedMotion ? 120 : MOTION.iconSwapMs,
      easing: MOTION.easeSnap,
      useNativeDriver: false,
    }).start();
  }, [active, progress, reducedMotion]);

  const fromOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const toOpacity = progress;
  const fromScale = reducedMotion ? 1 : progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0.25] });
  const toScale = reducedMotion ? 1 : progress.interpolate({ inputRange: [0, 1], outputRange: [0.25, 1] });

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View
        style={{
          position: 'absolute',
          opacity: fromOpacity,
          transform: [{ scale: fromScale }],
        }}
      >
        {from}
      </Animated.View>
      <Animated.View
        style={{
          position: 'absolute',
          opacity: toOpacity,
          transform: [{ scale: toScale }],
        }}
      >
        {to}
      </Animated.View>
    </View>
  );
}

// Geometric schematic art inside each project card (inspired by om-portfolio-3d)
export function ProjectBlueprint({
  projectId,
  accentA,
  accentB,
  accentC,
}: {
  projectId: ProjectId;
  accentA: string;
  accentB: string;
  accentC: string;
}) {
  if (projectId === 'osint') {
    return (
      <Svg width={150} height={124} viewBox="0 0 180 150" fill="none">
        <G stroke={accentA} strokeOpacity={0.62}>
          <Circle cx={90} cy={75} r={52} strokeDasharray="3 5" strokeWidth={1.3} />
          <Ellipse cx={90} cy={75} rx={72} ry={26} transform="rotate(-32 90 75)" strokeWidth={1.2} />
          <Ellipse cx={90} cy={75} rx={72} ry={26} transform="rotate(44 90 75)" strokeWidth={1.2} />
          <Path d="M90 18 128 43 128 102 90 130 52 102 52 43 90 18Z" strokeOpacity={0.42} strokeWidth={1.2} />
        </G>
        <Circle cx={90} cy={75} r={8} fill={accentB} />
        <Circle cx={90} cy={75} r={16} stroke={accentB} strokeOpacity={0.45} strokeWidth={1.3} />
        <Circle cx={142} cy={42} r={3.5} fill={accentC} />
      </Svg>
    );
  }

  if (projectId === 'inference') {
    return (
      <Svg width={150} height={124} viewBox="0 0 180 150" fill="none">
        <G stroke={accentB} strokeOpacity={0.58} strokeWidth={1.25}>
          <Circle cx={90} cy={75} r={18} />
          <Circle cx={90} cy={75} r={42} strokeDasharray="2 5" />
          <Path d="M90 33V13M90 137v-20M48 75H26m128 0h-22M60 45 43 28m77 94-17-17m14-60 17-17M60 105l-17 17" />
          <Rect x={79} y={64} width={22} height={22} rx={5} transform="rotate(45 90 75)" />
        </G>
        <G fill={accentA}>
          <Circle cx={90} cy={13} r={4} />
          <Circle cx={154} cy={75} r={4} />
          <Circle cx={43} cy={28} r={4} />
          <Circle cx={43} cy={122} r={4} />
        </G>
      </Svg>
    );
  }

  if (projectId === 'agents') {
    return (
      <Svg width={150} height={124} viewBox="0 0 180 150" fill="none">
        <G stroke={accentC} strokeOpacity={0.62} strokeWidth={1.25}>
          <Path d="M90 28 136 54 136 104 90 130 44 104 44 54 90 28Z" />
          <Path d="M90 28v102M44 54l92 50M136 54l-92 50" strokeOpacity={0.34} />
        </G>
        <G fill={accentA}>
          <Circle cx={90} cy={28} r={5} />
          <Circle cx={136} cy={54} r={5} />
          <Circle cx={136} cy={104} r={5} />
          <Circle cx={90} cy={130} r={5} />
        </G>
        <Circle cx={90} cy={79} r={7} fill={accentB} />
      </Svg>
    );
  }

  return (
    <Svg width={150} height={124} viewBox="0 0 180 150" fill="none">
      <G stroke={accentA} strokeOpacity={0.62} strokeWidth={1.25}>
        <Rect x={38} y={31} width={104} height={88} rx={13} />
        <Path d="M52 48h76M52 61h44M52 74h61M52 87h30" />
        <Circle cx={117} cy={96} r={18} />
        <Path d="m108 96 6 6 12-14" stroke={accentC} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </G>
      <Circle cx={40} cy={34} r={4} fill={accentB} />
    </Svg>
  );
}
