import { ApiError, formatMiles, formatUsd } from '@aaml/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { Banner, Body, Button, Card, Heading, Loading, Row, Screen, Small, Stack as Column } from '@/components/ui';
import { api } from '@/lib/api';
import { checkoutPlatform, openCheckout } from '@/lib/checkout';
import { confirm } from '@/lib/confirm';
import { formatDateTime } from '@/lib/dates';
import { colors, space, type } from '@/lib/theme';

const statusNames: Record<string, string> = {
  requested: 'Request sent',
  quoted: 'Quote sent',
  confirmed: 'Paid and confirmed',
  assigned: 'Crew assigned',
  in_progress: 'Under way',
  completed: 'Completed',
  declined: 'Declined',
  cancelled: 'Cancelled',
};

export default function BookingDetail() {
  const { id, checkout } = useLocalSearchParams<{ id: string; checkout?: string }>();
  const queryClient = useQueryClient();
  const [error, setError] = useState<string | null>(null);
  // After Checkout, the booking stays "quoted" until Stripe's webhook reaches the API. Poll until then.
  const [confirming, setConfirming] = useState(checkout === 'success');
  const [slow, setSlow] = useState(false);
  const [returnedUnpaid, setReturnedUnpaid] = useState(checkout === 'cancelled');
  const booking = useQuery({
    queryKey: ['booking', Number(id)],
    queryFn: () => api.bookings.get(Number(id)),
    refetchInterval: (query) => (confirming && query.state.data?.status === 'quoted' ? 2000 : false),
  });

  useEffect(() => {
    if (!confirming) return;
    const timer = setTimeout(() => setSlow(true), 30_000);
    return () => clearTimeout(timer);
  }, [confirming]);

  const pay = useMutation({
    mutationFn: async () => {
      const { url } = await api.bookings.checkout(Number(id), checkoutPlatform);
      return openCheckout(url);
    },
    onSuccess: async (result) => {
      if (result === 'redirected') return;
      setReturnedUnpaid(result === 'cancelled');
      setConfirming(result === 'success');
      await booking.refetch();
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : 'We could not open the payment page. Please try again.'),
  });

  const cancel = useMutation({
    mutationFn: () => api.bookings.cancel(Number(id)),
    onSuccess: async (updated) => {
      queryClient.setQueryData(['booking', updated.id], updated);
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.'),
  });

  if (booking.isPending) return <Loading />;
  if (booking.isError) {
    return (
      <Screen>
        <Banner message={booking.error instanceof ApiError && booking.error.status === 404 ? 'Booking not found.' : "We couldn't load this booking."} />
      </Screen>
    );
  }

  const b = booking.data;
  const destination = b.hospital?.name ?? b.dropoff?.address;

  async function askToCancel() {
    setError(null);
    const ok = await confirm('Cancel this booking?', 'AAML will stop working on your request.', 'Cancel booking');
    if (ok) cancel.mutate();
  }

  const waitingForStripe = confirming && b.status === 'quoted';
  const cancelButton = b.can_cancel ? (
    <Button label="Cancel booking" variant={b.can_pay ? 'secondary' : 'danger'} loading={cancel.isPending} onPress={() => void askToCancel()} />
  ) : null;
  const footer = b.can_pay && b.quote && !waitingForStripe ? (
    <Column gap={space.sm}>
      <Button
        label={`Pay ${formatUsd(b.quote.amount_cents)}`}
        loading={pay.isPending}
        onPress={() => {
          setError(null);
          pay.mutate();
        }}
      />
      {cancelButton}
    </Column>
  ) : waitingForStripe ? null : cancelButton;

  return (
    <Screen footer={footer}>
      <Stack.Screen options={{ title: b.reference }} />

      <View style={{ gap: space.sm }}>
        <StatusBadge status={b.status} label={b.status_label} />
        <Text style={type.title}>{b.type === 'event' ? (b.event?.name ?? 'Event cover') : 'Patient transport'}</Text>
      </View>

      <Banner message={error} />

      {waitingForStripe ? (
        <Banner
          tone="info"
          message={
            slow
              ? 'Your payment is taking longer than usual to confirm. If you paid, this page updates by itself. You have not been charged twice.'
              : 'Confirming your payment...'
          }
        />
      ) : null}
      {returnedUnpaid && b.status === 'quoted' && !waitingForStripe ? (
        <Banner tone="info" message="Payment not completed. You have not been charged." />
      ) : null}
      {b.status === 'confirmed' && b.payment?.status === 'paid' ? (
        <Banner tone="success" message="Paid. Your booking is confirmed and AAML is assigning a crew." />
      ) : null}

      {b.status === 'requested' ? (
        <Banner tone="info" message="We're reviewing your request and will send you a price shortly." />
      ) : null}
      {b.status === 'declined' ? (
        <Banner message={`AAML can't take this booking${b.decline_reason ? `: ${b.decline_reason}` : '.'}`} />
      ) : null}
      {b.status === 'cancelled' && b.cancel_reason ? <Banner tone="info" message={`Cancelled: ${b.cancel_reason}`} /> : null}

      {b.quote ? (
        <Card style={{ borderColor: b.status === 'quoted' ? colors.brand : colors.line }}>
          <Small>Price</Small>
          <Text style={{ fontSize: 32, fontWeight: '800', color: colors.ink }}>{formatUsd(b.quote.amount_cents)}</Text>
          {b.quote.note ? <Body>{b.quote.note}</Body> : null}
          {b.payment?.status === 'paid' && b.payment.paid_at ? <Small>Paid {formatDateTime(b.payment.paid_at)}</Small> : null}
          {b.payment?.status === 'refunded' ? (
            <Small>
              Refunded{b.payment.refunded_at ? ` ${formatDateTime(b.payment.refunded_at)}` : ''}. It can take 5 to 10 business days to show on
              your card.
            </Small>
          ) : null}
          {b.can_pay ? <Small>Pay securely by card through Stripe. AAML never sees your card details.</Small> : null}
        </Card>
      ) : null}

      <Card>
        <Heading>Details</Heading>
        <Row label={b.type === 'event' ? 'Starts' : 'Pick-up time'} value={formatDateTime(b.starts_at)} />
        {b.ends_at ? <Row label="Ends" value={formatDateTime(b.ends_at)} /> : null}
        <Row label={b.type === 'event' ? 'Venue' : 'From'} value={b.pickup.address} />
        {destination ? <Row label="To" value={destination} /> : null}
        {b.distance_m ? <Row label="Distance" value={formatMiles(b.distance_m)} /> : null}
        {b.type === 'event' ? (
          <>
            <Row label="Ambulances" value={String(b.ambulance_count)} />
            {b.event?.category ? <Row label="Event type" value={b.event.category.name} /> : null}
            {b.event?.expected_attendees ? <Row label="Expected guests" value={String(b.event.expected_attendees)} /> : null}
          </>
        ) : b.patient?.name ? (
          <Row label="Patient" value={[b.patient.name, b.patient.phone].filter(Boolean).join(', ')} />
        ) : null}
        {b.addons?.length ? <Row label="Extra needs" value={b.addons.map((a) => a.name).join(', ')} /> : null}
        {b.notes ? <Row label="Notes" value={b.notes} /> : null}
      </Card>

      {b.history?.length ? (
        <Card>
          <Heading>Timeline</Heading>
          {b.history.map((entry, index) => (
            <View key={`${entry.status}-${index}`} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: index === b.history!.length - 1 ? colors.brand : colors.line }} />
              <Text style={[type.body, { flex: 1 }]}>{statusNames[entry.status] ?? entry.status}</Text>
              <Small>{formatDateTime(entry.at)}</Small>
            </View>
          ))}
        </Card>
      ) : null}

      <Small>Booking reference {b.reference}</Small>
    </Screen>
  );
}
