import { zodResolver } from '@hookform/resolvers/zod';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { Banner, Button, Header, Screen, TextField, Txt } from '@/components/ui';
import { View } from 'react-native';
import { colors } from '@/lib/theme';
import { api } from '@/lib/api';
import { applyApiErrors } from '@/lib/forms';

const schema = z
  .object({
    password: z.string().min(8, 'Use at least 8 characters.').regex(/[A-Za-z]/, 'Include a letter.').regex(/\d/, 'Include a number.'),
    password_confirmation: z.string(),
  })
  .refine((d) => d.password === d.password_confirmation, { message: 'Passwords do not match.', path: ['password_confirmation'] });

export default function ResetPassword() {
  const router = useRouter();
  const { token = '', email = '' } = useLocalSearchParams<{ token?: string; email?: string }>();
  const [done, setDone] = useState(false);
  const [formError, setFormError] = useState<string | null>(token ? null : 'This reset link is incomplete. Please request a new one.');
  const { control, handleSubmit, setError, formState } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', password_confirmation: '' },
  });

  const submit = handleSubmit(async (input) => {
    setFormError(null);
    try {
      await api.auth.resetPassword({ token, email, ...input });
      setDone(true);
    } catch (error) {
      setFormError(applyApiErrors(error, setError, ['password', 'password_confirmation']));
    }
  });

  if (done) {
    return (
      <Screen header={<Header title="Reset password" back={false} />} footer={<Button label="Go to sign in" icon="arrow-forward" onPress={() => router.replace('/sign-in')} />}>
        <Banner tone="success" message="Your password has been changed. Sign in with your new password." />
      </Screen>
    );
  }

  return (
    <Screen
      header={<Header title="Reset password" back={false} />}
      footer={<Button label="Save new password" icon="checkmark" onPress={submit} loading={formState.isSubmitting} disabled={!token} />}>
      <View>
        <Txt variant="display">Choose a new</Txt>
        <Txt variant="display" color={colors.muted}>
          password.
        </Txt>
      </View>
      <Banner message={formError} />
      {(['password', 'password_confirmation'] as const).map((name) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <TextField
              label={name === 'password' ? 'New password' : 'Confirm new password'}
              icon="lock-closed-outline"
              value={field.value}
              onChangeText={field.onChange}
              error={fieldState.error?.message}
              secureTextEntry
              autoComplete="new-password"
            />
          )}
        />
      ))}
    </Screen>
  );
}
