import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { AssistantSheet } from './src/components/AssistantSheet';
import { FluidButton, FluidIconButton } from './src/components/FluidButton';
import {
  ChatIcon,
  CheckIcon,
  CloseIcon,
  CopyIcon,
  CrossFadeIcon,
  ExternalIcon,
  MenuIcon,
  MoonIcon,
  PulseIcon,
  SparkleIcon,
  SunIcon,
} from './src/components/Icons';
import { PipelineXRaySheet } from './src/components/PipelineXRaySheet';
import { ProjectCard } from './src/components/ProjectCard';
import { SceneCanvas } from './src/components/SceneCanvas';
import {
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EXPERIENCE,
  PROFILE,
  PROJECT_LIST,
  PROJECTS,
  SKILL_GROUPS,
  TOPOLOGIES,
  TOPOLOGY_LABELS,
  type AssistantAction,
  type ProjectItem,
  type TopologyId,
} from './src/data/portfolio';
import { useReducedMotion } from './src/hooks/useReducedMotion';
import { MOTION, PALETTES, RADII, SPACE, type ThemeMode } from './src/theme/tokens';

type SectionKey = 'projects' | 'about' | 'experience' | 'skills' | 'contact';

function PortfolioShell() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();

  const isNarrow = width < 640;
  const isTablet = width < 920;

  const [theme, setTheme] = useState<ThemeMode>('dark');
  const palette = PALETTES[theme];

  const [scrollTopology, setScrollTopology] = useState<TopologyId>('manifold');
  const [manualTopology, setManualTopology] = useState<TopologyId | null>(null);
  const [hoverTopology, setHoverTopology] = useState<TopologyId | null>(null);
  const [warp, setWarp] = useState(false);
  const [shattered, setShattered] = useState(false);
  const [pulseSeq, setPulseSeq] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [inspectProject, setInspectProject] = useState<ProjectItem | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const sectionOffsets = useRef<Record<SectionKey, number>>({
    projects: 620,
    about: 1500,
    experience: 2050,
    skills: 2550,
    contact: 3150,
  });

  // Staggered Hero entrance (100ms apart, opacity + 12px translateY over 300ms easeOut)
  const heroStagger = useRef([
    new Animated.Value(reducedMotion ? 1 : 0),
    new Animated.Value(reducedMotion ? 1 : 0),
    new Animated.Value(reducedMotion ? 1 : 0),
    new Animated.Value(reducedMotion ? 1 : 0),
  ]).current;

  useEffect(() => {
    if (reducedMotion) {
      heroStagger.forEach((v) => v.setValue(1));
      return;
    }
    Animated.stagger(
      MOTION.staggerMs,
      heroStagger.map((v) =>
        Animated.timing(v, {
          toValue: 1,
          duration: MOTION.enterMs,
          easing: MOTION.easeOut,
          useNativeDriver: false,
        })
      )
    ).start();
  }, [heroStagger, reducedMotion]);

  // Web font + viewport-fit=cover setup
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const viewport = document.querySelector('meta[name="viewport"]');
    if (viewport && !viewport.getAttribute('content')?.includes('viewport-fit=cover')) {
      viewport.setAttribute('content', `${viewport.getAttribute('content')}, viewport-fit=cover`);
    }
    if (!document.getElementById('om-fonts')) {
      const link = document.createElement('link');
      link.id = 'om-fonts';
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Figtree:wght@400;500;600;700&display=swap';
      document.head.appendChild(link);
    }
    document.title = 'Om Ravindra Apar — AI Systems & ML Engineer';
  }, []);

  // Theme switch transition suppression on Web (prevents color smearing)
  const handleToggleTheme = useCallback(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const blocker = document.createElement('style');
      blocker.textContent = '*, *::before, *::after { transition: none !important; }';
      document.head.appendChild(blocker);
      setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => blocker.remove());
      });
      return;
    }
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const triggerPulse = useCallback(() => {
    setPulseSeq((n) => n + 1);
  }, []);

  const activeTopology: TopologyId = hoverTopology ?? manualTopology ?? scrollTopology;

  const jumpToSection = useCallback(
    (key: SectionKey) => {
      setMobileMenuOpen(false);
      const targetY = Math.max(0, (sectionOffsets.current[key] ?? 0) - 82);
      scrollRef.current?.scrollTo({ y: targetY, animated: !reducedMotion });
    },
    [reducedMotion]
  );

  const handleScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    const maxScroll = Math.max(contentSize.height - layoutMeasurement.height, 1);
    const frac = Math.min(Math.max(contentOffset.y / maxScroll, 0), 1);
    setScrollProgress(frac);

    const y = contentOffset.y + 180;
    const offs = sectionOffsets.current;
    if (y >= offs.contact) setScrollTopology('vortex');
    else if (y >= offs.skills) setScrollTopology('agents');
    else if (y >= offs.experience) setScrollTopology('helix');
    else if (y >= offs.about) setScrollTopology('osint');
    else if (y >= offs.projects) setScrollTopology('inference');
    else setScrollTopology('manifold');
  }, []);

  const handleToggleSkill = useCallback(
    (skill: string, jumpToProjects = false) => {
      setActiveSkill((prev) => (prev?.toLowerCase() === skill.toLowerCase() ? null : skill));
      triggerPulse();
      if (jumpToProjects) jumpToSection('projects');
    },
    [jumpToSection, triggerPulse]
  );

  const handleCopyEmail = useCallback(async () => {
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(PROFILE.email);
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 1800);
        return;
      } catch {}
    }
    Linking.openURL(`mailto:${PROFILE.email}`);
  }, []);

  const handleAssistantAction = useCallback(
    (act: AssistantAction) => {
      if (act.inspect) {
        setChatOpen(false);
        setInspectProject(PROJECTS[act.inspect]);
        setManualTopology(PROJECTS[act.inspect].topology);
        triggerPulse();
      }
      if (act.scene) {
        setManualTopology(act.scene);
        triggerPulse();
      }
      if (act.shatter) {
        setShattered((s) => !s);
        triggerPulse();
      }
      if (act.pulse) triggerPulse();
      if (act.jump) {
        setChatOpen(false);
        jumpToSection(act.jump);
      }
    },
    [jumpToSection, triggerPulse]
  );

  const cycleTopology = useCallback(() => {
    const cur = manualTopology ?? scrollTopology;
    const next = TOPOLOGIES[(TOPOLOGIES.indexOf(cur) + 1) % TOPOLOGIES.length];
    setManualTopology(next);
    triggerPulse();
  }, [manualTopology, scrollTopology, triggerPulse]);

  const matchingProjectCount = useMemo(() => {
    if (!activeSkill) return PROJECT_LIST.length;
    return PROJECT_LIST.filter((p) =>
      p.tags.some((t) => t.toLowerCase() === activeSkill.toLowerCase())
    ).length;
  }, [activeSkill]);

  const webGlassHeader =
    Platform.OS === 'web'
      ? ({
          position: 'sticky',
          top: 0,
          backdropFilter: 'blur(18px) saturate(150%)',
        } as unknown as ViewStyle)
      : undefined;

  const webFontDisplay =
    Platform.OS === 'web'
      ? ({ fontFamily: '"Bricolage Grotesque", system-ui, sans-serif' } as any)
      : undefined;
  const webFontBody =
    Platform.OS === 'web'
      ? ({ fontFamily: '"Figtree", system-ui, sans-serif' } as any)
      : undefined;

  const staggerStyle = (anim: Animated.Value): ViewStyle =>
    reducedMotion
      ? ({ opacity: anim } as unknown as ViewStyle)
      : ({
          opacity: anim,
          transform: [
            {
              translateY: anim.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        } as unknown as ViewStyle);

  const heroTitleSize = isNarrow ? 44 : isTablet ? 58 : 74;

  return (
    <View style={[styles.root, { backgroundColor: palette.bg }]}>
      <StatusBar
        barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
      />

      <SceneCanvas
        topology={activeTopology}
        theme={theme}
        warp={warp}
        shattered={shattered}
        pulseSeq={pulseSeq}
        scrollProgress={scrollProgress}
        reducedMotion={reducedMotion}
      />

      {/* Scroll progress hairline at very top edge */}
      <View
        pointerEvents="none"
        style={[
          styles.progressTrack,
          { top: insets.top, backgroundColor: 'transparent' },
        ]}
      >
        <View
          style={[
            styles.progressFill,
            {
              width: `${Math.round(scrollProgress * 100)}%`,
              backgroundColor: palette.a,
            },
          ]}
        />
      </View>

      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(128, insets.bottom + 112) },
        ]}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
      >
        {/* Sticky Translucent Header */}
        <View
          style={[
            styles.headerWrap,
            {
              paddingTop: insets.top,
              backgroundColor: palette.surf,
              borderBottomColor: palette.line,
            },
            webGlassHeader,
          ]}
        >
          <View style={[styles.container, styles.headerRow]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Scroll to top"
              onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: !reducedMotion })}
              style={styles.brandRow}
            >
              <View style={styles.brandDots}>
                <View style={[styles.dot, { backgroundColor: palette.a }]} />
                <View style={[styles.dot, { backgroundColor: palette.b }]} />
                <View style={[styles.dot, { backgroundColor: palette.c }]} />
              </View>
              <Text style={[styles.brandText, { color: palette.ink }, webFontDisplay]}>
                {PROFILE.handle}
              </Text>
            </Pressable>

            <View style={styles.navActions}>
              {!isTablet ? (
                <View style={styles.desktopLinks}>
                  {(['projects', 'about', 'experience', 'skills'] as SectionKey[]).map((key) => (
                    <Pressable
                      key={key}
                      accessibilityRole="link"
                      onPress={() => jumpToSection(key)}
                      hitSlop={8}
                      style={styles.navLink}
                    >
                      <Text style={[styles.navLinkText, { color: palette.mut }, webFontBody]}>
                        {key.charAt(0).toUpperCase() + key.slice(1)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              <FluidIconButton
                accessibilityLabel={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
                palette={palette}
                reducedMotion={reducedMotion}
                onPress={handleToggleTheme}
                icon={
                  <CrossFadeIcon
                    active={theme === 'light'}
                    size={18}
                    reducedMotion={reducedMotion}
                    from={<SunIcon size={18} color={palette.ink} />}
                    to={<MoonIcon size={18} color={palette.ink} />}
                  />
                }
              />

              {!isTablet ? (
                <FluidButton
                  compact
                  label="Contact"
                  palette={palette}
                  reducedMotion={reducedMotion}
                  onPress={() => jumpToSection('contact')}
                />
              ) : (
                <FluidIconButton
                  accessibilityLabel={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                  expanded={mobileMenuOpen}
                  palette={palette}
                  reducedMotion={reducedMotion}
                  onPress={() => setMobileMenuOpen((v) => !v)}
                  icon={
                    <CrossFadeIcon
                      active={mobileMenuOpen}
                      size={18}
                      reducedMotion={reducedMotion}
                      from={<MenuIcon size={18} color={palette.ink} />}
                      to={<CloseIcon size={18} color={palette.ink} />}
                    />
                  }
                />
              )}
            </View>
          </View>

          {/* Collapsible Mobile Drawer */}
          {isTablet && mobileMenuOpen ? (
            <View
              style={[
                styles.mobileDrawer,
                { backgroundColor: palette.surfSolid, borderTopColor: palette.line },
              ]}
            >
              {(['projects', 'about', 'experience', 'skills', 'contact'] as SectionKey[]).map(
                (key) => (
                  <Pressable
                    key={key}
                    accessibilityRole="link"
                    onPress={() => jumpToSection(key)}
                    style={[styles.mobileLink, { borderBottomColor: palette.line }]}
                  >
                    <Text style={[styles.mobileLinkText, { color: palette.ink }, webFontDisplay]}>
                      {key === 'contact'
                        ? 'Contact'
                        : key.charAt(0).toUpperCase() + key.slice(1)}
                    </Text>
                  </Pressable>
                )
              )}
            </View>
          ) : null}
        </View>

        {/* HERO SECTION */}
        <View style={[styles.container, styles.heroSection]}>
          <View style={[styles.heroGrid, isTablet && styles.stackCol]}>
            <View style={styles.heroLeft}>
              <Animated.View style={staggerStyle(heroStagger[0])}>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: palette.surf, borderColor: palette.line },
                  ]}
                >
                  <View style={[styles.statusDot, { backgroundColor: palette.c }]} />
                  <Text style={[styles.statusText, { color: palette.mut }, webFontBody]}>
                    {PROFILE.status}
                  </Text>
                </View>
              </Animated.View>

              <Animated.View style={staggerStyle(heroStagger[1])}>
                <Text
                  style={[
                    styles.heroTitle,
                    {
                      color: palette.ink,
                      fontSize: heroTitleSize,
                      lineHeight: Math.round(heroTitleSize * 0.98),
                      letterSpacing: isNarrow ? -1.6 : -2.6,
                    },
                    webFontDisplay,
                  ]}
                >
                  {PROFILE.name}
                </Text>
              </Animated.View>

              <Animated.View style={staggerStyle(heroStagger[2])}>
                <Text
                  style={[
                    styles.heroLede,
                    { color: palette.ink, fontSize: isNarrow ? 18 : 22, lineHeight: isNarrow ? 27 : 32 },
                    webFontBody,
                  ]}
                >
                  {PROFILE.lede}
                </Text>
                <Text style={[styles.heroSub, { color: palette.mut }, webFontBody]}>
                  {PROFILE.sub}
                </Text>
              </Animated.View>

              <Animated.View style={[styles.ctaRow, staggerStyle(heroStagger[3])]}>
                <FluidButton
                  label="Explore systems"
                  palette={palette}
                  reducedMotion={reducedMotion}
                  onPress={() => jumpToSection('projects')}
                />
                <FluidButton
                  variant="secondary"
                  label="Ask my AI"
                  palette={palette}
                  reducedMotion={reducedMotion}
                  leadingIcon={<ChatIcon size={16} color={palette.ink} strokeWidth={1.9} />}
                  onPress={() => setChatOpen(true)}
                />
                <FluidButton
                  variant="secondary"
                  label={shattered ? 'Assemble core' : 'Shatter core'}
                  palette={palette}
                  reducedMotion={reducedMotion}
                  leadingIcon={<SparkleIcon size={16} color={palette.b} strokeWidth={1.9} />}
                  onPress={() => {
                    setShattered((s) => !s);
                    triggerPulse();
                  }}
                />
              </Animated.View>
            </View>

            <Animated.View
              style={[
                styles.heroStageCard,
                {
                  backgroundColor: palette.surf,
                  borderColor: palette.lineStrong,
                  shadowColor: palette.shadowColor,
                },
                staggerStyle(heroStagger[3]),
              ]}
            >
              <View style={styles.stageHeader}>
                <Text style={[styles.stageTitle, { color: palette.ink }, webFontDisplay]}>
                  Live 3D manifold
                </Text>
                <View
                  style={[
                    styles.stageBadge,
                    { backgroundColor: palette.surf2, borderColor: palette.line },
                  ]}
                >
                  <Text style={[styles.stageBadgeText, { color: palette.c }]}>
                    {TOPOLOGY_LABELS[activeTopology]}
                    {manualTopology ? ' · locked' : ' · auto'}
                  </Text>
                </View>
              </View>

              <Text style={[styles.stageDesc, { color: palette.mut }, webFontBody]}>
                Drag open space to orbit the lit 3D core, tap anywhere for a shockwave, or switch
                architectures below.
              </Text>

              <View style={styles.presetGrid}>
                {TOPOLOGIES.map((t) => (
                  <FluidButton
                    key={t}
                    compact
                    variant="chip"
                    active={activeTopology === t}
                    label={TOPOLOGY_LABELS[t]}
                    palette={palette}
                    reducedMotion={reducedMotion}
                    onPress={() => {
                      setManualTopology((prev) => (prev === t ? null : t));
                      triggerPulse();
                    }}
                  />
                ))}
              </View>
            </Animated.View>
          </View>
        </View>

        {/* FEATURED SYSTEMS */}
        <View
          onLayout={(e) => {
            sectionOffsets.current.projects = e.nativeEvent.layout.y;
          }}
          style={[styles.container, styles.section]}
        >
          <Text
            style={[
              styles.sectionHeading,
              { color: palette.ink, fontSize: isNarrow ? 30 : 42, letterSpacing: -1.2 },
              webFontDisplay,
            ]}
          >
            Featured systems
          </Text>
          <Text style={[styles.sectionLead, { color: palette.mut }, webFontBody]}>
            Four architectures I designed and built, from real-time claim verification to
            distributed inference. Hover or inspect any pipeline step by step.
          </Text>

          {activeSkill ? (
            <View
              style={[
                styles.filterBanner,
                { backgroundColor: palette.surf2, borderColor: palette.a },
              ]}
            >
              <Text style={[styles.filterText, { color: palette.ink }]}>
                Highlighting {matchingProjectCount} system{matchingProjectCount === 1 ? '' : 's'}{' '}
                using {activeSkill}
              </Text>
              <FluidButton
                compact
                variant="secondary"
                label="Clear filter"
                palette={palette}
                reducedMotion={reducedMotion}
                onPress={() => setActiveSkill(null)}
              />
            </View>
          ) : null}

          <View style={styles.bentoGrid}>
            <View style={[styles.bentoRow, isTablet && styles.stackCol]}>
              <View style={isTablet ? styles.fullCol : styles.colLarge}>
                <ProjectCard
                  project={PROJECTS.osint}
                  palette={palette}
                  reducedMotion={reducedMotion}
                  narrow={isNarrow}
                  activeSkill={activeSkill}
                  isHighlighted={
                    Boolean(activeSkill) &&
                    PROJECTS.osint.tags.some((t) => t.toLowerCase() === activeSkill?.toLowerCase())
                  }
                  isDimmed={
                    Boolean(activeSkill) &&
                    !PROJECTS.osint.tags.some((t) => t.toLowerCase() === activeSkill?.toLowerCase())
                  }
                  onInspect={(p) => {
                    setInspectProject(p);
                    setManualTopology(p.topology);
                    triggerPulse();
                  }}
                  onHoverTopology={setHoverTopology}
                  onToggleSkill={(tag) => handleToggleSkill(tag)}
                />
              </View>

              <View style={[isTablet ? styles.fullCol : styles.colSide, styles.sideStack]}>
                {[PROJECTS.inference, PROJECTS.agents].map((proj) => {
                  const match =
                    Boolean(activeSkill) &&
                    proj.tags.some((t) => t.toLowerCase() === activeSkill?.toLowerCase());
                  return (
                    <ProjectCard
                      key={proj.id}
                      project={proj}
                      palette={palette}
                      reducedMotion={reducedMotion}
                      narrow={isNarrow}
                      activeSkill={activeSkill}
                      isHighlighted={match}
                      isDimmed={Boolean(activeSkill) && !match}
                      onInspect={(p) => {
                        setInspectProject(p);
                        setManualTopology(p.topology);
                        triggerPulse();
                      }}
                      onHoverTopology={setHoverTopology}
                      onToggleSkill={(tag) => handleToggleSkill(tag)}
                    />
                  );
                })}
              </View>
            </View>

            <ProjectCard
              project={PROJECTS.photo}
              palette={palette}
              reducedMotion={reducedMotion}
              narrow={isNarrow}
              activeSkill={activeSkill}
              isHighlighted={
                Boolean(activeSkill) &&
                PROJECTS.photo.tags.some((t) => t.toLowerCase() === activeSkill?.toLowerCase())
              }
              isDimmed={
                Boolean(activeSkill) &&
                !PROJECTS.photo.tags.some((t) => t.toLowerCase() === activeSkill?.toLowerCase())
              }
              onInspect={(p) => {
                setInspectProject(p);
                setManualTopology(p.topology);
                triggerPulse();
              }}
              onHoverTopology={setHoverTopology}
              onToggleSkill={(tag) => handleToggleSkill(tag)}
            />
          </View>
        </View>

        {/* ABOUT & RECOGNITION */}
        <View
          onLayout={(e) => {
            sectionOffsets.current.about = e.nativeEvent.layout.y;
          }}
          style={[styles.container, styles.section]}
        >
          <View style={[styles.twoCol, isTablet && styles.stackCol]}>
            <View style={styles.flexCopy}>
              <Text
                style={[
                  styles.sectionHeading,
                  { color: palette.ink, fontSize: isNarrow ? 30 : 42, letterSpacing: -1.2 },
                  webFontDisplay,
                ]}
              >
                About
              </Text>
              {PROFILE.aboutParagraphs.map((para) => (
                <Text key={para} style={[styles.bodyPara, { color: palette.ink }, webFontBody]}>
                  {para}
                </Text>
              ))}
            </View>

            <View style={styles.achievementList}>
              {ACHIEVEMENTS.map((item, idx) => (
                <View
                  key={item.title}
                  style={[
                    styles.achievementCard,
                    { backgroundColor: palette.surf, borderColor: palette.line },
                  ]}
                >
                  <View style={styles.flexCopy}>
                    <Text style={[styles.achTitle, { color: palette.ink }, webFontDisplay]}>
                      {item.title}
                    </Text>
                    <Text style={[styles.achDetail, { color: palette.mut }, webFontBody]}>
                      {item.detail}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.achMetric,
                      {
                        color: idx === 0 ? palette.a : idx === 1 ? palette.b : palette.c,
                      },
                      webFontDisplay,
                    ]}
                  >
                    {item.metric}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* EXPERIENCE & EDUCATION */}
        <View
          onLayout={(e) => {
            sectionOffsets.current.experience = e.nativeEvent.layout.y;
          }}
          style={[styles.container, styles.section]}
        >
          <View style={[styles.twoCol, isTablet && styles.stackCol]}>
            <View style={!isTablet ? styles.stickyCol : styles.flexCopy}>
              <Text
                style={[
                  styles.sectionHeading,
                  { color: palette.ink, fontSize: isNarrow ? 30 : 42, letterSpacing: -1.2 },
                  webFontDisplay,
                ]}
              >
                Experience and education
              </Text>
              <Text style={[styles.sectionLead, { color: palette.mut }, webFontBody]}>
                Hands-on work across Docker deployment pipelines, ML preprocessing, and computer
                science fundamentals.
              </Text>
            </View>

            <View style={[styles.timeline, { borderLeftColor: palette.lineStrong }]}>
              {EXPERIENCE.map((exp) => (
                <View key={exp.role} style={styles.timelineItem}>
                  <View
                    style={[
                      styles.timelineDot,
                      { backgroundColor: palette.a, borderColor: palette.bg },
                    ]}
                  />
                  <Text style={[styles.timelineDate, { color: palette.a }]}>{exp.period}</Text>
                  <Text style={[styles.timelineRole, { color: palette.ink }, webFontDisplay]}>
                    {exp.role}
                  </Text>
                  <Text style={[styles.timelineDesc, { color: palette.mut }, webFontBody]}>
                    {exp.detail}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* SKILLS & CERTIFICATIONS */}
        <View
          onLayout={(e) => {
            sectionOffsets.current.skills = e.nativeEvent.layout.y;
          }}
          style={[styles.container, styles.section]}
        >
          <Text
            style={[
              styles.sectionHeading,
              { color: palette.ink, fontSize: isNarrow ? 30 : 42, letterSpacing: -1.2 },
              webFontDisplay,
            ]}
          >
            Skills
          </Text>
          <Text style={[styles.sectionLead, { color: palette.mut }, webFontBody]}>
            Tap any technology used in my projects to highlight matching systems above.
          </Text>

          <View style={styles.skillsGrid}>
            {SKILL_GROUPS.map((group) => (
              <View
                key={group.title}
                style={[
                  styles.skillCard,
                  { backgroundColor: palette.surf, borderColor: palette.line },
                ]}
              >
                <Text style={[styles.skillGroupTitle, { color: palette.ink }, webFontDisplay]}>
                  {group.title}
                </Text>
                <View style={styles.skillTags}>
                  {group.items.map((skill) => {
                    const selected = activeSkill?.toLowerCase() === skill.toLowerCase();
                    const hasProjectMatch = PROJECT_LIST.some((p) =>
                      p.tags.some((t) => t.toLowerCase() === skill.toLowerCase())
                    );
                    return (
                      <Pressable
                        key={skill}
                        accessibilityRole="button"
                        disabled={!hasProjectMatch}
                        accessibilityState={{ selected, disabled: !hasProjectMatch }}
                        onPress={() => handleToggleSkill(skill, true)}
                        style={[
                          styles.skillPill,
                          {
                            backgroundColor: selected ? palette.a : palette.surf2,
                            borderColor: selected ? palette.a : palette.line,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.skillPillText,
                            { color: selected ? palette.onAccent : palette.mut },
                          ]}
                        >
                          {skill}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            ))}
          </View>

          <View style={[styles.certGrid, isTablet && styles.stackCol]}>
            {CERTIFICATIONS.map((cert) => (
              <View
                key={cert.title}
                style={[
                  styles.certCard,
                  { backgroundColor: palette.surf, borderColor: palette.line },
                ]}
              >
                <Text style={[styles.certTitle, { color: palette.ink }, webFontDisplay]}>
                  {cert.title}
                </Text>
                <Text style={[styles.certIssuer, { color: palette.mut }, webFontBody]}>
                  {cert.issuer}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* CONTACT SECTION */}
        <View
          onLayout={(e) => {
            sectionOffsets.current.contact = e.nativeEvent.layout.y;
          }}
          style={[styles.container, styles.section]}
        >
          <View
            style={[
              styles.contactCard,
              { backgroundColor: palette.surf2, borderColor: palette.lineStrong },
            ]}
          >
            <Text
              style={[
                styles.contactHeading,
                { color: palette.ink, fontSize: isNarrow ? 34 : 54, letterSpacing: -1.6 },
                webFontDisplay,
              ]}
            >
              Let’s talk.
            </Text>
            <Text style={[styles.contactBody, { color: palette.mut }, webFontBody]}>
              I’m looking for machine learning and AI engineering internships and roles. Email is
              the fastest way to reach me.
            </Text>

            <Pressable
              accessibilityRole="link"
              onPress={() => Linking.openURL(`mailto:${PROFILE.email}`)}
            >
              <Text
                style={[
                  styles.contactEmail,
                  { color: palette.ink, fontSize: isNarrow ? 20 : 28 },
                  webFontDisplay,
                ]}
              >
                {PROFILE.email}
              </Text>
            </Pressable>

            <View style={styles.ctaRow}>
              <FluidButton
                label={copiedEmail ? 'Copied email' : 'Copy email'}
                palette={palette}
                reducedMotion={reducedMotion}
                trailingIcon={
                  <CrossFadeIcon
                    active={copiedEmail}
                    size={16}
                    reducedMotion={reducedMotion}
                    from={<CopyIcon size={16} color={palette.onAccent} />}
                    to={<CheckIcon size={16} color={palette.onAccent} />}
                  />
                }
                onPress={handleCopyEmail}
              />
              <FluidButton
                variant="secondary"
                label="LinkedIn"
                palette={palette}
                reducedMotion={reducedMotion}
                trailingIcon={<ExternalIcon size={15} color={palette.ink} />}
                onPress={() => Linking.openURL(PROFILE.linkedin)}
              />
              <FluidButton
                variant="secondary"
                label="GitHub"
                palette={palette}
                reducedMotion={reducedMotion}
                trailingIcon={<ExternalIcon size={15} color={palette.ink} />}
                onPress={() => Linking.openURL(PROFILE.github)}
              />
            </View>
          </View>
        </View>

        <View style={[styles.container, styles.footer]}>
          <Text style={[styles.footerText, { color: palette.mut }]}>
            {PROFILE.name} — Pune, India
          </Text>
          <Text style={[styles.footerText, { color: palette.mut }]}>
            React Native · Responsive WebGL2 + Native 3D
          </Text>
        </View>
      </ScrollView>

      {/* FLOATING BOTTOM 3D HUD */}
      <View
        style={[
          styles.hud,
          {
            bottom: Math.max(14, insets.bottom + 10),
            left: Math.max(12, insets.left + 12),
            backgroundColor: palette.surf,
            borderColor: palette.lineStrong,
            shadowColor: palette.shadowColor,
          },
        ]}
      >
        {!isNarrow ? (
          <Text style={[styles.hudLabel, { color: palette.c }]}>
            {TOPOLOGY_LABELS[activeTopology]}
          </Text>
        ) : null}

        <FluidButton
          compact
          variant="chip"
          label="Morph"
          palette={palette}
          reducedMotion={reducedMotion}
          onPress={cycleTopology}
        />
        <FluidButton
          compact
          variant="chip"
          label="Pulse"
          palette={palette}
          reducedMotion={reducedMotion}
          onPress={triggerPulse}
        />
        <FluidButton
          compact
          variant="chip"
          active={warp}
          label="Warp"
          palette={palette}
          reducedMotion={reducedMotion}
          onPress={() => {
            setWarp((w) => !w);
            triggerPulse();
          }}
        />
      </View>

      {/* FLOATING AI ASSISTANT LAUNCHER */}
      <View
        style={[
          styles.fabWrap,
          {
            bottom: Math.max(14, insets.bottom + 10),
            right: Math.max(14, insets.right + 14),
          },
        ]}
      >
        {isNarrow ? (
          <FluidIconButton
            primary
            size={50}
            accessibilityLabel="Ask my AI"
            palette={palette}
            reducedMotion={reducedMotion}
            onPress={() => setChatOpen(true)}
            icon={<ChatIcon size={21} color={palette.onAccent} strokeWidth={2.2} />}
          />
        ) : (
          <FluidButton
            label="Ask my AI"
            palette={palette}
            reducedMotion={reducedMotion}
            leadingIcon={<ChatIcon size={18} color={palette.onAccent} strokeWidth={2.2} />}
            onPress={() => setChatOpen(true)}
          />
        )}
      </View>

      <PipelineXRaySheet
        project={inspectProject}
        onClose={() => {
          setInspectProject(null);
          setManualTopology(null);
        }}
        onPulse={triggerPulse}
        palette={palette}
        reducedMotion={reducedMotion}
      />

      <AssistantSheet
        visible={chatOpen}
        onClose={() => setChatOpen(false)}
        onAction={handleAssistantAction}
        palette={palette}
        reducedMotion={reducedMotion}
      />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <PortfolioShell />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  progressTrack: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    zIndex: 60,
  },
  progressFill: {
    height: 2,
  },
  scroll: {
    flex: 1,
    zIndex: 2,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    width: '100%',
    maxWidth: 1140,
    alignSelf: 'center',
    paddingHorizontal: 20,
  },
  headerWrap: {
    borderBottomWidth: 1,
    zIndex: 40,
  },
  headerRow: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  brandDots: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  brandText: {
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  navActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  desktopLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginRight: 6,
  },
  navLink: {
    paddingVertical: 6,
  },
  navLinkText: {
    fontSize: 15,
    fontWeight: '500',
  },
  mobileDrawer: {
    borderTopWidth: 1,
    paddingHorizontal: 20,
    paddingBottom: 14,
  },
  mobileLink: {
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  mobileLinkText: {
    fontSize: 17,
    fontWeight: '600',
  },
  heroSection: {
    paddingTop: 54,
    paddingBottom: 24,
  },
  heroGrid: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 32,
  },
  stackCol: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  heroLeft: {
    flex: 1.35,
    minWidth: 0,
  },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
    marginBottom: 20,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
  },
  heroTitle: {
    fontWeight: '800',
    marginBottom: 20,
    maxWidth: 640,
  },
  heroLede: {
    fontWeight: '500',
    maxWidth: 540,
    marginBottom: 10,
  },
  heroSub: {
    fontSize: 16,
    marginBottom: 26,
  },
  ctaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  heroStageCard: {
    flex: 0.9,
    minWidth: 0,
    padding: 22,
    borderRadius: RADII.card,
    borderWidth: 1,
    gap: 14,
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.3,
    shadowRadius: 36,
    elevation: 6,
  },
  stageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  stageTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  stageBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  stageBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  stageDesc: {
    fontSize: 14,
    lineHeight: 22,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  section: {
    paddingTop: SPACE.section,
  },
  sectionHeading: {
    fontWeight: '800',
    marginBottom: 10,
  },
  sectionLead: {
    fontSize: 16,
    lineHeight: 25,
    maxWidth: 580,
    marginBottom: 28,
  },
  filterBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: RADII.card,
    borderWidth: 1.25,
    marginBottom: 18,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    flexShrink: 1,
  },
  bentoGrid: {
    gap: 16,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'stretch',
  },
  colLarge: {
    flex: 1.3,
    minWidth: 0,
  },
  colSide: {
    flex: 1,
    minWidth: 0,
  },
  fullCol: {
    width: '100%',
    minWidth: 0,
  },
  sideStack: {
    gap: 16,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 40,
    alignItems: 'flex-start',
  },
  stickyCol: {
    flex: 0.9,
    minWidth: 0,
    ...(Platform.OS === 'web' ? ({ position: 'sticky', top: 96 } as any) : undefined),
  },
  flexCopy: {
    flex: 1,
    minWidth: 0,
  },
  bodyPara: {
    fontSize: 17,
    lineHeight: 28,
    marginBottom: 14,
    maxWidth: 580,
  },
  achievementList: {
    flex: 1,
    minWidth: 0,
    gap: 12,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
    padding: 20,
    borderRadius: RADII.card,
    borderWidth: 1,
  },
  achTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 3,
  },
  achDetail: {
    fontSize: 14,
    lineHeight: 21,
  },
  achMetric: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.8,
  },
  timeline: {
    flex: 1.3,
    minWidth: 0,
    borderLeftWidth: 2,
    paddingLeft: 24,
    gap: 28,
  },
  timelineItem: {
    position: 'relative',
    gap: 4,
  },
  timelineDot: {
    position: 'absolute',
    left: -32,
    top: 4,
    width: 14,
    height: 14,
    borderRadius: 99,
    borderWidth: 3,
  },
  timelineDate: {
    fontSize: 14,
    fontWeight: '600',
  },
  timelineRole: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
  },
  timelineDesc: {
    fontSize: 15,
    lineHeight: 24,
    maxWidth: 580,
  },
  skillsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  skillCard: {
    flexGrow: 1,
    flexBasis: 270,
    minWidth: 0,
    padding: 20,
    borderRadius: RADII.card,
    borderWidth: 1,
    gap: 12,
  },
  skillGroupTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  skillTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  skillPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  skillPillText: {
    fontSize: 13,
    fontWeight: '500',
  },
  certGrid: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 18,
  },
  certCard: {
    flex: 1,
    minWidth: 0,
    padding: 20,
    borderRadius: RADII.card,
    borderWidth: 1,
    gap: 4,
  },
  certTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  certIssuer: {
    fontSize: 14,
  },
  contactCard: {
    padding: 34,
    borderRadius: RADII.featured,
    borderWidth: 1,
    gap: 14,
  },
  contactHeading: {
    fontWeight: '800',
  },
  contactBody: {
    fontSize: 16,
    lineHeight: 25,
    maxWidth: 520,
  },
  contactEmail: {
    fontWeight: '700',
    textDecorationLine: 'underline',
    marginVertical: 6,
  },
  footer: {
    paddingTop: 48,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  footerText: {
    fontSize: 13,
  },
  hud: {
    position: 'absolute',
    zIndex: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADII.pill,
    borderWidth: 1,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.35,
    shadowRadius: 24,
    elevation: 10,
  },
  hudLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginHorizontal: 6,
  },
  fabWrap: {
    position: 'absolute',
    zIndex: 50,
  },
});
