import { View } from 'react-native';
import { Txt } from '@/components/ui';
import { colors, radius, space } from '@/lib/theme';

/** The AAML mark: a red rounded square with a white cross, and the name. */
export function Brand({ subtitle = 'Ambulance booking' }: { subtitle?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <View style={{ width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
        <Txt variant="title" color={colors.onInk}>
          +
        </Txt>
      </View>
      <View>
        <Txt variant="heading">AAML</Txt>
        <Txt variant="small">{subtitle}</Txt>
      </View>
    </View>
  );
}
