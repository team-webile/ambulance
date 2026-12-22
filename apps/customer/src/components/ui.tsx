import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, fonts, radius, shadow, space, tiles, type, type TextVariant, type Tone } from '@/lib/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

/** Height kept free at the bottom of tab screens for the floating tab bar. */
export const TAB_BAR_SPACE = 120;

/**
 * A scrolling page. Tab screens pass `tabBar` so content clears the floating tab bar.
 * `footer` stays pinned at the bottom, for the screen's main action.
 */
export function Screen({
  children,
  header,
  footer,
  tabBar,
  onRefresh,
  refreshing,
}: {
  children: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  tabBar?: boolean;
  /** Pull to refresh. */
  onRefresh?: () => void;
  refreshing?: boolean;
}) {
  return (
    <SafeAreaView edges={['top', ...(tabBar ? [] : (['bottom'] as const))]} style={styles.screen}>
      {header}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, tabBar && { paddingBottom: TAB_BAR_SPACE }]}
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={colors.ink} /> : undefined}>
        <View style={styles.column}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={styles.footer}>
          <View style={styles.column}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export function Txt({
  children,
  variant = 'body',
  color,
  style,
  ...text
}: Omit<TextProps, 'style'> & {
  children: ReactNode;
  variant?: TextVariant;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  return (
    <Text
      // Titles are headings for screen readers.
      accessibilityRole={variant === 'display' || variant === 'title' ? 'header' : undefined}
      // Follow the phone's text size, up to a point where the layouts still hold.
      maxFontSizeMultiplier={variant === 'display' || variant === 'value' ? 1.3 : 1.6}
      {...text}
      style={[type[variant], color ? { color } : null, style]}>
      {children}
    </Text>
  );
}

/** Centered title with round buttons either side, for pushed screens. */
export function Header({ title, right, back = true }: { title: string; right?: ReactNode; back?: boolean }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerSide}>{back ? <IconButton icon="arrow-back" label="Back" onPress={() => router.back()} /> : null}</View>
      <Txt variant="heading" numberOfLines={1} style={{ flex: 1, textAlign: 'center' }}>
        {title}
      </Txt>
      <View style={[styles.headerSide, { alignItems: 'flex-end' }]}>{right}</View>
    </View>
  );
}

/** Large page title for tab screens. */
export function PageTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ flex: 1 }}>
        <Txt variant="title">{title}</Txt>
        {subtitle ? <Txt variant="small">{subtitle}</Txt> : null}
      </View>
      {right}
    </View>
  );
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.xs }}>
      <Txt variant="heading">{title}</Txt>
      {action}
    </View>
  );
}

export function Card({ children, style, dark }: { children: ReactNode; style?: StyleProp<ViewStyle>; dark?: boolean }) {
  return <View style={[styles.card, dark && styles.cardDark, style]}>{children}</View>;
}

export function IconCircle({
  icon,
  tone,
  size = 44,
  background,
  color,
}: {
  icon: IconName;
  tone?: Tone;
  size?: number;
  background?: string;
  color?: string;
}) {
  const palette = tone ? tiles[tone] : null;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: background ?? palette?.background ?? colors.surfaceMuted,
      }}>
      <Ionicons name={icon} size={Math.round(size * 0.45)} color={color ?? palette?.icon ?? colors.ink} />
    </View>
  );
}

/** A round white button with an icon, used in headers and beside rows. */
export function IconButton({
  icon,
  label,
  onPress,
  tone = 'light',
  size = 48,
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone?: 'light' | 'dark' | 'success' | 'glass';
  size?: number;
}) {
  const palette = {
    light: [colors.surface, colors.ink],
    dark: [colors.ink, colors.onInk],
    success: [colors.successSoft, colors.success],
    glass: ['rgba(255,255,255,0.12)', colors.onInk],
  }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        { width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: palette[0] },
        tone === 'light' && shadow.card,
        pressed && { transform: [{ scale: 0.96 }] },
      ]}>
      <Ionicons name={icon} size={Math.round(size * 0.42)} color={palette[1]} />
    </Pressable>
  );
}

/** Pastel stat tile: icon, big value, label. */
export function Tile({ icon, tone, value, label }: { icon: IconName; tone: Tone; value: string; label: string }) {
  return (
    <View style={[styles.tile, { backgroundColor: tiles[tone].background }]}>
      <IconCircle icon={icon} size={36} background="rgba(255,255,255,0.65)" color={tiles[tone].icon} />
      <View>
        <Txt variant="value">{value}</Txt>
        <Txt variant="small" color={colors.inkSoft}>
          {label}
        </Txt>
      </View>
    </View>
  );
}

