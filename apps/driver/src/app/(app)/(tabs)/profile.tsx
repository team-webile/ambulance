import { View } from 'react-native';
import { Avatar, Button, Card, IconCircle, type IconName, PageTitle, Pill, Screen, Txt } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { colors, space, type Tone } from '@/lib/theme';

function Detail({ icon, tone, label, value }: { icon: IconName; tone: Tone; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
      <IconCircle icon={icon} tone={tone} />
      <View style={{ flex: 1 }}>
        <Txt variant="small">{label}</Txt>
        <Txt variant="bodyStrong" numberOfLines={1}>
          {value}
        </Txt>
      </View>
    </View>
  );
}

export default function Profile() {
  const { user, signOut } = useAuth();

  if (!user) return null;

  return (
    <Screen tabBar>
      <PageTitle title="Account" />
      <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
        <Avatar name={user.name} size={84} status={user.on_duty ? 'online' : 'offline'} />
        <Txt variant="title">{user.name}</Txt>
        <Pill
          label={user.on_duty ? 'On duty' : 'Off duty'}
          dot
          color={user.on_duty ? colors.success : colors.muted}
          background={user.on_duty ? colors.successSoft : colors.surfaceMuted}
          style={{ alignSelf: 'center' }}
        />
      </Card>
      <Card style={{ gap: space.lg }}>
        <Detail icon="mail-outline" tone="lavender" label="Email" value={user.email} />
        <Detail icon="call-outline" tone="mint" label="Phone" value={user.phone ?? 'Not set'} />
        <Detail icon="shield-checkmark-outline" tone="peach" label="Role" value="AAML crew" />
      </Card>
      <Txt variant="small" style={{ textAlign: 'center' }}>
        To change your details or password, contact dispatch.
      </Txt>
      <Button label="Sign out" icon="log-out-outline" variant="danger" onPress={() => void signOut()} />
    </Screen>
  );
}
