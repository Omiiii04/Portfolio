import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type GestureResponderEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { MOTION, RADII, type Palette } from '../theme/tokens';

export type ButtonVariant = 'primary' | 'secondary' | 'chip' | 'ghost';

interface FluidButtonProps {
  label: string;
  onPress: (e: GestureResponderEvent) => void;
  palette: Palette;
  reducedMotion: boolean;
  variant?: ButtonVariant;
  active?: boolean;
  disabled?: boolean;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  compact?: boolean;
}

export function FluidButton({
  label,
  onPress,
  palette,
  reducedMotion,
  variant = 'primary',
  active = false,
  disabled = false,
  leadingIcon,
  trailingIcon,
  style,
  accessibilityLabel,
  compact = false,
}: FluidButtonProps) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;
  const [hovered, setHovered] = useState(false);

  const canHover = useMemo(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(hover: hover)').matches;
  }, []);

  const handlePressIn = () => {
    if (disabled) return;
    if (reducedMotion) {
      Animated.timing(opacity, {
        toValue: 0.82,
        duration: MOTION.pressMs,
        easing: MOTION.easeOut,
        useNativeDriver: false,
      }).start();
      return;
    }
    Animated.timing(scale, {
      toValue: MOTION.pressScale,
      duration: MOTION.pressMs,
      easing: MOTION.easeOut,
      useNativeDriver: false,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    if (reducedMotion) {
      Animated.timing(opacity, {
        toValue: 1,
        duration: MOTION.pressMs,
        easing: MOTION.easeOut,
        useNativeDriver: false,
      }).start();
      return;
    }
    Animated.timing(scale, {
      toValue: 1,
      duration: MOTION.pressMs,
      easing: MOTION.easeOut,
      useNativeDriver: false,
    }).start();
  };

  const basePadH = compact ? 13 : 18;
  const basePadV = compact ? 8 : 11;
  // Optical alignment: 2px less padding on the icon side
  const padLeft = leadingIcon ? Math.max(8, basePadH - 2) : basePadH;
  const padRight = trailingIcon ? Math.max(8, basePadH - 2) : basePadH;

  const isPrimary = variant === 'primary';
  const isChip = variant === 'chip';
  const isGhost = variant === 'ghost';

  const bgColor = isPrimary
    ? palette.a
    : isChip
      ? active
        ? palette.a
        : palette.surf2
      : isGhost
        ? hovered
          ? palette.surf2
          : 'transparent'
        : palette.surf;

  const borderColor = isPrimary
    ? 'transparent'
    : active || hovered
      ? palette.a
      : palette.line;

  const textColor = isPrimary || (isChip && active) ? palette.onAccent : palette.ink;

  const webGradientStyle =
    Platform.OS === 'web' && isPrimary
      ? ({
          backgroundImage: `linear-gradient(105deg, ${palette.a}, ${palette.b})`,
          cursor: disabled ? 'default' : 'pointer',
          WebkitTapHighlightColor: 'transparent',
        } as unknown as ViewStyle)
      : Platform.OS === 'web'
        ? ({
            cursor: disabled ? 'default' : 'pointer',
            WebkitTapHighlightColor: 'transparent',
          } as unknown as ViewStyle)
        : undefined;

  return (
    <Animated.View style={[{ transform: [{ scale }], opacity: disabled ? 0.48 : opacity }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
        accessibilityState={{ disabled, selected: active }}
        disabled={disabled}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onHoverIn={canHover ? () => setHovered(true) : undefined}
        onHoverOut={canHover ? () => setHovered(false) : undefined}
        style={[
          styles.base,
          {
            paddingLeft: padLeft,
            paddingRight: padRight,
            paddingVertical: basePadV,
            minHeight: compact ? 36 : 44,
            backgroundColor: bgColor,
            borderColor,
            borderWidth: isPrimary ? 1 : 1.25,
          },
          webGradientStyle,
        ]}
      >
        {leadingIcon ? <View style={styles.iconSlot}>{leadingIcon}</View> : null}
        <Text
          style={[
            styles.label,
            {
              color: textColor,
              fontSize: compact ? 13 : 15,
              fontWeight: isPrimary ? '700' : '600',
            },
          ]}
        >
          {label}
        </Text>
        {trailingIcon ? <View style={styles.iconSlot}>{trailingIcon}</View> : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: RADII.pill,
  },
  label: {
    letterSpacing: -0.1,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOnlyBase: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
});

export function FluidIconButton({
  icon,
  onPress,
  palette,
  reducedMotion,
  accessibilityLabel,
  size = 40,
  primary = false,
  expanded,
  style,
}: {
  icon: React.ReactNode;
  onPress: (e: GestureResponderEvent) => void;
  palette: Palette;
  reducedMotion: boolean;
  accessibilityLabel: string;
  size?: number;
  primary?: boolean;
  expanded?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const animateTo = (toScale: number, toOpacity: number) => {
    if (reducedMotion) {
      Animated.timing(opacity, {
        toValue: toOpacity,
        duration: MOTION.pressMs,
        easing: MOTION.easeOut,
        useNativeDriver: false,
      }).start();
      return;
    }
    Animated.timing(scale, {
      toValue: toScale,
      duration: MOTION.pressMs,
      easing: MOTION.easeOut,
      useNativeDriver: false,
    }).start();
  };

  const webStyle =
    Platform.OS === 'web'
      ? ({
          cursor: 'pointer',
          WebkitTapHighlightColor: 'transparent',
          ...(primary ? { backgroundImage: `linear-gradient(105deg, ${palette.a}, ${palette.b})` } : null),
        } as unknown as ViewStyle)
      : undefined;

  return (
    <Animated.View style={[{ transform: [{ scale }], opacity }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
        accessibilityState={typeof expanded === 'boolean' ? { expanded } : undefined}
        hitSlop={6}
        onPress={onPress}
        onPressIn={() => animateTo(MOTION.pressScale, 0.82)}
        onPressOut={() => animateTo(1, 1)}
        style={[
          styles.iconOnlyBase,
          {
            width: size,
            height: size,
            backgroundColor: primary ? palette.a : palette.surf2,
            borderColor: primary ? 'transparent' : palette.line,
          },
          webStyle,
        ]}
      >
        {icon}
      </Pressable>
    </Animated.View>
  );
}