type ButtonVariant = 'primary' | 'brand' | 'light' | 'secondary' | 'danger';

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: IconName;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const inactive = disabled || loading;
  const [background, foreground, border] = {
    primary: [colors.ink, colors.onInk, colors.ink],
    brand: [colors.brand, colors.onInk, colors.brand],
    light: [colors.surface, colors.ink, colors.surface],
    secondary: [colors.surface, colors.ink, colors.line],
    danger: [colors.surface, colors.danger, colors.dangerSoft],
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: background, borderColor: border },
        pressed && { transform: [{ scale: 0.98 }], opacity: 0.92 },
        inactive && { opacity: 0.5 },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={foreground} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={20} color={foreground} /> : null}
          <Text style={[styles.buttonLabel, { color: foreground }]}>{label}</Text>
        </>
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  error,
  hint,
  icon,
  ...input
}: TextInputProps & { label: string; error?: string | undefined; hint?: string; icon?: IconName }) {
  return (
    <View style={{ gap: space.sm }}>
      <Txt variant="label">{label}</Txt>
      <View style={[styles.input, error ? { borderColor: colors.danger } : null]}>
        {icon ? <Ionicons name={icon} size={20} color={colors.faint} /> : null}
        <TextInput
          placeholderTextColor={colors.faint}
          accessibilityLabel={label}
          maxFontSizeMultiplier={1.6}
          {...input}
          style={[styles.inputText, input.multiline && { minHeight: 96, textAlignVertical: 'top' }]}
        />
      </View>
      {error ? <FieldError message={error} /> : hint ? <Txt variant="small">{hint}</Txt> : null}
    </View>
  );
}

export function FieldError({ message }: { message?: string | undefined }) {
  return message ? (
    <Txt variant="small" color={colors.danger} accessibilityLiveRegion="polite">
      {message}
    </Txt>
  ) : null;
}

export function Banner({ message, tone = 'danger' }: { message: string | null | undefined; tone?: 'danger' | 'info' | 'success' | 'warning' }) {
  if (!message) return null;
  const [background, foreground, icon] = {
    danger: [colors.dangerSoft, colors.danger, 'alert-circle'],
    info: [colors.infoSoft, colors.info, 'information-circle'],
    success: [colors.successSoft, colors.success, 'checkmark-circle'],
    warning: [colors.warningSoft, colors.warning, 'time'],
  }[tone] as [string, string, IconName];
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion={tone === 'danger' ? 'assertive' : 'polite'} style={[styles.banner, { backgroundColor: background }]}>
      <Ionicons name={icon} size={20} color={foreground} />
      <Txt variant="label" color={foreground} style={{ flex: 1 }}>
        {message}
      </Txt>
    </View>
  );
}

/** Mutually exclusive options in a pill track; the chosen one is a black pill. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View accessibilityRole="radiogroup" style={styles.segmented}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.segment, selected && { backgroundColor: colors.ink }]}>
            <Text style={[styles.segmentLabel, selected && { color: colors.onInk }]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** A selectable pill, for choices like hospitals, event types and extra needs. */
export function Chip({ label, selected, onPress, icon }: { label: string; selected: boolean; onPress: () => void; icon?: IconName }) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.chip,
        selected ? { backgroundColor: colors.ink } : { backgroundColor: colors.surfaceMuted },
        pressed && { opacity: 0.85 },
      ]}>
      {selected ? <Ionicons name="checkmark" size={16} color={colors.onInk} /> : icon ? <Ionicons name={icon} size={16} color={colors.inkSoft} /> : null}
      <Text style={[styles.chipLabel, { color: selected ? colors.onInk : colors.inkSoft }]}>{label}</Text>
    </Pressable>
  );
}

/** A small rounded status label. */
export function Pill({
  label,
  color = colors.ink,
  background = colors.surfaceMuted,
  dot,
  style,
}: {
  label: string;
  color?: string;
  background?: string;
  dot?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[styles.pill, { backgroundColor: background }, style]}>
      {dot ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: color }} /> : null}
      <Text style={[styles.pillLabel, { color }]}>{label}</Text>
    </View>
  );
}

/** Initials in a circle, with an optional status dot. */
export function Avatar({ name, size = 48, status, tone = 'lavender' }: { name: string; size?: number; status?: 'online' | 'offline'; tone?: Tone }) {
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: tiles[tone].background,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text style={{ fontFamily: fonts.semibold, fontSize: size * 0.36, color: tiles[tone].icon }}>{initials}</Text>
      </View>
      {status ? (
        <View
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            width: size * 0.3,
            height: size * 0.3,
            borderRadius: size,
            borderWidth: 2,
            borderColor: colors.background,
            backgroundColor: status === 'online' ? colors.success : colors.faint,
          }}
        />
      ) : null}
    </View>
  );
}

