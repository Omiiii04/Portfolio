import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MOTION, projectMomentum, RADII, rubberband, type Palette } from '../theme/tokens';
import { FluidIconButton } from './FluidButton';
import { CloseIcon } from './Icons';

interface MotionSheetProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  palette: Palette;
  reducedMotion: boolean;
  children: React.ReactNode;
}

// Apple-style interruptible gesture sheet:
// 1:1 pointer tracking, rubber-band resistance upward, velocity handoff on release
export function MotionSheet({
  visible,
  onClose,
  title,
  subtitle,
  palette,
  reducedMotion,
  children,
}: MotionSheetProps) {
  const { height: winHeight, width: winWidth } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const isCompact = winWidth < 680;
  const maxSheetHeight = Math.min(winHeight - insets.top - 48, 680);

  const translateY = useRef(new Animated.Value(60)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const liveOffset = useRef(0);

  useEffect(() => {
    const id = translateY.addListener(({ value }) => {
      liveOffset.current = value;
    });
    return () => translateY.removeListener(id);
  }, [translateY]);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      translateY.setValue(0);
      backdropOpacity.setValue(1);
      return;
    }
    translateY.setValue(isCompact ? 96 : 24);
    backdropOpacity.setValue(0);
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 1,
        duration: MOTION.enterMs,
        easing: MOTION.easeOut,
        useNativeDriver: false,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        ...MOTION.springCalm,
        useNativeDriver: false,
      }),
    ]).start();
  }, [visible, reducedMotion, isCompact, translateY, backdropOpacity]);

  const dismissWithVelocity = (releaseVelocity = 0) => {
    if (reducedMotion) {
      onClose();
      return;
    }
    Animated.parallel([
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: MOTION.exitMs,
        easing: MOTION.easeOut,
        useNativeDriver: false,
      }),
      Animated.timing(translateY, {
        toValue: Math.max(220, maxSheetHeight * 0.65),
        duration: Math.max(120, Math.min(240, 220 - Math.abs(releaseVelocity) * 20)),
        easing: MOTION.easeOut,
        useNativeDriver: false,
      }),
    ]).start(() => onClose());
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dy) > 4,
        onPanResponderGrant: () => {
          translateY.stopAnimation();
        },
        onPanResponderMove: (_, gesture) => {
          if (gesture.dy < 0) {
            // Rubber-band resistance past upper resting edge
            translateY.setValue(rubberband(gesture.dy, maxSheetHeight, 0.45));
          } else {
            translateY.setValue(gesture.dy);
          }
        },
        onPanResponderRelease: (_, gesture) => {
          const velocityPxPerSec = gesture.vy * 1000;
          const projected = liveOffset.current + projectMomentum(velocityPxPerSec, 0.996);
          if (projected > 130 || gesture.vy > 0.65) {
            dismissWithVelocity(gesture.vy);
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              velocity: gesture.vy,
              ...MOTION.springGesture,
              useNativeDriver: false,
            }).start();
          }
        },
      }),
    [maxSheetHeight, translateY]
  );

  if (!visible) return null;

  const webGlass =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(22px) saturate(150%)',
          overscrollBehavior: 'contain',
        } as any)
      : undefined;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="none"
      onRequestClose={() => dismissWithVelocity(0)}
    >
      <View
        style={[
          styles.overlay,
          isCompact ? styles.overlayBottom : styles.overlayCenter,
          { paddingBottom: isCompact ? 0 : Math.max(16, insets.bottom) },
        ]}
      >
        <Animated.View style={[styles.scrim, { backgroundColor: palette.scrim, opacity: backdropOpacity }]}>
          <Pressable
            accessibilityLabel="Close dialog"
            style={StyleSheet.absoluteFill}
            onPress={() => dismissWithVelocity(0)}
          />
        </Animated.View>

        <Animated.View
          accessibilityViewIsModal
          style={[
            styles.sheet,
            isCompact ? styles.sheetBottom : styles.sheetCenter,
            {
              maxHeight: maxSheetHeight,
              backgroundColor: palette.surfSolid,
              borderColor: palette.lineStrong,
              paddingBottom: Math.max(20, insets.bottom + 12),
              transform: [{ translateY }],
              shadowColor: palette.shadowColor,
            },
            webGlass,
          ]}
        >
          <View {...panResponder.panHandlers} style={styles.grabZone}>
            <View style={[styles.grabHandle, { backgroundColor: palette.lineStrong }]} />
          </View>

          <View style={styles.header}>
            <View style={styles.headerCopy}>
              {subtitle ? (
                <Text style={[styles.subtitle, { color: palette.a }]}>{subtitle}</Text>
              ) : null}
              <Text style={[styles.title, { color: palette.ink }]}>{title}</Text>
            </View>
            <FluidIconButton
              accessibilityLabel="Close"
              palette={palette}
              reducedMotion={reducedMotion}
              size={36}
              onPress={() => dismissWithVelocity(0)}
              icon={<CloseIcon size={18} color={palette.ink} />}
            />
          </View>

          <ScrollView
            style={styles.bodyScroll}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  overlayCenter: {
    paddingHorizontal: 16,
    paddingTop: 24,
  },
  overlayBottom: {
    justifyContent: 'flex-end',
  },
  scrim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheet: {
    width: '100%',
    borderWidth: 1,
    shadowOffset: { width: 0, height: 22 },
    shadowOpacity: 0.42,
    shadowRadius: 48,
    elevation: 18,
    overflow: 'hidden',
  },
  sheetCenter: {
    maxWidth: 700,
    borderRadius: RADII.sheet,
  },
  sheetBottom: {
    borderTopLeftRadius: RADII.sheet,
    borderTopRightRadius: RADII.sheet,
    borderBottomWidth: 0,
  },
  grabZone: {
    alignItems: 'center',
    paddingTop: 10,
    paddingBottom: 6,
  },
  grabHandle: {
    width: 40,
    height: 4,
    borderRadius: 99,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 22,
    paddingBottom: 12,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  bodyScroll: {
    flexGrow: 0,
  },
  bodyContent: {
    paddingHorizontal: 22,
    paddingBottom: 8,
  },
});
