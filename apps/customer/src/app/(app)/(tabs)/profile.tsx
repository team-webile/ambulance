import { ApiError } from '@aaml/shared';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar, Banner, Button, Card, IconCircle, type IconName, PageTitle, Screen, TextAction, Txt } from '@/components/ui';
import { api } from '@/lib/api';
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
  const { user, signOut } = useAuth();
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
      <Txt variant="small" style={{ textAlign: 'center' }}>
        Need help with a booking? Call AAML and quote your booking reference.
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
