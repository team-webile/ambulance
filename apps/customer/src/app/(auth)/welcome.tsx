import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Body, Button, Stack } from '@/components/ui';
import { colors, space } from '@/lib/theme';

export default function Welcome() {
  const router = useRouter();

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      <View style={{ flex: 1, padding: space.xl, justifyContent: 'space-between', width: '100%', maxWidth: 520, alignSelf: 'center' }}>
        <View style={{ flex: 1, justifyContent: 'center', gap: space.lg }}>
          <View
            style={{
              width: 64,
              height: 64,
              borderRadius: 16,
              backgroundColor: colors.brand,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text style={{ color: colors.surface, fontSize: 34, fontWeight: '800' }}>+</Text>
          </View>
          <Text style={{ fontSize: 34, fontWeight: '800', color: colors.ink, letterSpacing: -0.5 }}>AAML</Text>
          <Body muted>
            Book an ambulance for patient transport or medical cover at your event. We’ll confirm the price before you pay.
          </Body>
          <View style={{ backgroundColor: colors.brandSoft, borderRadius: 12, padding: space.md }}>
            <Text style={{ color: colors.brandDark, fontSize: 15, lineHeight: 21 }}>
              In a life-threatening emergency, call 911. This app is for planned transport and event cover.
            </Text>
          </View>
        </View>
        <Stack>
          <Button label="Create an account" onPress={() => router.push('/sign-up')} />
          <Button label="Sign in" variant="secondary" onPress={() => router.push('/sign-in')} />
        </Stack>
      </View>
    </SafeAreaView>
  );
}
