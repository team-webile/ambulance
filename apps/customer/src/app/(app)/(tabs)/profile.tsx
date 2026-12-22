import { useState } from 'react';
import { Banner, Button, Card, Heading, Row, Screen, Small } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { confirm } from '@/lib/confirm';
import { ApiError } from '@aaml/shared';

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
    <Screen>
      <Card>
        <Heading>{user.name}</Heading>
        <Row label="Email" value={user.email} />
        <Row label="Phone" value={user.phone ?? 'Not set'} />
      </Card>
      <Button label="Sign out" variant="secondary" onPress={() => void signOut()} />
      <Banner message={error} />
      <Button label="Delete account" variant="danger" loading={deleting} onPress={() => void deleteAccount()} />
      <Small>Need help with a booking? Call AAML and quote your booking reference.</Small>
    </Screen>
  );
}
