import type { CrewTracking, LatLng } from '@aaml/shared';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Txt } from '@/components/ui';
import { colors, radius } from '@/lib/theme';

export interface LiveMapProps {
  crews: CrewTracking[];
  pickup: LatLng;
  dropoff?: LatLng | null;
}

/** iOS (Apple Maps) and Android (Google Maps). The web version is LiveMap.web.tsx. */
export function LiveMap({ crews, pickup, dropoff }: LiveMapProps) {
  const map = useRef<MapView>(null);
  const fitted = useRef(false);
  const positioned = crews.filter((crew) => crew.position);

  useEffect(() => {
    if (fitted.current || !positioned.length) return;
    fitted.current = true;
    const points = [pickup, ...(dropoff ? [dropoff] : []), ...positioned.map((c) => c.position!)];
    map.current?.fitToCoordinates(
      points.map((p) => ({ latitude: p.lat, longitude: p.lng })),
      { edgePadding: { top: 60, right: 60, bottom: 60, left: 60 }, animated: true },
    );
  }, [positioned, pickup, dropoff]);

  return (
    <View style={{ height: 260, borderRadius: radius.lg, overflow: 'hidden' }}>
      <MapView
        ref={map}
        style={{ flex: 1 }}
        initialRegion={{ latitude: pickup.lat, longitude: pickup.lng, latitudeDelta: 0.06, longitudeDelta: 0.06 }}
        toolbarEnabled={false}>
        <Marker coordinate={{ latitude: pickup.lat, longitude: pickup.lng }} title="Pick up" pinColor={colors.brand} />
        {dropoff ? <Marker coordinate={{ latitude: dropoff.lat, longitude: dropoff.lng }} title="Drop off" pinColor={colors.ink} /> : null}
        {positioned.map((crew) => (
          <Marker
            key={crew.assignment_id}
            coordinate={{ latitude: crew.position!.lat, longitude: crew.position!.lng }}
            title={crew.call_sign}
            description={crew.status_label}
            anchor={{ x: 0.5, y: 0.5 }}>
            <View
              style={{
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: radius.pill,
                backgroundColor: colors.ink,
                borderWidth: 2,
                borderColor: colors.surface,
              }}>
              <Txt variant="caption" color={colors.onInk}>
                {crew.call_sign}
              </Txt>
            </View>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}
