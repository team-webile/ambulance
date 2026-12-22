import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Brand } from '@/components/Brand';
import { EmergencyNote } from '@/components/EmergencyNote';
import { Button, Screen, Tile, Txt } from '@/components/ui';
import { colors, space } from '@/lib/theme';

export default function Welcome() {
  const router = useRouter();

  return (
    <Screen
      footer={
        <View style={{ gap: space.sm }}>
          <Button label="Create an account" icon="arrow-forward" onPress={() => router.push('/sign-up')} />
          <Button label="I already have an account" variant="secondary" onPress={() => router.push('/sign-in')} />
        </View>
      }>
      <View style={{ gap: space.xxl, paddingTop: space.xxl }}>
        <Brand />
        <View>
          <Txt variant="display">Ambulance care,</Txt>
          <Txt variant="display" color={colors.muted}>
            booked in minutes.
          </Txt>
        </View>
        <Txt color={colors.muted}>Patient transport or medical cover at your event. You see the price before you pay.</Txt>
      </View>
      <View style={{ flexDirection: 'row', gap: space.md }}>
        <Tile icon="medkit-outline" tone="peach" value="Transport" label="To or from hospital" />
        <Tile icon="people-outline" tone="lavender" value="Events" label="Crews on site" />
      </View>
      <EmergencyNote />
    </Screen>
  );
}
