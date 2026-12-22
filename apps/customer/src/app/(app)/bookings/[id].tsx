import { ApiError, formatMiles, formatUsd, type CrewSummary, type CrewTracking } from '@aaml/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { bookingTitle } from '@/components/BookingCard';
import { BookingRoute } from '@/components/BookingRoute';
import { LiveMap } from '@/components/LiveMap';
import { StatusBadge } from '@/components/StatusBadge';
import { Avatar, Banner, Button, Card, IconCircle, type IconName, Header, Loading, Pill, Row, Screen, SectionTitle, Txt } from '@/components/ui';
import { api } from '@/lib/api';
import { checkoutPlatform, openCheckout } from '@/lib/checkout';
import { confirm } from '@/lib/confirm';
import { dayLabel, formatDateTime, timeLabel } from '@/lib/dates';
import { colors, space, type Tone } from '@/lib/theme';
import { etaLabel, useCrewTracking } from '@/lib/tracking';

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

function Fact({ icon, tone, label, value }: { icon: IconName; tone: Tone; label: string; value: string }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', gap: space.sm }}>
      <IconCircle icon={icon} tone={tone} size={52} />
      <Txt variant="bodyStrong" style={{ textAlign: 'center' }}>
        {value}
      </Txt>
      <Txt variant="small" style={{ textAlign: 'center', marginTop: -space.sm }}>
        {label}
      </Txt>
    </View>
  );
}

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
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (confirming && status === 'quoted') return 2000;
      // Crew progress, until live tracking and push notifications arrive.
      return status === 'assigned' || status === 'in_progress' ? 30000 : false;
    },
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

  const status = booking.data?.status;
  const tracking = useCrewTracking(Number(id), status === 'assigned' || status === 'in_progress');

  const cancel = useMutation({
    mutationFn: () => api.bookings.cancel(Number(id)),
    onSuccess: async (updated) => {
      queryClient.setQueryData(['booking', updated.id], updated);
      await queryClient.invalidateQueries({ queryKey: ['bookings'] });
    },
    onError: (e) => setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.'),
  });

  if (booking.isPending) {
    return (
      <Screen header={<Header title="Booking" />}>
        <Loading />
      </Screen>
    );
  }
  if (booking.isError) {
    return (
      <Screen header={<Header title="Booking" />}>
        <Banner message={booking.error instanceof ApiError && booking.error.status === 404 ? 'Booking not found.' : "We couldn't load this booking."} />
      </Screen>
    );
  }

  const b = booking.data;

  async function askToCancel() {
    setError(null);
    const ok = await confirm('Cancel this booking?', 'AAML will stop working on your request.', 'Cancel booking');
    if (ok) cancel.mutate();
  }

  const waitingForStripe = confirming && b.status === 'quoted';
  const cancelButton = b.can_cancel ? (
    <Button label="Cancel booking" variant={b.can_pay ? 'secondary' : 'danger'} loading={cancel.isPending} onPress={() => void askToCancel()} />
  ) : null;
  const footer =
    b.can_pay && b.quote && !waitingForStripe ? (
      <View style={{ gap: space.sm }}>
        <Button
          label={`Pay ${formatUsd(b.quote.amount_cents)}`}
          icon="card-outline"
          loading={pay.isPending}
          onPress={() => {
            setError(null);
            pay.mutate();
          }}
        />
        {cancelButton}
      </View>
    ) : waitingForStripe ? null : (
      cancelButton
    );

  return (
    <Screen header={<Header title={b.reference} />} footer={footer} onRefresh={() => void booking.refetch()} refreshing={booking.isRefetching}>
      <Card dark style={{ gap: space.lg }}>
        <StatusBadge status={b.status} label={b.status_label} onDark />
        <View>
          <Txt variant="title" color={colors.onInk}>
            {bookingTitle(b)}
          </Txt>
          <Txt color={colors.onInkMuted}>
            {dayLabel(b.starts_at)} at {timeLabel(b.starts_at)}
            {b.ends_at ? ` to ${timeLabel(b.ends_at)}` : ''}
          </Txt>
        </View>
        {b.quote ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <View>
              <Txt variant="small" color={colors.onInkMuted}>
                {b.payment?.status === 'paid' ? 'Paid' : b.payment?.status === 'refunded' ? 'Refunded' : 'Price'}
              </Txt>
              <Txt variant="display" color={colors.onInk}>
                {formatUsd(b.quote.amount_cents)}
              </Txt>
            </View>
            {b.can_pay ? <Pill label="Waiting for payment" background="rgba(255,255,255,0.12)" color={colors.onInk} /> : null}
          </View>
        ) : null}
      </Card>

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
      {b.status === 'quoted' && b.quote?.expired ? (
        <Banner tone="warning" message="This quote has expired. AAML will send you a new price, or you can contact us." />
      ) : null}
      {returnedUnpaid && b.status === 'quoted' && !waitingForStripe ? (
        <Banner tone="info" message="Payment not completed. You have not been charged." />
      ) : null}
      {b.status === 'confirmed' && b.payment?.status === 'paid' ? (
        <Banner tone="success" message="Paid. Your booking is confirmed and AAML is assigning a crew." />
      ) : null}

      {b.status === 'requested' ? (
        <Banner tone="warning" message="We're reviewing your request and will send you a price shortly." />
      ) : null}
      {b.status === 'declined' ? (
        <Banner message={`AAML can't take this booking${b.decline_reason ? `: ${b.decline_reason}` : '.'}`} />
      ) : null}
      {b.status === 'cancelled' && b.cancel_reason ? <Banner tone="info" message={`Cancelled: ${b.cancel_reason}`} /> : null}

      {b.quote && (b.quote.note || b.can_pay || b.payment) ? (
        <Card>
          <SectionTitle title="Your quote" />
          {b.quote.note ? <Txt>{b.quote.note}</Txt> : null}
          {b.payment?.status === 'paid' && b.payment.paid_at ? <Txt variant="small">Paid {formatDateTime(b.payment.paid_at)}</Txt> : null}
          {b.payment?.status === 'refunded' ? (
            <Txt variant="small">
              Refunded{b.payment.refunded_at ? ` ${formatDateTime(b.payment.refunded_at)}` : ''}. It can take 5 to 10 business days to show on
              your card.
            </Txt>
          ) : null}
          {b.can_pay && b.quote.expires_at ? <Txt variant="small">Valid until {formatDateTime(b.quote.expires_at)}.</Txt> : null}
          {b.can_pay ? <Txt variant="small">Pay securely by card through Stripe. AAML never sees your card details.</Txt> : null}
        </Card>
      ) : null}

      {b.crew?.length ? (
        <Card>
          <SectionTitle
            title={b.crew.length === 1 ? 'Your crew' : 'Your crews'}
            action={
              tracking.crews.some((crew) => crew.position) ? (
                <Pill
                  label={tracking.live ? 'Live' : 'Updating'}
                  dot
                  color={tracking.live ? colors.success : colors.muted}
                  background={tracking.live ? colors.successSoft : colors.surfaceMuted}
                />
              ) : undefined
            }
          />
          {tracking.crews.some((crew) => crew.position) ? (
            <LiveMap crews={tracking.crews} pickup={b.pickup} dropoff={b.dropoff} />
          ) : null}
          {(tracking.crews.length ? tracking.crews : b.crew).map((crew: CrewSummary & { eta?: CrewTracking['eta'] }) => {
            const eta = crew.eta ?? null;
            return (
              <View key={crew.call_sign} style={{ flexDirection: 'row', alignItems: 'center', gap: space.md }}>
                <Avatar name={crew.driver_name} size={44} tone="mint" />
                <View style={{ flex: 1 }}>
                  <Txt variant="bodyStrong">{crew.driver_name}</Txt>
                  <Txt variant="small">
                    {eta
                      ? `${etaLabel(eta)} to ${eta.target === 'pickup' ? (b.type === 'event' ? 'the venue' : 'pick-up') : 'drop-off'}`
                      : `Ambulance ${crew.call_sign}`}
                  </Txt>
                </View>
                <Pill
                  label={crew.status_label}
                  dot
                  color={crew.status === 'completed' ? colors.muted : colors.success}
                  background={crew.status === 'completed' ? colors.surfaceMuted : colors.successSoft}
                />
              </View>
            );
          })}
        </Card>
      ) : null}

      <Card>
        <SectionTitle title={b.type === 'event' ? 'Location' : 'Route'} />
        <BookingRoute booking={b} />
      </Card>

      {b.distance_m || b.type === 'event' ? (
        <View style={{ flexDirection: 'row', gap: space.md }}>
          {b.distance_m ? <Fact icon="navigate-outline" tone="mint" label="Distance" value={formatMiles(b.distance_m)} /> : null}
          {b.type === 'event' ? (
            <>
              <Fact icon="car-outline" tone="peach" label="Ambulances" value={String(b.ambulance_count)} />
              {b.event?.expected_attendees ? (
                <Fact icon="people-outline" tone="lavender" label="Guests" value={String(b.event.expected_attendees)} />
              ) : null}
            </>
          ) : null}
        </View>
      ) : null}

      <Card>
        <SectionTitle title="Details" />
        <Row label={b.type === 'event' ? 'Starts' : 'Pick-up time'} value={formatDateTime(b.starts_at)} />
        {b.ends_at ? <Row label="Ends" value={formatDateTime(b.ends_at)} /> : null}
        {b.event?.category ? <Row label="Event type" value={b.event.category.name} /> : null}
        {b.type === 'personal' && b.patient?.name ? (
          <Row label="Patient" value={[b.patient.name, b.patient.phone].filter(Boolean).join(', ')} />
        ) : null}
        {b.addons?.length ? <Row label="Extra needs" value={b.addons.map((a) => a.name).join(', ')} /> : null}
        {b.notes ? <Row label="Notes" value={b.notes} /> : null}
      </Card>

      {b.history?.length ? (
        <Card>
          <SectionTitle title="Timeline" />
          {b.history.map((entry, index) => {
            const latest = index === b.history!.length - 1;
            return (
              <View key={`${entry.status}-${index}`} style={{ flexDirection: 'row', gap: space.md, alignItems: 'center' }}>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: latest ? colors.brand : colors.line }} />
                <Txt variant={latest ? 'bodyStrong' : 'body'} style={{ flex: 1 }}>
                  {statusNames[entry.status] ?? entry.status}
                </Txt>
                <Txt variant="small">{formatDateTime(entry.at)}</Txt>
              </View>
            );
          })}
        </Card>
      ) : null}
    </Screen>
  );
}
