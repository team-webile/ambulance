import { createElement } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { View } from 'react-native';
import { FieldError, inputBox, Txt } from '@/components/ui';
import { colors, fonts, space } from '@/lib/theme';

interface Props {
  label: string;
  value: string | undefined;
  onChange: (iso: string) => void;
  error?: string | undefined;
}

/** The browser's own date and time input. Its value is local time without a zone ("2026-01-06T14:30"). */
function toLocalInput(iso: string | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

export function DateTimeField({ label, value, onChange, error }: Props) {
  return (
    <View style={{ gap: space.sm }}>
      <Txt variant="label">{label}</Txt>
      <View style={[inputBox, error ? { borderColor: colors.danger } : null]}>
        <Ionicons name="calendar-outline" size={20} color={colors.faint} />
        {createElement('input', {
        type: 'datetime-local',
        'aria-label': label,
        value: toLocalInput(value),
        min: toLocalInput(new Date().toISOString()),
        step: 300,
        onChange: (event: { target: { value: string } }) => {
          if (event.target.value) onChange(new Date(event.target.value).toISOString());
        },
        style: {
          flex: 1,
          minHeight: 54,
          border: 'none',
          outline: 'none',
          padding: 0,
          fontSize: 16,
          fontFamily: fonts.regular,
          color: colors.ink,
          backgroundColor: 'transparent',
        },
        })}
      </View>
      <FieldError message={error} />
    </View>
  );
}
