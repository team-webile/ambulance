import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, View } from 'react-native';
import { Banner, Button, Card, Header, IconCircle, type IconName, Screen, Txt } from '@/components/ui';
import { openLocationSettings, requestLocationAccess } from '@/lib/tracking';
import { useLocationAccess } from '@/lib/useLocationSharing';
import { colors, space, type Tone } from '@/lib/theme';

function Point({ icon, tone, title, text }: { icon: IconName; tone: Tone; title: string; text: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: space.md, alignItems: 'flex-start' }}>
      <IconCircle icon={icon} tone={tone} />
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="bodyStrong">{title}</Txt>
        <Txt variant="small">{text}</Txt>
      </View>
    </View>
  );
}

/** Explains why the app needs location before the phone asks, so drivers know to choose "Always". */
export default function LocationPermission() {
  const { access, refresh } = useLocationAccess();
  const [asking, setAsking] = useState(false);
  const always = Platform.OS === 'ios' ? 'Always' : 'Allow all the time';

  async function allow() {
    setAsking(true);
    const result = await requestLocationAccess();
    setAsking(false);
    refresh();
    if (result === 'always') router.back();
  }

  const footer =
    access === 'always' ? (
      <Button label="Done" icon="checkmark" onPress={() => router.back()} />
    ) : access === 'denied' || access === 'while-using' ? (
      <Button label="Open settings" icon="settings-outline" onPress={openLocationSettings} />
    ) : (
      <Button label="Allow location" icon="navigate" loading={asking} onPress={() => void allow()} />
    );

  return (
    <Screen header={<Header title="Location" />} footer={footer}>
      <View>
        <Txt variant="display">Share your</Txt>
        <Txt variant="display" color={colors.muted}>
          location on shift.
        </Txt>
      </View>
      <Card style={{ gap: space.lg }}>
        <Point icon="map-outline" tone="mint" title="Dispatch sees the fleet" text="While you are on duty, dispatch sees where you are to plan the next job." />
        <Point icon="person-outline" tone="lavender" title="Customers see you coming" text="On a job, the customer sees the ambulance on the map and when it will arrive." />
        <Point icon="moon-outline" tone="peach" title="Off duty means off" text="Nothing is shared when you are off duty or signed out." />
      </Card>
      {Platform.OS !== 'web' ? (
        <Banner
          tone="info"
          message={`When your phone asks, choose “${always}”, so the map keeps updating with the screen off or another app open.`}
        />
      ) : null}
      {access === 'while-using' ? (
        <Banner tone="warning" message={`Location is only shared while the app is open. In Settings, set Location to “${always}”.`} />
      ) : null}
      {access === 'denied' ? <Banner message="Location is turned off for AAML Crew. Turn it on in Settings." /> : null}
      {access === 'always' ? <Banner tone="success" message="Location is on. Thank you." /> : null}
    </Screen>
  );
}
