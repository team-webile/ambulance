import { useLocalSearchParams } from 'expo-router';
import { Banner, Card, Header, Loading, Screen, Txt } from '@/components/ui';
import { paragraphs, useAppInfo } from '@/lib/appInfo';
import { space } from '@/lib/theme';

const TITLES = { terms: 'Terms of service', privacy: 'Privacy policy' } as const;

/** Terms or privacy text, edited by AAML on the admin Settings page. Open whether or not someone is signed in. */
export default function LegalDocument() {
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const kind = doc === 'privacy' ? 'privacy' : 'terms';
  const info = useAppInfo();

  if (info.isPending) return <Loading />;

  const text = info.data?.[kind];

  return (
    <Screen header={<Header title={TITLES[kind]} />}>
      {info.isError ? <Banner message="Couldn't load this page. Check your connection and try again." /> : null}
      {text ? (
        <Card style={{ gap: space.md }}>
          {paragraphs(text).map((p, i) => (
            <Txt key={i}>{p}</Txt>
          ))}
        </Card>
      ) : info.isSuccess ? (
        <Banner tone="info" message={`AAML hasn't published its ${kind === 'terms' ? 'terms of service' : 'privacy policy'} yet.`} />
      ) : null}
    </Screen>
  );
}
