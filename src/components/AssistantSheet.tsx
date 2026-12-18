import React, { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  answerQuery,
  CHAT_SUGGESTIONS,
  type AssistantAction,
} from '../data/portfolio';
import { RADII, SPACE, type Palette } from '../theme/tokens';
import { FluidButton } from './FluidButton';
import { MotionSheet } from './MotionSheet';

interface ChatMessage {
  id: string;
  who: 'bot' | 'me';
  text: string;
  source?: string | null;
  actions?: AssistantAction[];
}

interface AssistantSheetProps {
  visible: boolean;
  onClose: () => void;
  onAction: (action: AssistantAction) => void;
  palette: Palette;
  reducedMotion: boolean;
}

export function AssistantSheet({
  visible,
  onClose,
  onAction,
  palette,
  reducedMotion,
}: AssistantSheetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      who: 'bot',
      text: 'Hi — I’m Om’s assistant. Ask about his systems, internships, stack, or hackathon results. I can also morph the 3D scene and open Pipeline X-Rays.',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);

  useEffect(() => {
    if (visible) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: !reducedMotion }), 80);
    }
  }, [messages.length, visible, reducedMotion]);

  const sendPrompt = (rawText: string) => {
    const clean = rawText.trim();
    if (!clean || busy) return;
    setBusy(true);
    setDraft('');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      who: 'me',
      text: clean,
    };
    setMessages((prev) => [...prev, userMsg]);

    const reply = answerQuery(clean);
    const delay = reducedMotion ? 0 : 220;
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          who: 'bot',
          text: reply.answer,
          source: reply.source,
          actions: reply.actions,
        },
      ]);
      setBusy(false);
    }, delay);
  };

  return (
    <MotionSheet
      visible={visible}
      onClose={onClose}
      title="Ask about Om"
      subtitle="Answers grounded in his CV and GitHub READMEs"
      palette={palette}
      reducedMotion={reducedMotion}
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          style={[styles.logBox, { borderColor: palette.line, backgroundColor: palette.bg }]}
          contentContainerStyle={styles.logContent}
          nestedScrollEnabled
        >
          {messages.map((msg) => {
            const isMe = msg.who === 'me';
            return (
              <View
                key={msg.id}
                style={[
                  styles.bubble,
                  isMe ? styles.bubbleMe : styles.bubbleBot,
                  {
                    backgroundColor: isMe ? palette.a : palette.surf2,
                    borderColor: isMe ? 'transparent' : palette.line,
                  },
                ]}
              >
                <Text style={[styles.msgText, { color: isMe ? palette.onAccent : palette.ink }]}>
                  {msg.text}
                </Text>

                {msg.actions && msg.actions.length > 0 ? (
                  <View style={styles.actionRow}>
                    {msg.actions.map((act) => (
                      <FluidButton
                        key={act.label}
                        compact
                        variant="chip"
                        label={act.label}
                        palette={palette}
                        reducedMotion={reducedMotion}
                        onPress={() => onAction(act)}
                      />
                    ))}
                  </View>
                ) : null}

                {msg.source ? (
                  <Text style={[styles.sourceText, { color: palette.mut }]}>
                    Source: {msg.source}
                  </Text>
                ) : null}
              </View>
            );
          })}
        </ScrollView>

        <View style={styles.chipsRow}>
          {CHAT_SUGGESTIONS.map((s) => (
            <FluidButton
              key={s}
              compact
              variant="secondary"
              label={s}
              palette={palette}
              reducedMotion={reducedMotion}
              onPress={() => sendPrompt(s)}
            />
          ))}
        </View>

        <View style={styles.inputRow}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={() => sendPrompt(draft)}
            returnKeyType="send"
            placeholder="Ask about projects, skills, experience"
            placeholderTextColor={palette.mut}
            accessibilityLabel="Ask a question about Om"
            maxLength={200}
            style={[
              styles.input,
              {
                backgroundColor: palette.bg,
                borderColor: palette.lineStrong,
                color: palette.ink,
              },
            ]}
          />
          <FluidButton
            label="Send"
            palette={palette}
            reducedMotion={reducedMotion}
            disabled={!draft.trim() || busy}
            onPress={() => sendPrompt(draft)}
          />
        </View>
      </KeyboardAvoidingView>
    </MotionSheet>
  );
}

const styles = StyleSheet.create({
  logBox: {
    height: 280,
    borderRadius: RADII.inner,
    borderWidth: 1,
    marginBottom: SPACE.md,
  },
  logContent: {
    padding: SPACE.md,
    gap: SPACE.md,
  },
  bubble: {
    maxWidth: '90%',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    borderWidth: 1,
  },
  bubbleBot: {
    alignSelf: 'flex-start',
    borderBottomLeftRadius: 4,
  },
  bubbleMe: {
    alignSelf: 'flex-end',
    borderBottomRightRadius: 4,
  },
  msgText: {
    fontSize: 15,
    lineHeight: 22,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE.sm,
    marginTop: SPACE.sm,
  },
  sourceText: {
    fontSize: 12,
    marginTop: 6,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACE.sm,
    marginBottom: SPACE.md,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACE.sm,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    borderRadius: RADII.pill,
    borderWidth: 1.25,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
  },
});
