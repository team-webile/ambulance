import { createElement } from 'react';
import { Text, View } from 'react-native';
import { FieldError } from '@/components/ui';
import { colors, radius, space, type } from '@/lib/theme';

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
    <View style={{ gap: space.xs }}>
      <Text style={type.label}>{label}</Text>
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
          minHeight: 48,
          border: `1px solid ${error ? colors.danger : colors.line}`,
          borderRadius: radius.md,
          padding: `0 ${space.md}px`,
          fontSize: 16,
          fontFamily: 'inherit',
          color: colors.ink,
          backgroundColor: colors.surface,
        },
      })}
      <FieldError message={error} />
    </View>
  );
}
