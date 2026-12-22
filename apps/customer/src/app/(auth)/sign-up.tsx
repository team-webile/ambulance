import { registerSchema, type RegisterInput } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, type Path } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import { Banner, Button, Screen, Small, TextField } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { applyApiErrors } from '@/lib/forms';

const fields: { name: Path<RegisterInput>; label: string; props: TextInputProps; hint?: string }[] = [
  { name: 'name', label: 'Full name', props: { autoComplete: 'name', textContentType: 'name' } },
  { name: 'email', label: 'Email', props: { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', textContentType: 'emailAddress' } },
  { name: 'phone', label: 'Mobile number', props: { keyboardType: 'phone-pad', autoComplete: 'tel', textContentType: 'telephoneNumber' }, hint: 'We call this number about your bookings.' },
  { name: 'password', label: 'Password', props: { secureTextEntry: true, autoComplete: 'new-password', textContentType: 'newPassword' }, hint: 'At least 8 characters, with a letter and a number.' },
  { name: 'password_confirmation', label: 'Confirm password', props: { secureTextEntry: true, autoComplete: 'new-password', textContentType: 'newPassword' } },
];

export default function SignUp() {
  const { signUp } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', password_confirmation: '' },
  });

  const submit = handleSubmit(async (input) => {
    setFormError(null);
    try {
      await signUp(input);
    } catch (error) {
      setFormError(applyApiErrors(error, setError, fields.map((f) => f.name)));
    }
  });

  return (
    <Screen footer={<Button label="Create account" onPress={submit} loading={formState.isSubmitting} />}>
      <Banner message={formError} />
      {fields.map(({ name, label, props, hint }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <TextField
              label={label}
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              error={fieldState.error?.message}
              {...(hint ? { hint } : {})}
              {...props}
            />
          )}
        />
      ))}
      <Small>By creating an account you agree to AAML’s terms and privacy policy.</Small>
    </Screen>
  );
}
