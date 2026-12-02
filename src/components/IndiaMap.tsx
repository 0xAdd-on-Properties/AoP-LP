'use client';

import { useEffect, useRef } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Map as LeafletMap, LayerGroup } from 'leaflet';
import { cityCoords } from '../../lib/india-cities';

export type CityCount = { city: string; n: number };

/** One bubble per city, sized by how many companies are there. Click a bubble to pick the city. */
export default function IndiaMap({
  cities,
  selectedCity,
  onSelect,
}: {
  cities: CityCount[];
  selectedCity: string;
  onSelect: (city: string) => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  // Create the map once.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !el.current || mapRef.current) return;
      const map = L.map(el.current, { zoomControl: true, scrollWheelZoom: false, minZoom: 4, maxZoom: 10 }).setView([22.5, 79.5], 5);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      // Let the page scroll normally; zoom with the buttons or ctrl + wheel.
      el.current.addEventListener('wheel', (e) => { if ((e as WheelEvent).ctrlKey) map.scrollWheelZoom.enable(); else map.scrollWheelZoom.disable(); }, { passive: true });
      draw();
    })();
    return () => {
      cancelled = true;
      mapRef.current?.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const draw = async () => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;
    const L = (await import('leaflet')).default;
    layer.clearLayers();
    const max = Math.max(1, ...cities.map((c) => c.n));
    // Biggest first so small bubbles stay clickable on top.
    [...cities].sort((a, b) => b.n - a.n).forEach((c) => {
      const pos = cityCoords(c.city);
      if (!pos) return;
      const selected = selectedCity && c.city.toLowerCase() === selectedCity.toLowerCase();
      const radius = 5 + 26 * Math.sqrt(c.n / max);
      const m = L.circleMarker(pos, {
        radius,
        color: selected ? '#1d1d1f' : '#047857',
        weight: selected ? 3 : 1.5,
        fillColor: selected ? '#1d1d1f' : '#10b981',
        fillOpacity: selected ? 0.55 : 0.45,
      });
      m.bindTooltip(`${c.city}: ${c.n.toLocaleString()}`, { direction: 'top' });
      m.on('click', () => onSelectRef.current(selected ? '' : c.city));
      m.addTo(layer);
    });
  };

  useEffect(() => {
    void draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cities, selectedCity]);

  return <div ref={el} className="w-full h-[460px] sm:h-[520px] rounded-2xl overflow-hidden border border-black/5 bg-[#eef1f4] z-0" />;
}
