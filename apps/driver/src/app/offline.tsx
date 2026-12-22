import { Button, Empty, Screen } from '@/components/ui';
import { useAuth } from '@/lib/auth';

/** Shown when the app starts without reaching the API. The user stays signed in. */
export default function Offline() {
  const { retry } = useAuth();

  return (
    <Screen footer={<Button label="Try again" icon="refresh" onPress={() => void retry()} />}>
      <Empty icon="cloud-offline-outline" title="Can't reach AAML" message="Check your internet connection and try again. You are still signed in." />
    </Screen>
  );
}
