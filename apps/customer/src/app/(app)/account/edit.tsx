import { type ProfileInput, profileSchema } from '@aaml/shared';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { TextInputProps } from 'react-native';
import { Banner, Button, Header, type IconName, Screen, TextField } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { applyApiErrors } from '@/lib/forms';

const FIELDS: { name: keyof ProfileInput; label: string; icon: IconName; input: TextInputProps }[] = [
  { name: 'name', label: 'Full name', icon: 'person-outline', input: { autoComplete: 'name', textContentType: 'name' } },
  {
    name: 'email',
    label: 'Email',
    icon: 'mail-outline',
    input: { autoComplete: 'email', keyboardType: 'email-address', autoCapitalize: 'none', textContentType: 'emailAddress' },
  },
  { name: 'phone', label: 'Phone', icon: 'call-outline', input: { autoComplete: 'tel', keyboardType: 'phone-pad', textContentType: 'telephoneNumber' } },
];

export default function EditProfile() {
  const router = useRouter();
  const { user, setUser } = useAuth();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' },
  });

  const submit = handleSubmit(async (input) => {
    setFormError(null);
    try {
      setUser(await api.me.update(input));
      router.back();
    } catch (error) {
      setFormError(applyApiErrors(error, setError, ['name', 'email', 'phone']));
    }
  });

  return (
    <Screen header={<Header title="Your details" />} footer={<Button label="Save" icon="checkmark" onPress={submit} loading={formState.isSubmitting} />}>
      <Banner message={formError} />
      {FIELDS.map(({ name, label, icon, input }) => (
        <Controller
          key={name}
          control={control}
          name={name}
          render={({ field, fieldState }) => (
            <TextField label={label} icon={icon} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} {...input} />
          )}
        />
      ))}
    </Screen>
  );
}
