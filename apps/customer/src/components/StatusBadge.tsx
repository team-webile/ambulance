import type { BookingStatus } from '@aaml/shared';
import { Text, View } from 'react-native';
import { colors, radius } from '@/lib/theme';

const tone: Record<BookingStatus, [string, string]> = {
  requested: [colors.warningSoft, colors.warning],
  quoted: [colors.infoSoft, colors.info],
  confirmed: [colors.successSoft, colors.success],
  assigned: [colors.successSoft, colors.success],
  in_progress: [colors.brandSoft, colors.brand],
  completed: [colors.line, colors.muted],
  declined: [colors.line, colors.muted],
  cancelled: [colors.line, colors.muted],
};

export function StatusBadge({ status, label }: { status: BookingStatus; label: string }) {
  const [background, foreground] = tone[status];
  return (
    <View style={{ backgroundColor: background, borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10, alignSelf: 'flex-start' }}>
      <Text style={{ color: foreground, fontSize: 13, fontWeight: '700' }}>{label}</Text>
    </View>
  );
}
