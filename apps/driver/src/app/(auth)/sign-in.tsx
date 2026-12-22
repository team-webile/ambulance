import { loginSchema, type LoginInput } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { Banner, Button, IconCircle, Screen, TextField, Txt } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { applyApiErrors } from '@/lib/forms';
import { colors, radius, space } from '@/lib/theme';

export default function SignIn() {
  const { signIn } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const submit = handleSubmit(async ({ email, password }) => {
    setFormError(null);
    try {
      await signIn(email, password);
    } catch (error) {
      setFormError(applyApiErrors(error, setError, ['email', 'password']));
    }
  });

  return (
    <Screen footer={<Button label="Sign in" icon="arrow-forward" onPress={submit} loading={formState.isSubmitting} />}>
      <View style={{ gap: space.xl, paddingTop: space.xxxl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
          <View style={{ width: 52, height: 52, borderRadius: radius.md, backgroundColor: colors.brand, alignItems: 'center', justifyContent: 'center' }}>
            <Txt variant="title" color={colors.onInk}>
              +
            </Txt>
          </View>
          <View>
            <Txt variant="heading">AAML Crew</Txt>
            <Txt variant="small">For ambulance crews</Txt>
          </View>
        </View>
        <View>
          <Txt variant="display">Ready for</Txt>
          <Txt variant="display" color={colors.muted}>
            your shift?
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
          <IconCircle icon="shield-checkmark" tone="mint" size={32} />
          <Txt variant="small" style={{ flex: 1 }}>
            Sign in with the email and password dispatch gave you.
          </Txt>
        </View>
      </View>

      <Banner message={formError} />

      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <TextField
            label="Email"
            icon="mail-outline"
            placeholder="you@example.com"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
          />
        )}
      />
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <TextField
            label="Password"
            icon="lock-closed-outline"
            placeholder="Your password"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
            secureTextEntry
            autoComplete="current-password"
            textContentType="password"
            onSubmitEditing={() => void submit()}
          />
        )}
      />
      <Txt variant="small">Forgot your password? Ask dispatch to set a new one.</Txt>
    </Screen>
  );
}
