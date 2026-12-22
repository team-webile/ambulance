import type { BookingStatus } from '@aaml/shared';
import { Pill } from '@/components/ui';
import { colors } from '@/lib/theme';

const tone: Record<BookingStatus, [string, string]> = {
  requested: [colors.warningSoft, colors.warning],
  quoted: [colors.infoSoft, colors.info],
  confirmed: [colors.successSoft, colors.success],
  assigned: [colors.successSoft, colors.success],
  in_progress: [colors.brandSoft, colors.brand],
  completed: [colors.surfaceMuted, colors.muted],
  declined: [colors.surfaceMuted, colors.muted],
  cancelled: [colors.surfaceMuted, colors.muted],
};

export function StatusBadge({ status, label, onDark }: { status: BookingStatus; label: string; onDark?: boolean }) {
  const [background, foreground] = tone[status];
  return <Pill label={label} dot color={onDark ? colors.onInk : foreground} background={onDark ? 'rgba(255,255,255,0.12)' : background} />;
}
