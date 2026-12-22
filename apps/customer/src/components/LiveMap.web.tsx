import type { CrewTracking, LatLng } from '@aaml/shared';
import { createElement, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { IconCircle, Txt } from '@/components/ui';
import { colors, radius, space } from '@/lib/theme';

export interface LiveMapProps {
  crews: CrewTracking[];
  pickup: LatLng;
  dropoff?: LatLng | null;
}

/*
 * Google Maps JavaScript in the browser. Needs EXPO_PUBLIC_GOOGLE_MAPS_BROWSER_KEY, a browser key
 * restricted to the app's domain; without it the screen shows the crews as a list instead.
 */

const browserKey = process.env.EXPO_PUBLIC_GOOGLE_MAPS_BROWSER_KEY;

interface GMarker {
  setPosition(p: { lat: number; lng: number }): void;
  setMap(map: GMap | null): void;
}
interface GMap {
  fitBounds(bounds: GBounds, padding?: number): void;
}
interface GBounds {
  extend(p: { lat: number; lng: number }): void;
}
interface GMaps {
  Map: new (el: HTMLElement, options: object) => GMap;
  Marker: new (options: object) => GMarker;
  LatLngBounds: new () => GBounds;
  SymbolPath: { CIRCLE: number };
}

let loading: Promise<GMaps> | null = null;

function loadMaps(key: string): Promise<GMaps> {
  const existing = (window as unknown as { google?: { maps?: GMaps } }).google?.maps;
  if (existing) return Promise.resolve(existing);
  loading ??= new Promise((resolve, reject) => {
    const callback = '__aamlMapsReady';
    (window as unknown as Record<string, () => void>)[callback] = () =>
      resolve((window as unknown as { google: { maps: GMaps } }).google.maps);
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=${callback}&loading=async`;
    script.async = true;
    script.onerror = () => reject(new Error('Google Maps did not load.'));
    document.head.appendChild(script);
  });
  return loading;
}

export function LiveMap({ crews, pickup, dropoff }: LiveMapProps) {
  const element = useRef<HTMLDivElement | null>(null);
  const [maps, setMaps] = useState<{ api: GMaps; map: GMap } | null>(null);
  const [failed, setFailed] = useState(!browserKey);
  const pins = useRef(new Map<number, GMarker>());
  const fitted = useRef(false);

  useEffect(() => {
    if (!browserKey || !element.current) return;
    let cancelled = false;
    loadMaps(browserKey)
      .then((api) => {
        if (cancelled || !element.current) return;
        const map = new api.Map(element.current, {
          center: pickup,
          zoom: 13,
          disableDefaultUI: true,
          zoomControl: true,
        });
        new api.Marker({ map, position: pickup, label: { text: 'A', color: '#ffffff' }, title: 'Pick up' });
        if (dropoff) new api.Marker({ map, position: dropoff, label: { text: 'B', color: '#ffffff' }, title: 'Drop off' });
        setMaps({ api, map });
      })
      .catch(() => setFailed(true));
    return () => {
      cancelled = true;
    };
  }, [pickup, dropoff]);

  useEffect(() => {
    if (!maps) return;
    const seen = new Set<number>();
    for (const crew of crews) {
      if (!crew.position) continue;
      seen.add(crew.assignment_id);
      const position = { lat: crew.position.lat, lng: crew.position.lng };
      const pin = pins.current.get(crew.assignment_id);
      if (pin) pin.setPosition(position);
      else {
        pins.current.set(
          crew.assignment_id,
          new maps.api.Marker({
            map: maps.map,
            position,
            title: `${crew.call_sign}, ${crew.status_label}`,
            icon: { path: maps.api.SymbolPath.CIRCLE, scale: 9, fillColor: colors.ink, fillOpacity: 1, strokeColor: '#ffffff', strokeWeight: 3 },
          }),
        );
      }
    }
    for (const [id, pin] of pins.current) {
      if (!seen.has(id)) {
        pin.setMap(null);
        pins.current.delete(id);
      }
    }
    if (!fitted.current && seen.size) {
      const bounds = new maps.api.LatLngBounds();
      [pickup, ...(dropoff ? [dropoff] : []), ...crews.flatMap((c) => (c.position ? [c.position] : []))].forEach((p) =>
        bounds.extend({ lat: p.lat, lng: p.lng }),
      );
      maps.map.fitBounds(bounds, 48);
      fitted.current = true;
    }
  }, [maps, crews, pickup, dropoff]);

  if (failed) {
    return (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.lg, borderRadius: radius.lg, backgroundColor: colors.surfaceMuted }}>
        <IconCircle icon="map-outline" tone="mint" />
        <Txt variant="small" style={{ flex: 1 }}>
          The map isn’t available here. The crew’s progress is shown below.
        </Txt>
      </View>
    );
  }

  return (
    <View style={{ height: 260, borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceMuted }}>
      {createElement('div', { ref: element, style: { width: '100%', height: '100%' } })}
    </View>
  );
}
