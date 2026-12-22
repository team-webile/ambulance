import { type ChangePasswordInput, changePasswordSchema } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Banner, Button, Header, Screen, TextField } from '@/components/ui';
import { api } from '@/lib/api';
import { applyApiErrors } from '@/lib/forms';

const FIELDS: { name: keyof ChangePasswordInput; label: string; autoComplete: 'current-password' | 'new-password' }[] = [
  { name: 'current_password', label: 'Current password', autoComplete: 'current-password' },
  { name: 'password', label: 'New password', autoComplete: 'new-password' },
  { name: 'password_confirmation', label: 'Confirm new password', autoComplete: 'new-password' },
];

export default function ChangePassword() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const { control, handleSubmit, setError, formState } = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: '', password: '', password_confirmation: '' },
  });

  const submit = handleSubmit(async (input) => {
    setFormError(null);
    try {
      await api.me.changePassword(input);
      setDone(true);
    } catch (error) {
      setFormError(applyApiErrors(error, setError, ['current_password', 'password', 'password_confirmation']));
    }
  });

  if (done) {
    return (
      <Screen header={<Header title="Password" />} footer={<Button label="Done" icon="checkmark" onPress={() => router.back()} />}>
        <Banner tone="success" message="Your password has been changed." />
      </Screen>
    );
  }

  return (
    <Screen
      header={<Header title="Change password" />}
      footer={<Button label="Change password" icon="lock-closed-outline" onPress={submit} loading={formState.isSubmitting} />}>
      <Banner message={formError} />
      {FIELDS.map(({ name, label, autoComplete }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <TextField
              label={label}
              icon="lock-closed-outline"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              secureTextEntry
              autoComplete={autoComplete}
            />
          )}
        />
      ))}
    </Screen>
  );
}
