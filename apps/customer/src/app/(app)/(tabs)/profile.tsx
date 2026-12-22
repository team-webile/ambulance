import { ApiError } from '@aaml/shared';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Avatar, Banner, Button, Card, IconCircle, type IconName, MenuRow, PageTitle, Screen, SectionTitle, TextAction, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { openEmail, openPhone, useAppInfo } from '@/lib/appInfo';
import { useAuth } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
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
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (!user) return null;

  async function deleteAccount() {
    const ok = await confirm(
      'Delete your account?',
      'Your personal details are removed and you are signed out. This cannot be undone.',
      'Delete account',
    );
    if (!ok) return;

    setError(null);
    setDeleting(true);
    try {
      await api.me.deleteAccount();
      await signOut();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
      setDeleting(false);
    }
  }

  return (
    <Screen tabBar>
      <PageTitle title="Account" />
      <Card style={{ alignItems: 'center', paddingVertical: space.xxl }}>
        <Avatar name={user.name} size={84} />
        <Txt variant="title">{user.name}</Txt>
        <Txt variant="small">AAML customer</Txt>
      </Card>
      <Card style={{ gap: space.lg }}>
        <Detail icon="mail-outline" tone="lavender" label="Email" value={user.email} />
        <Detail icon="call-outline" tone="mint" label="Phone" value={user.phone ?? 'Not set'} />
      </Card>
      <Card style={{ gap: space.md }}>
        <MenuRow icon="create-outline" tone="peach" label="Edit your details" onPress={() => router.push('/account/edit')} />
        <MenuRow icon="lock-closed-outline" tone="mint" label="Change password" onPress={() => router.push('/account/password')} />
      </Card>
      <Card style={{ gap: space.md }}>
        <SectionTitle title="Help" />
        {info?.contact_phone ? (
          <MenuRow icon="call-outline" tone="mint" label={`Call ${info.company_name}`} hint={info.contact_phone} external onPress={() => openPhone(info.contact_phone!)} />
        ) : null}
        {info?.contact_email ? (
          <MenuRow icon="mail-outline" tone="lavender" label="Email us" hint={info.contact_email} external onPress={() => openEmail(info.contact_email!)} />
        ) : null}
        <MenuRow icon="document-text-outline" tone="lime" label="Terms of service" onPress={() => router.push('/legal/terms')} />
        <MenuRow icon="shield-checkmark-outline" tone="peach" label="Privacy policy" onPress={() => router.push('/legal/privacy')} />
      </Card>
      <Txt variant="small" style={{ textAlign: 'center' }}>
        Need help with a booking? Contact AAML and quote your booking reference.
      </Txt>
      <Button label="Sign out" icon="log-out-outline" variant="secondary" onPress={() => void signOut()} />
      <Banner message={error} />
      <View style={{ alignItems: 'center' }}>
        {deleting ? (
          <Txt variant="small" color={colors.danger}>
            Deleting your account…
          </Txt>
        ) : (
          <TextAction label="Delete my account" onPress={() => void deleteAccount()} />
        )}
      </View>
    </Screen>
  );
}
