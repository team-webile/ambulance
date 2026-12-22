import Ionicons from '@expo/vector-icons/Ionicons';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { IconName } from '@/components/ui';
import { colors, fonts, radius, shadow, space } from '@/lib/theme';

const icons: Record<string, [IconName, IconName]> = {
  index: ['home', 'home-outline'],
  bookings: ['calendar', 'calendar-outline'],
  profile: ['person', 'person-outline'],
};

/**
 * A floating pill: the current tab is a black pill with its name, the others are round icons.
 */
export function FloatingTabBar({ state, descriptors, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
      <View style={styles.bar}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const options = descriptors[route.key]?.options;
          const label = typeof options?.title === 'string' ? options.title : route.name;
          const [active, inactive] = icons[route.name] ?? ['ellipse', 'ellipse-outline'];

          const onPress = () => {
            if (!focused) navigateToTab(route.key);
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              onPress={onPress}
              style={({ pressed }) => [focused ? styles.active : styles.inactive, pressed && { opacity: 0.85 }]}>
              <Ionicons name={focused ? active : inactive} size={20} color={focused ? colors.onInk : colors.inkSoft} />
              {focused ? <Text style={styles.label}>{label}</Text> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center' },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    padding: 6,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    ...shadow.raised,
  },
  active: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    height: 52,
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },
  inactive: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surfaceMuted },
  label: { fontFamily: fonts.medium, fontSize: 15, color: colors.onInk },
});
