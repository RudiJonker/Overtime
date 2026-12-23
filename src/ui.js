import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, spacing } from './theme';
import { dateKey, formatDate, parseDateKey, timeString, timeToDate } from './lib/time';

export function Screen({ children, scroll = true, padded = true, footer, inTabs = false }) {
  const safe = useSafeAreaInsets();
  // Inside the tab navigator the tab bar already covers the bottom inset.
  const insets = inTabs ? { ...safe, bottom: 0 } : safe;
  const content = padded ? { padding: spacing.lg, paddingBottom: spacing.xxl + (footer ? 0 : insets.bottom), gap: spacing.lg } : null;
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      {scroll ? (
        <ScrollView contentContainerStyle={content} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, content]}>{children}</View>
      )}
      {footer ? <View style={[styles.footer, { paddingBottom: spacing.md + insets.bottom }]}>{footer}</View> : null}
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Title({ children, style }) {
  return <Text style={[styles.title, style]}>{children}</Text>;
}

export function Label({ children, style }) {
  return <Text style={[styles.label, style]}>{children}</Text>;
}

export function Muted({ children, style }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

export function Button({ title, onPress, kind = 'primary', icon, disabled, size = 'md', style }) {
  const k = KINDS[kind];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        size === 'lg' && styles.buttonLg,
        size === 'sm' && styles.buttonSm,
        { backgroundColor: k.bg, borderColor: k.border },
        pressed && { opacity: 0.85 },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {icon ? <MaterialCommunityIcons name={icon} size={size === 'lg' ? 26 : 20} color={k.fg} /> : null}
      <Text style={[styles.buttonText, size === 'lg' && { fontSize: 20 }, size === 'sm' && { fontSize: 14 }, { color: k.fg }]}>{title}</Text>
    </Pressable>
  );
}

const KINDS = {
  primary: { bg: colors.primary, fg: '#fff', border: colors.primary },
  accent: { bg: colors.accent, fg: '#fff', border: colors.accent },
  positive: { bg: colors.positive, fg: '#fff', border: colors.positive },
  secondary: { bg: colors.surface, fg: colors.primary, border: colors.border },
  danger: { bg: colors.surface, fg: colors.negative, border: colors.negativeLight },
  ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
};

export function Field({ label, value, onChangeText, placeholder, keyboardType, autoCapitalize, multiline, autoComplete }) {
  return (
    <View style={{ gap: spacing.xs }}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        multiline={multiline}
        style={[styles.input, multiline && { minHeight: 80, textAlignVertical: 'top' }]}
      />
    </View>
  );
}

/** A button that opens the Android time picker. value / onChange use 'HH:MM'. */
export function TimeButton({ label, value, onChange, placeholder = 'Set time', style }) {
  function open() {
    DateTimePickerAndroid.open({
      value: value ? timeToDate(value) : new Date(),
      mode: 'time',
      is24Hour: true,
      onValueChange: (_e, d) => onChange(timeString(d)),
      onDismiss: () => {},
    });
  }
  return (
    <Pressable onPress={open} style={({ pressed }) => [styles.picker, pressed && { opacity: 0.8 }, style]}>
      {label ? <Text style={styles.pickerLabel}>{label}</Text> : null}
      <View style={styles.pickerRow}>
        <MaterialCommunityIcons name="clock-outline" size={20} color={colors.primary} />
        <Text style={[styles.pickerValue, !value && { color: colors.muted }]} numberOfLines={1} adjustsFontSizeToFit>{value || placeholder}</Text>
      </View>
    </Pressable>
  );
}

