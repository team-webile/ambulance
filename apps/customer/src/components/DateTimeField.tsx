import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Platform, Pressable, View } from 'react-native';
import { FieldError, inputBox, Txt } from '@/components/ui';
import { formatDateTime } from '@/lib/dates';
import { colors, space } from '@/lib/theme';

interface Props {
  label: string;
  value: string | undefined;
  onChange: (iso: string) => void;
  error?: string | undefined;
}

/**
 * iOS and Android date and time picker. The web version is DateTimeField.web.tsx.
 * Android has no combined picker, so it asks for the date first, then the time.
 */
export function DateTimeField({ label, value, onChange, error }: Props) {
  const [mode, setMode] = useState<'date' | 'time' | null>(null);
  const current = value ? new Date(value) : new Date();

  const handle = (event: DateTimePickerEvent, picked?: Date) => {
    if (event.type === 'dismissed' || !picked) {
      setMode(null);
      return;
    }
    onChange(picked.toISOString());
    setMode(Platform.OS === 'android' && mode === 'date' ? 'time' : Platform.OS === 'ios' ? mode : null);
  };

  return (
    <View style={{ gap: space.sm }}>
      <Txt variant="label">{label}</Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value ? formatDateTime(value) : 'not set'}`}
        onPress={() => setMode(mode ? null : 'date')}
        style={[inputBox, error ? { borderColor: colors.danger } : null]}>
        <Ionicons name="calendar-outline" size={20} color={colors.faint} />
        <Txt style={{ flex: 1 }} color={value ? colors.ink : colors.faint}>
          {value ? formatDateTime(value) : 'Choose date and time'}
        </Txt>
        <Ionicons name="chevron-down" size={18} color={colors.muted} />
      </Pressable>
      {mode ? (
        <DateTimePicker
          value={current}
          mode={Platform.OS === 'ios' ? 'datetime' : mode}
          display={Platform.OS === 'ios' ? 'inline' : 'default'}
          minimumDate={new Date()}
          minuteInterval={5}
          onChange={handle}
        />
      ) : null}
      <FieldError message={error} />
    </View>
  );
}
