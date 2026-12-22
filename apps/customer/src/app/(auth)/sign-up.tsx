import { registerSchema, type RegisterInput } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, type Path } from 'react-hook-form';
import { View, type TextInputProps } from 'react-native';
import { Banner, Button, Header, type IconName, Screen, TextField, Txt } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { applyApiErrors } from '@/lib/forms';
import { colors } from '@/lib/theme';

const fields: { name: Path<RegisterInput>; label: string; icon: IconName; props: TextInputProps; hint?: string }[] = [
  { name: 'name', label: 'Full name', icon: 'person-outline', props: { autoComplete: 'name', textContentType: 'name' } },
  { name: 'email', label: 'Email', icon: 'mail-outline', props: { keyboardType: 'email-address', autoCapitalize: 'none', autoComplete: 'email', textContentType: 'emailAddress' } },
  { name: 'phone', label: 'Mobile number', icon: 'call-outline', props: { keyboardType: 'phone-pad', autoComplete: 'tel', textContentType: 'telephoneNumber' }, hint: 'We call this number about your bookings.' },
  { name: 'password', label: 'Password', icon: 'lock-closed-outline', props: { secureTextEntry: true, autoComplete: 'new-password', textContentType: 'newPassword' }, hint: 'At least 8 characters, with a letter and a number.' },
  { name: 'password_confirmation', label: 'Confirm password', icon: 'lock-closed-outline', props: { secureTextEntry: true, autoComplete: 'new-password', textContentType: 'newPassword' } },
];

export default function SignUp() {
  const router = useRouter();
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
    <Screen header={<Header title="Create account" />} footer={<Button label="Create account" icon="arrow-forward" onPress={submit} loading={formState.isSubmitting} />}>
      <View>
        <Txt variant="display">Let’s get</Txt>
        <Txt variant="display" color={colors.muted}>
          you set up.
        </Txt>
      </View>
      <Banner message={formError} />
      {fields.map(({ name, label, icon, props, hint }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <TextField
              label={label}
              icon={icon}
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
      <Txt variant="small">
        By creating an account you agree to AAML’s{' '}
        <Txt variant="small" color={colors.ink} style={{ textDecorationLine: 'underline' }} accessibilityRole="link" onPress={() => router.push('/legal/terms')}>
          terms of service
        </Txt>{' '}
        and{' '}
        <Txt variant="small" color={colors.ink} style={{ textDecorationLine: 'underline' }} accessibilityRole="link" onPress={() => router.push('/legal/privacy')}>
          privacy policy
        </Txt>
        .
      </Txt>
    </Screen>
  );
}
