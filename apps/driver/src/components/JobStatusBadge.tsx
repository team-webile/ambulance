import type { AssignmentStatus } from '@aaml/shared';
import { Pill } from '@/components/ui';
import { colors } from '@/lib/theme';

const tone: Record<AssignmentStatus, [string, string]> = {
  assigned: [colors.infoSoft, colors.info],
  en_route: [colors.brandSoft, colors.brand],
  on_scene: [colors.brandSoft, colors.brand],
  transporting: [colors.brandSoft, colors.brand],
  completed: [colors.successSoft, colors.success],
  cancelled: [colors.surfaceMuted, colors.muted],
};

export function JobStatusBadge({ status, label, onDark }: { status: AssignmentStatus; label: string; onDark?: boolean }) {
  const [background, foreground] = tone[status];
  return <Pill label={label} dot color={onDark ? colors.onInk : foreground} background={onDark ? 'rgba(255,255,255,0.12)' : background} />;
}
