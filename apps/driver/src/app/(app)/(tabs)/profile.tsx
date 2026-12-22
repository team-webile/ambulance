import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Avatar, Button, Card, IconCircle, type IconName, MenuRow, PageTitle, Pill, Screen, SectionTitle, Txt } from '@/components/ui';
import { openEmail, openPhone, useAppInfo } from '@/lib/appInfo';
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
  const router = useRouter();
  const { user, signOut } = useAuth();
  const info = useAppInfo().data;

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
      <Card style={{ gap: space.md }}>
        <MenuRow icon="lock-closed-outline" tone="mint" label="Change password" onPress={() => router.push('/account/password')} />
      </Card>
      <Card style={{ gap: space.md }}>
        <SectionTitle title="Help" />
        {info?.contact_phone ? (
          <MenuRow icon="call-outline" tone="mint" label="Call dispatch" hint={info.contact_phone} external onPress={() => openPhone(info.contact_phone!)} />
        ) : null}
        {info?.contact_email ? (
          <MenuRow icon="mail-outline" tone="lavender" label="Email dispatch" hint={info.contact_email} external onPress={() => openEmail(info.contact_email!)} />
        ) : null}
        <MenuRow icon="document-text-outline" tone="lime" label="Terms of service" onPress={() => router.push('/legal/terms')} />
        <MenuRow icon="shield-checkmark-outline" tone="peach" label="Privacy policy" onPress={() => router.push('/legal/privacy')} />
      </Card>
      <Txt variant="small" style={{ textAlign: 'center' }}>
        To change your name, email or phone, contact dispatch.
      </Txt>
      <Button label="Sign out" icon="log-out-outline" variant="danger" onPress={() => void signOut()} />
    </Screen>
  );
}
