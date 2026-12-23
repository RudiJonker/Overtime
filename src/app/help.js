import { Fragment, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, spacing } from '../theme';
import { Card, Label, Muted } from '../ui';
import { HELP_FAQ, HELP_SECTIONS } from '../lib/helpContent';

function Path({ steps }) {
  return (
    <View style={s.path}>
      {steps.map((step, i) => (
        <Fragment key={`${step}-${i}`}>
          {i > 0 ? <MaterialCommunityIcons name="chevron-right" size={16} color={colors.muted} /> : null}
          <View style={[s.pathStep, i === 0 && s.pathFirst]}>
            <Text style={[s.pathText, i === 0 && { color: '#fff' }]}>{step}</Text>
          </View>
        </Fragment>
      ))}
    </View>
  );
}

function Flow({ flow }) {
  return (
    <View style={s.flow}>
      <Text style={s.flowTitle}>{flow.title}</Text>
      <Path steps={flow.path} />
      <View style={{ gap: spacing.sm }}>
        {flow.steps.map((step, i) => (
          <View key={i} style={s.stepRow}>
            <View style={s.stepNum}>
              <Text style={s.stepNumText}>{i + 1}</Text>
            </View>
            <Text style={s.stepText}>{step}</Text>
          </View>
        ))}
      </View>
      {flow.tips?.map((tip, i) => (
        <View key={i} style={s.tip}>
          <MaterialCommunityIcons name="lightbulb-on-outline" size={18} color="#8A5A12" />
          <Text style={s.tipText}>{tip}</Text>
        </View>
      ))}
    </View>
  );
}

export default function Help() {
  const insets = useSafeAreaInsets();
  const scroll = useRef(null);
  const offsets = useRef({});
  const [open, setOpen] = useState(() => new Set(['daily']));

  function toggle(id) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function jump(id) {
    setOpen((prev) => new Set(prev).add(id));
    const y = offsets.current[id];
    if (y != null) scroll.current?.scrollTo({ y: Math.max(0, y - spacing.md), animated: true });
  }

  return (
    <ScrollView ref={scroll} style={{ backgroundColor: colors.background }} contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl + insets.bottom }}>
      <Stack.Screen options={{ title: 'Help & user guide' }} />

      <Card>
        <Text style={s.heading}>How to use Overtime Log</Text>
        <Muted>
          Each guide shows the taps in order, like this: <Text style={{ fontFamily: fonts.bold, color: colors.text }}>Tab › Button › Entry › Save</Text>. Tap a topic to open it.
        </Muted>
        <View style={s.quick}>
          {HELP_SECTIONS.map((sec) => (
            <Pressable key={sec.id} onPress={() => jump(sec.id)} style={({ pressed }) => [s.quickChip, pressed && { opacity: 0.7 }]}>
              <MaterialCommunityIcons name={sec.icon} size={16} color={colors.primary} />
              <Text style={s.quickText}>{sec.title}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      {HELP_SECTIONS.map((sec) => {
        const isOpen = open.has(sec.id);
        return (
          <View
            key={sec.id}
            onLayout={(e) => {
              offsets.current[sec.id] = e.nativeEvent.layout.y;
            }}
            style={s.section}
          >
            <Pressable onPress={() => toggle(sec.id)} style={({ pressed }) => [s.sectionHead, pressed && { backgroundColor: colors.surfaceMuted }]}>
              <View style={s.sectionIcon}>
                <MaterialCommunityIcons name={sec.icon} size={22} color={colors.primary} />
              </View>
              <Text style={s.sectionTitle}>{sec.title}</Text>
              <MaterialCommunityIcons name={isOpen ? 'chevron-up' : 'chevron-down'} size={26} color={colors.muted} />
            </Pressable>
            {isOpen ? (
              <View style={s.sectionBody}>
                <Muted>{sec.intro}</Muted>
                {sec.flows.map((flow) => (
                  <Flow key={flow.title} flow={flow} />
                ))}
              </View>
            ) : null}
          </View>
        );
      })}

      <Card>
        <Label>Frequently asked questions</Label>
        {HELP_FAQ.map((f, i) => (
          <View key={i} style={{ gap: 4, paddingTop: i ? spacing.sm : 0, borderTopWidth: i ? 1 : 0, borderTopColor: colors.border }}>
            <Text style={s.faqQ}>{f.q}</Text>
            <Muted>{f.a}</Muted>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  heading: { fontFamily: fonts.heavy, fontSize: 20, color: colors.text },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  quickChip: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.primaryLight },
  quickText: { fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
  section: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  sectionIcon: { width: 40, height: 40, borderRadius: radius.md, backgroundColor: colors.primaryLight, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { flex: 1, fontFamily: fonts.heavy, fontSize: 17, color: colors.text },
  sectionBody: { paddingHorizontal: spacing.lg, paddingBottom: spacing.lg, gap: spacing.lg },
  flow: { gap: spacing.md, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.lg },
  flowTitle: { fontFamily: fonts.bold, fontSize: 16, color: colors.text },
  path: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4, backgroundColor: colors.surfaceMuted, padding: spacing.sm, borderRadius: radius.md },
  pathStep: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  pathFirst: { backgroundColor: colors.primary, borderColor: colors.primary },
  pathText: { fontFamily: fonts.bold, fontSize: 13, color: colors.primary },
  stepRow: { flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNumText: { fontFamily: fonts.heavy, fontSize: 12, color: '#fff' },
  stepText: { flex: 1, fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: colors.text },
  tip: { flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.accentLight, borderRadius: radius.md, padding: spacing.md },
  tipText: { flex: 1, fontFamily: fonts.semi, fontSize: 14, lineHeight: 20, color: '#6B4710' },
  faqQ: { fontFamily: fonts.bold, fontSize: 15, color: colors.text },
});
