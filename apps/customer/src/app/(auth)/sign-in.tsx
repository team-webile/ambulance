import { loginSchema, type LoginInput } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { Banner, Button, Header, Screen, TextAction, TextField, Txt } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { applyApiErrors } from '@/lib/forms';
import { colors, space } from '@/lib/theme';

export default function SignIn() {
  const router = useRouter();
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
    <Screen header={<Header title="Sign in" />} footer={<Button label="Sign in" icon="arrow-forward" onPress={submit} loading={formState.isSubmitting} />}>
      <View>
        <Txt variant="display">Welcome</Txt>
        <Txt variant="display" color={colors.muted}>
          back.
        </Txt>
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
      <View style={{ alignItems: 'flex-start', marginTop: -space.xs }}>
        <TextAction label="Forgot your password?" onPress={() => router.push('/forgot-password')} />
      </View>
    </Screen>
  );
}
