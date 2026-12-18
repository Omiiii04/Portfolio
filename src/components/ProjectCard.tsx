import React, { useMemo, useState } from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import type { ProjectItem } from '../data/portfolio';
import { RADII, SPACE, type Palette } from '../theme/tokens';
import { FluidButton } from './FluidButton';
import { ExternalIcon, ProjectBlueprint } from './Icons';

interface ProjectCardProps {
  project: ProjectItem;
  palette: Palette;
  reducedMotion: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
  activeSkill: string | null;
  onInspect: (project: ProjectItem) => void;
  onHoverTopology: (topology: ProjectItem['topology'] | null) => void;
  onToggleSkill: (skill: string) => void;
  fullSpan?: boolean;
  narrow?: boolean;
}

export function ProjectCard({
  project,
  palette,
  reducedMotion,
  isHighlighted,
  isDimmed,
  activeSkill,
  onInspect,
  onHoverTopology,
  onToggleSkill,
  narrow = false,
}: ProjectCardProps) {
  const [hovered, setHovered] = useState(false);

  const canHover = useMemo(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(hover: hover)').matches;
  }, []);

  const radius = project.featured ? RADII.featured : RADII.card;
  const webSurfaceStyle =
    Platform.OS === 'web'
      ? ({
          backdropFilter: 'blur(18px) saturate(140%)',
          transitionProperty: 'border-color, opacity, transform',
          transitionDuration: reducedMotion ? '0ms' : '180ms',
          transitionTimingFunction: 'cubic-bezier(0.23, 1, 0.32, 1)',
          transform: !reducedMotion && hovered ? 'translateY(-2px)' : 'none',
        } as unknown as ViewStyle)
      : undefined;

  const webHoverProps =
    Platform.OS === 'web' && canHover
      ? ({
          onMouseEnter: () => {
            setHovered(true);
            onHoverTopology(project.topology);
          },
          onMouseLeave: () => {
            setHovered(false);
            onHoverTopology(null);
          },
        } as any)
      : undefined;

  return (
    <View
      {...webHoverProps}
      style={[
        styles.card,
        {
          borderRadius: radius,
          padding: project.featured && !narrow ? 30 : 22,
          backgroundColor: project.featured ? palette.surf2 : palette.surf,
          borderColor: isHighlighted || hovered ? palette.a : palette.line,
          opacity: isDimmed ? 0.52 : 1,
          shadowColor: palette.shadowColor,
        },
        webSurfaceStyle,
      ]}
    >
      {!narrow ? (
        <View style={styles.artWrap} pointerEvents="none">
          <ProjectBlueprint
            projectId={project.id}
            accentA={palette.a}
            accentB={palette.b}
            accentC={palette.c}
          />
        </View>
      ) : null}

      <View style={styles.topRow}>
        <Text style={[styles.kind, { color: palette.a }]}>{project.kind}</Text>
        <FluidButton
          compact
          variant="secondary"
          label="Inspect pipeline"
          palette={palette}
          reducedMotion={reducedMotion}
          onPress={() => onInspect(project)}
        />
      </View>

      <Text
        style={[
          styles.title,
          {
            color: palette.ink,
            fontSize: project.featured && !narrow ? 28 : 21,
            lineHeight: project.featured && !narrow ? 33 : 26,
            letterSpacing: project.featured && !narrow ? -0.8 : -0.45,
          },
        ]}
      >
        {project.title}
      </Text>

      <Text
        style={[
          styles.desc,
          {
            color: project.featured ? palette.ink : palette.mut,
            fontSize: project.featured ? 16 : 15,
            lineHeight: project.featured ? 25 : 24,
          },
        ]}
      >
        {project.shortDesc}
      </Text>

      {project.extraDesc ? (
        <Text style={[styles.desc, { color: palette.mut, fontSize: 15, lineHeight: 24 }]}>
          {project.extraDesc}
        </Text>
      ) : null}

      <View style={styles.tagsWrap}>
        {project.tags.map((tag) => {
          const selected = activeSkill?.toLowerCase() === tag.toLowerCase();
          return (
            <Pressable
              key={tag}
              accessibilityRole="button"
              accessibilityLabel={`Filter by ${tag}`}
              accessibilityState={{ selected }}
              onPress={() => onToggleSkill(tag)}
              style={[
                styles.tag,
                {
                  backgroundColor: selected ? palette.a : palette.surfSolid,
                  borderColor: selected ? palette.a : palette.line,
                },
              ]}
            >
              <Text
                style={[
                  styles.tagText,
                  { color: selected ? palette.onAccent : palette.mut },
                ]}
              >
                {tag}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.footer}>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={`Open ${project.title} on GitHub`}
          onPress={() => Linking.openURL(project.repo)}
          style={[styles.repoLink, { borderColor: palette.line }]}
        >
          <Text style={[styles.repoText, { color: palette.a }]} numberOfLines={1}>
            {project.repoLabel}
          </Text>
          <ExternalIcon size={14} color={palette.a} strokeWidth={2} />
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    gap: SPACE.md,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.25,
    shadowRadius: 36,
    elevation: 6,
    minWidth: 0,
  },
  artWrap: {
    position: 'absolute',
    right: 16,
    top: 48,
    opacity: 0.65,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: SPACE.md,
    zIndex: 1,
  },
  kind: {
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.1,
  },
  title: {
    fontWeight: '700',
    maxWidth: 520,
    zIndex: 1,
  },
  desc: {
    maxWidth: 620,
    zIndex: 1,
  },
  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: SPACE.xs,
    zIndex: 1,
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
  footer: {
    paddingTop: SPACE.xs,
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 1,
  },
  repoLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    borderWidth: 1,
    maxWidth: '100%',
  },
  repoText: {
    fontSize: 13,
    fontWeight: '600',
    flexShrink: 1,
  },
});
