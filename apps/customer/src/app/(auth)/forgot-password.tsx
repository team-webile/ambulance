import { forgotPasswordSchema } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Banner, Body, Button, Screen, TextField } from '@/components/ui';
import { api } from '@/lib/api';
import { applyApiErrors } from '@/lib/forms';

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
    <Screen footer={sent ? null : <Button label="Send reset link" onPress={submit} loading={formState.isSubmitting} />}>
      <Body muted>Enter the email you signed up with. We’ll send you a link to choose a new password.</Body>
      <Banner message={sent} tone="success" />
      <Banner message={formError} />
      {sent ? null : (
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField
              label="Email"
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
