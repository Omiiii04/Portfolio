import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ProjectItem } from '../data/portfolio';
import { RADII, SPACE, type Palette } from '../theme/tokens';
import { FluidButton } from './FluidButton';
import { ExternalIcon, PulseIcon } from './Icons';
import { MotionSheet } from './MotionSheet';

interface PipelineXRaySheetProps {
  project: ProjectItem | null;
  onClose: () => void;
  onPulse: () => void;
  palette: Palette;
  reducedMotion: boolean;
}

export function PipelineXRaySheet({
  project,
  onClose,
  onPulse,
  palette,
  reducedMotion,
}: PipelineXRaySheetProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [tracing, setTracing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopTrace = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setTracing(false);
  };

  useEffect(() => {
    setActiveIndex(0);
    stopTrace();
    return () => stopTrace();
  }, [project?.id]);

  if (!project) return null;

  const activeStage = project.stages[activeIndex] ?? project.stages[0];

  const handleToggleTrace = () => {
    if (tracing) {
      stopTrace();
      return;
    }
    setActiveIndex(0);
    onPulse();

    if (reducedMotion) return;

    setTracing(true);
    let step = 0;
    timerRef.current = setInterval(() => {
      step += 1;
      if (step >= project.stages.length) {
        stopTrace();
        return;
      }
      setActiveIndex(step);
      onPulse();
      if (step === project.stages.length - 1) {
        stopTrace();
      }
    }, 850);
  };

  return (
    <MotionSheet
      visible={Boolean(project)}
      onClose={() => {
        stopTrace();
        onClose();
      }}
      title={project.title}
      subtitle={project.kind}
      palette={palette}
      reducedMotion={reducedMotion}
    >
      <Text style={[styles.summary, { color: palette.mut }]}>{project.shortDesc}</Text>

      <View style={styles.actionsRow}>
        <FluidButton
          label={tracing ? 'Stop trace' : 'Trace live request'}
          palette={palette}
          reducedMotion={reducedMotion}
          leadingIcon={<PulseIcon size={16} color={palette.onAccent} strokeWidth={2.2} />}
          onPress={handleToggleTrace}
        />
        <FluidButton
          variant="secondary"
          label="Open GitHub repo"
          palette={palette}
          reducedMotion={reducedMotion}
          trailingIcon={<ExternalIcon size={15} color={palette.ink} strokeWidth={2} />}
          onPress={() => Linking.openURL(project.repo)}
        />
      </View>

      <View style={styles.stageGrid}>
        {project.stages.map((stage, idx) => {
          const selected = idx === activeIndex;
          return (
            <Pressable
              key={stage.name}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => {
                stopTrace();
                setActiveIndex(idx);
                onPulse();
              }}
              style={[
                styles.stageCard,
                {
                  backgroundColor: selected ? palette.surf2 : palette.bg,
                  borderColor: selected ? palette.c : palette.line,
                },
              ]}
            >
              <Text style={[styles.stageStep, { color: selected ? palette.c : palette.a }]}>
                Stage 0{idx + 1}
              </Text>
              <Text style={[styles.stageName, { color: palette.ink }]}>{stage.name}</Text>
            </Pressable>
          );
        })}
      </View>

      <View
        style={[
          styles.detailBox,
          { backgroundColor: palette.bg, borderColor: palette.lineStrong },
        ]}
      >
        <Text style={[styles.detailTitle, { color: palette.ink }]}>
          Stage {activeIndex + 1}: {activeStage.name}
        </Text>
        <Text style={[styles.detailBody, { color: palette.mut }]}>{activeStage.detail}</Text>
      </View>

      <View style={styles.tagsRow}>
        {project.tags.map((tag) => (
          <View
            key={tag}
            style={[styles.tag, { backgroundColor: palette.surf2, borderColor: palette.line }]}
          >
            <Text style={[styles.tagText, { color: palette.mut }]}>{tag}</Text>
          </View>
        ))}
      </View>
    </MotionSheet>
  );
}

const styles = StyleSheet.create({
  summary: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: SPACE.lg,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE.md,
    marginBottom: SPACE.lg,
  },
  stageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE.md,
    marginBottom: SPACE.lg,
  },
  stageCard: {
    flexGrow: 1,
    flexBasis: 140,
    minWidth: 0,
    padding: 14,
    borderRadius: RADII.inner,
    borderWidth: 1.25,
    gap: 4,
  },
  stageStep: {
    fontSize: 12,
    fontWeight: '700',
  },
  stageName: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  detailBox: {
    padding: SPACE.lg,
    borderRadius: RADII.inner,
    borderWidth: 1,
    gap: 6,
    marginBottom: SPACE.lg,
  },
  detailTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  detailBody: {
    fontSize: 15,
    lineHeight: 23,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE.sm,
    paddingBottom: SPACE.sm,
  },
  tag: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
