import Ionicons from '@expo/vector-icons/Ionicons';
import type { Address, PlaceSuggestion } from '@aaml/shared';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, TextInput, View } from 'react-native';
import { FieldError, inputBox, TextAction, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { colors, fonts, radius, shadow, space } from '@/lib/theme';

interface Props {
  label: string;
  placeholder?: string;
  value: Address | null | undefined;
  onChange: (address: Address | null) => void;
  error?: string | undefined;
}

function newSessionToken() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function useDebounced(value: string, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

/**
 * Address search through the AAML API (which calls Google), so the app never holds a Maps key.
 * One session token per search keeps Google billing it as a single lookup.
 */
export function AddressField({ label, placeholder, value, onChange, error }: Props) {
  const [text, setText] = useState('');
  const [choosing, setChoosing] = useState<string | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  // A new token after each chosen address starts a new billing session.
  const [sessionToken, setSessionToken] = useState(newSessionToken);
  const search = useDebounced(text.trim());

  const suggestions = useQuery({
    queryKey: ['places', search, sessionToken],
    queryFn: () => api.places.autocomplete(search, sessionToken),
    enabled: !value && search.length >= 2,
    staleTime: 60_000,
  });

  const choose = async (suggestion: PlaceSuggestion) => {
    setChoosing(suggestion.place_id);
    setLookupError(null);
    try {
      const place = await api.places.get(suggestion.place_id, sessionToken);
      onChange({ address: place.address, lat: place.lat, lng: place.lng });
      setText('');
      setSessionToken(newSessionToken());
    } catch {
      setLookupError('We could not load that address. Please try another.');
    } finally {
      setChoosing(null);
    }
  };

  const box = [inputBox, error ? { borderColor: colors.danger } : null];

  return (
    <View style={{ gap: space.sm }}>
      <Txt variant="label">{label}</Txt>
      {value ? (
        <View style={[box, { paddingVertical: space.md, gap: space.md }]}>
          <Ionicons name="location" size={20} color={colors.brand} />
          <Txt style={{ flex: 1 }}>{value.address}</Txt>
          <TextAction label="Change" onPress={() => onChange(null)} />
        </View>
      ) : (
        <>
          <View style={box}>
            <Ionicons name="search" size={20} color={colors.faint} />
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder={placeholder ?? 'Start typing an address'}
              placeholderTextColor={colors.faint}
              accessibilityLabel={label}
              autoCorrect={false}
              style={{ flex: 1, fontFamily: fonts.regular, fontSize: 16, color: colors.ink, paddingVertical: space.md }}
            />
            {suggestions.isFetching ? <ActivityIndicator color={colors.ink} /> : null}
          </View>
          {suggestions.data?.data.length ? (
            <View style={{ borderRadius: radius.md, backgroundColor: colors.surface, overflow: 'hidden', ...shadow.raised }}>
              {suggestions.data.data.map((suggestion, index) => (
                <Pressable
                  key={suggestion.place_id}
                  accessibilityRole="button"
                  onPress={() => void choose(suggestion)}
                  disabled={choosing !== null}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: space.md,
                    padding: space.lg,
                    borderTopWidth: index ? 1 : 0,
                    borderTopColor: colors.line,
                    backgroundColor: pressed ? colors.surfaceMuted : colors.surface,
                  })}>
                  {choosing === suggestion.place_id ? (
                    <ActivityIndicator color={colors.ink} />
                  ) : (
                    <Ionicons name="location-outline" size={20} color={colors.muted} />
                  )}
                  <View style={{ flex: 1 }}>
                    <Txt variant="label">{suggestion.title}</Txt>
                    {suggestion.subtitle ? <Txt variant="small">{suggestion.subtitle}</Txt> : null}
                  </View>
                </Pressable>
              ))}
            </View>
          ) : search.length >= 2 && suggestions.isSuccess ? (
            <Txt variant="small">No matching addresses.</Txt>
          ) : null}
        </>
      )}
      <FieldError message={lookupError ?? error} />
    </View>
  );
}
