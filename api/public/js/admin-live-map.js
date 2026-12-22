/*
 * The admin panel's live maps (resources/views/filament/widgets/live-map.blade.php).
 * Plain script, no build: registers an Alpine component that draws Google Maps markers
 * and moves them when the Livewire widget sends new positions every 10 seconds.
 */
(() => {
    let loading = null;

    function loadGoogleMaps(key) {
        if (window.google?.maps) return Promise.resolve();
        if (loading) return loading;
        loading = new Promise((resolve, reject) => {
            window.__aamlMapsReady = resolve;
            const script = document.createElement('script');
            script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&callback=__aamlMapsReady&loading=async`;
            script.async = true;
            script.onerror = reject;
            document.head.appendChild(script);
        });
        return loading;
    }

    function markerIcon(stale) {
        return {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 9,
            fillColor: stale ? '#8a8e8c' : '#d21f3c',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 3,
        };
    }

    document.addEventListener('alpine:init', () => {
        window.Alpine.data('aamlLiveMap', ({ key, markers, places }) => ({
            map: null,
            pins: new Map(),
            fitted: false,

            async init() {
                try {
                    await loadGoogleMaps(key);
                } catch {
                    this.$el.textContent = 'The map could not load. Positions are listed below.';
                    return;
                }
                this.map = new google.maps.Map(this.$el, {
                    center: { lat: 0, lng: 0 },
                    zoom: 2,
                    disableDefaultUI: true,
                    zoomControl: true,
                    fullscreenControl: true,
                });
                for (const place of places) {
                    new google.maps.Marker({
                        map: this.map,
                        position: { lat: place.lat, lng: place.lng },
                        label: { text: place.label, color: '#ffffff', fontWeight: '600' },
                        title: place.title,
                    });
                }
                this.update(markers);
            },

            update(next) {
                if (!this.map) return;
                const seen = new Set();
                for (const m of next) {
                    seen.add(m.id);
                    const position = { lat: m.lat, lng: m.lng };
                    const pin = this.pins.get(m.id);
                    if (pin) {
                        pin.setPosition(position);
                        pin.setIcon(markerIcon(m.stale));
                        pin.setTitle(`${m.title}\n${m.subtitle}`);
                    } else {
                        this.pins.set(m.id, new google.maps.Marker({ map: this.map, position, icon: markerIcon(m.stale), title: `${m.title}\n${m.subtitle}` }));
                    }
                }
                for (const [id, pin] of this.pins) {
                    if (!seen.has(id)) {
                        pin.setMap(null);
                        this.pins.delete(id);
                    }
                }
                if (!this.fitted) this.fit(next);
            },

            fit(next) {
                const points = [...next, ...places];
                if (points.length === 0) return;
                const bounds = new google.maps.LatLngBounds();
                points.forEach((p) => bounds.extend({ lat: p.lat, lng: p.lng }));
                this.map.fitBounds(bounds, 48);
                if (points.length === 1) this.map.setZoom(14);
                this.fitted = true;
            },
        }));
    });
})();
