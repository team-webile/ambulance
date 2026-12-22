import { bookingRequestSchema, formatMiles, type Address, type BookingType } from '@aaml/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { View } from 'react-native';
import { AddressField } from '@/components/AddressField';
import { DateTimeField } from '@/components/DateTimeField';
import { Banner, Button, Card, Chip, FieldError, Header, Screen, SectionTitle, Segmented, TextField, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { nextSlot } from '@/lib/dates';
import { registerForPush } from '@/lib/push';
import { applyApiErrors } from '@/lib/forms';
import { space } from '@/lib/theme';

// One flat form for both booking types. On submit it is turned into the API payload and
// checked with the shared schema, so the rules match the API's.
interface FormValues {
  type: BookingType;
  pickup: Address | null;
  destination: 'hospital' | 'address';
  hospital_id: number | null;
  dropoff: Address | null;
  starts_at: string;
  ends_at: string;
  ambulance_count: string;
  event_category_id: number | null;
  event_name: string;
  expected_attendees: string;
  patient_name: string;
  patient_phone: string;
  notes: string;
  addons: number[];
}

const fieldNames = [
  'type', 'pickup', 'hospital_id', 'dropoff', 'starts_at', 'ends_at', 'ambulance_count', 'event_category_id',
  'event_name', 'expected_attendees', 'patient_name', 'patient_phone', 'notes', 'addons',
] as const;

function defaults(type: BookingType): FormValues {
  const start = nextSlot();
  return {
    type,
    pickup: null,
    destination: 'hospital',
    hospital_id: null,
    dropoff: null,
    starts_at: start.toISOString(),
    ends_at: new Date(start.getTime() + 4 * 3_600_000).toISOString(),
    ambulance_count: '1',
    event_category_id: null,
    event_name: '',
    expected_attendees: '',
    patient_name: '',
    patient_phone: '',
    notes: '',
    addons: [],
  };
}

function toPayload(v: FormValues) {
  const optional = (value: string) => (value.trim() ? value.trim() : undefined);
  const common = {
    pickup: v.pickup ?? undefined,
    starts_at: v.starts_at,
    notes: optional(v.notes),
    addons: v.addons.map((id) => ({ id })),
  };

  if (v.type === 'personal') {
    return {
      ...common,
      type: 'personal' as const,
      hospital_id: v.destination === 'hospital' ? v.hospital_id : null,
      dropoff: v.destination === 'address' ? v.dropoff : null,
      patient_name: optional(v.patient_name),
      patient_phone: optional(v.patient_phone),
    };
  }

  return {
    ...common,
    type: 'event' as const,
    ends_at: v.ends_at,
    ambulance_count: Number(v.ambulance_count),
    event_category_id: v.event_category_id ?? undefined,
    event_name: v.event_name,
    expected_attendees: v.expected_attendees ? Number(v.expected_attendees) : undefined,
  };
}

export default function Book() {
  const router = useRouter();
  const params = useLocalSearchParams<{ type?: string }>();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);
  const { control, handleSubmit, setError, clearErrors, formState } = useForm<FormValues>({ defaultValues: defaults(params.type === 'event' ? 'event' : 'personal') });
  const [type, destination, pickup, dropoff, hospitalId] = useWatch({
    control,
    name: ['type', 'destination', 'pickup', 'dropoff', 'hospital_id'],
  });

  const hospitals = useQuery({ queryKey: ['lists', 'hospitals'], queryFn: api.lists.hospitals, staleTime: 3_600_000 });
  const categories = useQuery({ queryKey: ['lists', 'event-categories'], queryFn: api.lists.eventCategories, staleTime: 3_600_000 });
  const addons = useQuery({ queryKey: ['lists', 'addons'], queryFn: api.lists.addons, staleTime: 3_600_000 });

  const hospital = hospitals.data?.data.find((h) => h.id === hospitalId);
  const to = type === 'personal' ? (destination === 'hospital' ? hospital : dropoff) : null;
  const estimate = useQuery({
    queryKey: ['estimate', pickup?.lat, pickup?.lng, to?.lat, to?.lng],
    queryFn: () => api.places.estimate(pickup!, to!),
    enabled: Boolean(pickup && to),
    staleTime: Infinity,
  });

  const create = useMutation({
    mutationFn: api.bookings.create,
    onSuccess: async (booking) => {
      // Now there is something to hear about: ask once for notifications (quote ready, crew on the way).
      registerForPush(true).catch(() => undefined);
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
      router.replace({ pathname: '/bookings/[id]', params: { id: booking.id } });
    },
  });

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    clearErrors();

    const parsed = bookingRequestSchema.safeParse(toPayload(values));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = fieldNames.find((name) => name === issue.path[0]);
        // The destination check reports on "dropoff"; show it under whichever choice is active.
        const target = field === 'dropoff' && values.destination === 'hospital' ? 'hospital_id' : field;
        // Zod's own messages ("Invalid input: ...") mean a value is missing; replace them with plain words.
        const message = !issue.message.startsWith('Invalid')
          ? issue.message
          : target === 'pickup' || target === 'dropoff'
            ? 'Search for an address and choose one from the list.'
            : 'This is required.';
        if (target) setError(target, { message });
      }
      setFormError('Please check the highlighted fields.');
      return;
    }

    try {
      await create.mutateAsync(parsed.data);
    } catch (error) {
      setFormError(applyApiErrors(error, setError, fieldNames));
    }
  });

  return (
    <Screen
      header={<Header title="Book an ambulance" />}
      footer={<Button label="Request a quote" icon="arrow-forward" onPress={submit} loading={formState.isSubmitting} />}>
      <Controller
        control={control}
        name="type"
        render={({ field }) => (
          <Segmented
            options={[
              { value: 'personal', label: 'Patient transport' },
              { value: 'event', label: 'Event cover' },
            ]}
            value={field.value}
            onChange={field.onChange}
          />
        )}
      />

      <Card>
        <SectionTitle title={type === 'personal' ? 'Journey' : 'Event location'} />
        <Controller
          control={control}
          name="pickup"
          render={({ field, fieldState }) => (
            <AddressField
              label={type === 'personal' ? 'Pick up from' : 'Venue address'}
              placeholder="Search for an address"
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />

        {type === 'personal' ? (
          <>
            <Controller
              control={control}
              name="destination"
              render={({ field }) => (
                <Segmented
                  options={[
                    { value: 'hospital', label: 'To a hospital' },
                    { value: 'address', label: 'To an address' },
                  ]}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            {destination === 'hospital' ? (
              <Controller
                control={control}
                name="hospital_id"
                render={({ field, fieldState }) => (
                  <View style={{ gap: space.sm }}>
                    {hospitals.data?.data.length === 0 ? (
                      <Txt variant="small">No hospitals are listed yet. Choose “To an address” instead.</Txt>
                    ) : null}
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                      {hospitals.data?.data.map((h) => (
                        <Chip key={h.id} label={h.name} selected={field.value === h.id} onPress={() => field.onChange(h.id)} />
                      ))}
                    </View>
                    {hospital ? <Txt variant="small">{hospital.address}</Txt> : null}
                    <FieldError message={fieldState.error?.message} />
                  </View>
                )}
              />
            ) : (
              <Controller
                control={control}
                name="dropoff"
                render={({ field, fieldState }) => (
                  <AddressField
                    label="Drop off at"
                    placeholder="Search for an address"
                    value={field.value}
                    onChange={field.onChange}
                    error={fieldState.error?.message}
                  />
                )}
              />
            )}
            {estimate.data?.distance_m ? (
              <Txt variant="small">
                About {formatMiles(estimate.data.distance_m)}
                {estimate.data.duration_s ? `, ${Math.round(estimate.data.duration_s / 60)} min drive` : ''}
              </Txt>
            ) : null}
          </>
        ) : null}
      </Card>

      <Card>
        <SectionTitle title="When" />
        <Controller
          control={control}
          name="starts_at"
          render={({ field, fieldState }) => (
            <DateTimeField
              label={type === 'personal' ? 'Pick-up time' : 'Cover starts'}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error?.message}
            />
          )}
        />
        {type === 'event' ? (
          <Controller
            control={control}
            name="ends_at"
            render={({ field, fieldState }) => (
              <DateTimeField label="Cover ends" value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
            )}
          />
        ) : null}
      </Card>

      {type === 'personal' ? (
        <Card>
          <SectionTitle title="Patient" />
          <Txt variant="small">Leave blank if the patient is you.</Txt>
          <Controller
            control={control}
            name="patient_name"
            render={({ field, fieldState }) => (
              <TextField label="Patient name" icon="person-outline" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
            )}
          />
          <Controller
            control={control}
            name="patient_phone"
            render={({ field, fieldState }) => (
              <TextField
                label="Patient phone"
                icon="call-outline"
                value={field.value}
                onChangeText={field.onChange}
                error={fieldState.error?.message}
                keyboardType="phone-pad"
              />
            )}
          />
        </Card>
      ) : (
        <Card>
          <SectionTitle title="Event" />
          <Controller
            control={control}
            name="event_name"
            render={({ field, fieldState }) => (
              <TextField label="Event name" icon="sparkles-outline" value={field.value} onChangeText={field.onChange} error={fieldState.error?.message} />
            )}
          />
          <Controller
            control={control}
            name="event_category_id"
            render={({ field, fieldState }) => (
              <View style={{ gap: space.sm }}>
                <Txt variant="label">Type of event</Txt>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                  {categories.data?.data.map((c) => (
                    <Chip key={c.id} label={c.name} selected={field.value === c.id} onPress={() => field.onChange(c.id)} />
                  ))}
                </View>
                <FieldError message={fieldState.error?.message} />
              </View>
            )}
          />
          <View style={{ flexDirection: 'row', gap: space.md }}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="ambulance_count"
                render={({ field, fieldState }) => (
                  <TextField
                    label="Ambulances"
                    value={field.value}
                    onChangeText={(text) => field.onChange(text.replace(/\D/g, ''))}
                    error={fieldState.error?.message}
                    keyboardType="number-pad"
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="expected_attendees"
                render={({ field, fieldState }) => (
                  <TextField
                    label="Expected guests"
                    value={field.value}
                    onChangeText={(text) => field.onChange(text.replace(/\D/g, ''))}
                    error={fieldState.error?.message}
                    keyboardType="number-pad"
                    placeholder="Optional"
                  />
                )}
              />
            </View>
          </View>
        </Card>
      )}

      {addons.data?.data.length ? (
        <Card>
          <SectionTitle title="Extra needs" />
          <Controller
            control={control}
            name="addons"
            render={({ field }) => (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: space.sm }}>
                {addons.data.data.map((addon) => {
                  const selected = field.value.includes(addon.id);
                  return (
                    <Chip
                      key={addon.id}
                      label={addon.name}
                      selected={selected}
                      onPress={() => field.onChange(selected ? field.value.filter((id) => id !== addon.id) : [...field.value, addon.id])}
                    />
                  );
                })}
              </View>
            )}
          />
        </Card>
      ) : null}

      <Controller
        control={control}
        name="notes"
        render={({ field, fieldState }) => (
          <TextField
            label="Anything else we should know?"
            value={field.value}
            onChangeText={field.onChange}
            error={fieldState.error?.message}
            multiline
            placeholder="Mobility needs, stairs, access codes"
          />
        )}
      />

      <Banner message={formError} />
      <Txt variant="small">You won’t be charged now. AAML reviews your request and sends you a price to confirm.</Txt>
    </Screen>
  );
}