/** A button that opens the Android date picker. value / onChange use 'YYYY-MM-DD'. */
export function DateButton({ label, value, onChange, minimumDate, maximumDate, style }) {
  function open() {
    DateTimePickerAndroid.open({
      value: value ? parseDateKey(value) : new Date(),
      mode: 'date',
      minimumDate: minimumDate ? parseDateKey(minimumDate) : undefined,
      maximumDate: maximumDate ? parseDateKey(maximumDate) : undefined,
      onValueChange: (_e, d) => onChange(dateKey(d)),
      onDismiss: () => {},
    });
  }
  return (
    <Pressable onPress={open} style={({ pressed }) => [styles.picker, pressed && { opacity: 0.8 }, style]}>
      {label ? <Text style={styles.pickerLabel}>{label}</Text> : null}
      <View style={styles.pickerRow}>
        <MaterialCommunityIcons name="calendar" size={20} color={colors.primary} />
        <Text style={styles.pickerValue} numberOfLines={1} adjustsFontSizeToFit>
          {value ? formatDate(value, { day: 'numeric', month: 'short', year: 'numeric' }) : 'Pick a date'}
        </Text>
      </View>
    </Pressable>
  );
}

export function Segmented({ options, value, onChange }) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={String(o.value)} onPress={() => onChange(o.value)} style={[styles.segment, active && styles.segmentActive]}>
            <Text style={[styles.segmentText, active && { color: '#fff' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Chips({ options, value, onChange }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable key={String(o.value)} onPress={() => onChange(o.value)} style={[styles.chip, active && styles.chipActive]}>
            <Text style={[styles.chipText, active && { color: '#fff' }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Stat({ label, value, color = colors.text, tint = colors.surface, sub, style, light }) {
  return (
    <View style={[styles.stat, { backgroundColor: tint }, style]}>
      <Text style={[styles.statLabel, light && { color: '#DCE6F2' }]}>{label}</Text>
      <Text style={[styles.statValue, { color }]} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      {sub ? <Text style={[styles.statSub, light && { color: '#DCE6F2' }]}>{sub}</Text> : null}
    </View>
  );
}

export function Row({ children, style }) {
  return <View style={[{ flexDirection: 'row', gap: spacing.md }, style]}>{children}</View>;
}

export function Divider() {
  return <View style={{ height: 1, backgroundColor: colors.border }} />;
}

export function Badge({ text, color = colors.primary, tint = colors.primaryLight }) {
  return (
    <View style={[styles.badge, { backgroundColor: tint }]}>
      <Text style={[styles.badgeText, { color }]}>{text}</Text>
    </View>
  );
}

export const styles = StyleSheet.create({
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border, gap: spacing.sm },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md, borderWidth: 1, borderColor: colors.border },
  title: { fontFamily: fonts.heavy, fontSize: 20, color: colors.text },
  label: { fontFamily: fonts.heavy, fontSize: 13, color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.8 },
  fieldLabel: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  muted: { fontFamily: fonts.regular, fontSize: 14, color: colors.muted, lineHeight: 20 },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 50, paddingHorizontal: spacing.lg, borderRadius: radius.md, borderWidth: 1 },
  buttonLg: { minHeight: 72, borderRadius: radius.lg },
  buttonSm: { minHeight: 38, paddingHorizontal: spacing.md },
  buttonText: { fontFamily: fonts.bold, fontSize: 16 },
  input: { fontFamily: fonts.semi, fontSize: 16, color: colors.text, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md },
  picker: { flex: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: spacing.md, gap: 2 },
  pickerLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  pickerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  pickerValue: { fontFamily: fonts.bold, fontSize: 18, color: colors.text },
  segmented: { flexDirection: 'row', backgroundColor: colors.surfaceMuted, borderRadius: radius.md, padding: 3 },
  segment: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.sm },
  segmentActive: { backgroundColor: colors.primary },
  segmentText: { fontFamily: fonts.bold, fontSize: 14, color: colors.muted },
  chip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  stat: { flex: 1, borderRadius: radius.md, padding: spacing.md, gap: 2, borderWidth: 1, borderColor: colors.border },
  statLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted, textTransform: 'uppercase', letterSpacing: 0.4 },
  statValue: { fontFamily: fonts.heavy, fontSize: 22 },
  statSub: { fontFamily: fonts.semi, fontSize: 12, color: colors.muted },
  badge: { alignSelf: 'flex-start', paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.pill },
  badgeText: { fontFamily: fonts.bold, fontSize: 12 },
});