/** On/off switch drawn to match the app, with a sliding knob. */
export function Toggle({ value, onChange, label, disabled }: { value: boolean; onChange: (value: boolean) => void; label: string; disabled?: boolean }) {
  const [position] = useState(() => new Animated.Value(value ? 1 : 0));
  useEffect(() => {
    Animated.spring(position, { toValue: value ? 1 : 0, useNativeDriver: false, bounciness: 6 }).start();
  }, [value, position]);

  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value, disabled: !!disabled }}
      onPress={() => onChange(!value)}
      disabled={disabled}
      hitSlop={8}>
      <Animated.View
        style={[
          styles.toggle,
          { backgroundColor: position.interpolate({ inputRange: [0, 1], outputRange: [colors.line, colors.success] }) },
          disabled && { opacity: 0.6 },
        ]}>
        <Animated.View
          style={[styles.toggleKnob, { transform: [{ translateX: position.interpolate({ inputRange: [0, 1], outputRange: [0, 24] }) }] }]}
        />
      </Animated.View>
    </Pressable>
  );
}

/** Label on the left, value on the right. */
export function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
      <Txt variant="small" style={{ flex: 1 }}>
        {label}
      </Txt>
      <Txt variant="bodyStrong" style={{ flex: 2, textAlign: 'right' }}>
        {value}
      </Txt>
    </View>
  );
}

/** A tappable row in a menu card: icon, label, optional hint, chevron. */
export function MenuRow({
  icon,
  tone = 'lavender',
  label,
  hint,
  onPress,
  external,
}: {
  icon: IconName;
  tone?: Tone;
  label: string;
  hint?: string | undefined;
  onPress: () => void;
  /** Opens outside the app (mail, phone, browser). */
  external?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={external ? 'link' : 'button'}
      accessibilityLabel={hint ? `${label}, ${hint}` : label}
      onPress={onPress}
      style={({ pressed }) => [{ flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 48 }, pressed && { opacity: 0.6 }]}>
      <IconCircle icon={icon} tone={tone} />
      <View style={{ flex: 1 }}>
        <Txt variant="bodyStrong">{label}</Txt>
        {hint ? (
          <Txt variant="small" numberOfLines={1}>
            {hint}
          </Txt>
        ) : null}
      </View>
      <Ionicons name={external ? 'open-outline' : 'chevron-forward'} size={18} color={colors.faint} />
    </Pressable>
  );
}

export function TextAction({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8} style={({ pressed }) => pressed && { opacity: 0.6 }}>
      <Txt variant="label" color={colors.muted}>
        {label}
      </Txt>
    </Pressable>
  );
}

export function Empty({ icon, title, message }: { icon: IconName; title: string; message: string }) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: space.xxxl, gap: space.md }}>
      <IconCircle icon={icon} tone="mint" size={56} />
      <Txt variant="heading">{title}</Txt>
      <Txt variant="small" style={{ textAlign: 'center', maxWidth: 260 }}>
        {message}
      </Txt>
    </Card>
  );
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.ink} size="large" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.xxxl },
  column: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: space.lg },
  footer: { paddingHorizontal: space.xl, paddingTop: space.md, paddingBottom: space.md, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: space.xl, paddingVertical: space.sm, gap: space.md },
  headerSide: { width: 48 },
  card: { backgroundColor: colors.surface, borderRadius: radius.xl, padding: space.xl, gap: space.md, ...shadow.card },
  cardDark: { backgroundColor: colors.ink, boxShadow: '0px 16px 36px rgba(17, 18, 20, 0.28)' },
  tile: { flex: 1, minHeight: 132, borderRadius: radius.lg, padding: space.lg, justifyContent: 'space-between' },
  button: {
    minHeight: 58,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    paddingHorizontal: space.xl,
  },
  buttonLabel: { fontFamily: fonts.medium, fontSize: 16 },
  input: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    borderWidth: 1,
    borderColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  inputText: { flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.ink, paddingVertical: space.md },
  banner: { borderRadius: radius.md, padding: space.lg, flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
  segmented: { flexDirection: 'row', backgroundColor: colors.surface, borderRadius: radius.pill, padding: 5, ...shadow.card },
  segment: { flex: 1, alignItems: 'center', paddingVertical: space.md, borderRadius: radius.pill },
  segmentLabel: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: radius.pill, paddingVertical: 10, paddingHorizontal: space.lg },
  chipLabel: { fontFamily: fonts.medium, fontSize: 14 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderRadius: radius.pill, paddingVertical: 5, paddingHorizontal: 11 },
  pillLabel: { fontFamily: fonts.medium, fontSize: 12 },
  toggle: { width: 56, height: 32, borderRadius: 16, padding: 3 },
  toggleKnob: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.surface, boxShadow: '0px 2px 6px rgba(0,0,0,0.18)' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: space.xxl, backgroundColor: colors.background },
});

/** The look of a text box, for custom fields (address search, date pickers) that match TextField. */
export const inputBox = styles.input;
