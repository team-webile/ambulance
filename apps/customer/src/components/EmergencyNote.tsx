import { View } from 'react-native';
import { IconCircle, Txt } from '@/components/ui';
import { colors, radius, space } from '@/lib/theme';

export function EmergencyNote() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.brandSoft }}>
      <IconCircle icon="call" size={40} background={colors.brand} color={colors.onInk} />
      <Txt variant="label" color={colors.brand} style={{ flex: 1 }}>
        In a life-threatening emergency, call 911. AAML is for planned transport and event cover.
      </Txt>
    </View>
  );
}
