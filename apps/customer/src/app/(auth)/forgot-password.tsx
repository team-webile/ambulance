import { forgotPasswordSchema } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View } from 'react-native';
import { Banner, Button, Header, Screen, TextField, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { applyApiErrors } from '@/lib/forms';
import { colors } from '@/lib/theme';

export default function ForgotPassword() {
  const [sent, setSent] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<{ email: string }>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const submit = handleSubmit(async ({ email }) => {
    setFormError(null);
    try {
      const result = await api.auth.forgotPassword(email);
      setSent(result.message);
    } catch (error) {
      setFormError(applyApiErrors(error, setError, ['email']));
    }
  });

  return (
    <Screen
      header={<Header title="Forgot password" />}
      footer={sent ? null : <Button label="Send reset link" icon="paper-plane-outline" onPress={submit} loading={formState.isSubmitting} />}>
      <View>
        <Txt variant="display">Reset your</Txt>
        <Txt variant="display" color={colors.muted}>
          password.
        </Txt>
      </View>
      <Txt color={colors.muted}>Enter the email you signed up with. We’ll send you a link to choose a new password.</Txt>
      <Banner message={sent} tone="success" />
      <Banner message={formError} />
      {sent ? null : (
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
              error={fieldState.error?.message}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
            />
          )}
        />
      )}
    </Screen>
  );
}
