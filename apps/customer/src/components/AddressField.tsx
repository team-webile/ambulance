import type { Address, PlaceSuggestion } from '@aaml/shared';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';
import { FieldError } from '@/components/ui';
import { api } from '@/lib/api';
import { colors, radius, space, type } from '@/lib/theme';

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

  const inputStyle = {
    minHeight: 48,
    borderWidth: 1,
    borderColor: error ? colors.danger : colors.line,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    fontSize: 16,
    color: colors.ink,
    backgroundColor: colors.surface,
  } as const;

  return (
    <View style={{ gap: space.xs }}>
      <Text style={type.label}>{label}</Text>
      {value ? (
        <View style={[inputStyle, { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm }]}>
          <Text style={[type.body, { flex: 1 }]}>{value.address}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Change ${label.toLowerCase()}`} onPress={() => onChange(null)} hitSlop={8}>
            <Text style={{ color: colors.brand, fontWeight: '700' }}>Change</Text>
          </Pressable>
        </View>
      ) : (
        <>
          <TextInput
            value={text}
            onChangeText={setText}
            placeholder={placeholder ?? 'Start typing an address'}
            placeholderTextColor={colors.faint}
            accessibilityLabel={label}
            autoCorrect={false}
            style={inputStyle}
          />
          {suggestions.isFetching ? <ActivityIndicator color={colors.brand} style={{ alignSelf: 'flex-start' }} /> : null}
          {suggestions.data?.data.length ? (
            <View style={{ borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, backgroundColor: colors.surface, overflow: 'hidden' }}>
              {suggestions.data.data.map((suggestion, index) => (
                <Pressable
                  key={suggestion.place_id}
                  accessibilityRole="button"
                  onPress={() => void choose(suggestion)}
                  disabled={choosing !== null}
                  style={({ pressed }) => ({
                    padding: space.md,
                    borderTopWidth: index ? 1 : 0,
                    borderTopColor: colors.line,
                    backgroundColor: pressed ? colors.background : colors.surface,
                  })}>
                  <Text style={type.label}>{suggestion.title}</Text>
                  {suggestion.subtitle ? <Text style={type.small}>{suggestion.subtitle}</Text> : null}
                </Pressable>
              ))}
            </View>
          ) : search.length >= 2 && suggestions.isSuccess ? (
            <Text style={type.small}>No matching addresses.</Text>
          ) : null}
        </>
      )}
      <FieldError message={lookupError ?? error} />
    </View>
  );
}
