export type CorridorId = 'manali-atal-tunnel' | 'kufri-narkanda' | 'tangmarg-gulmarg';

export interface CorridorMeta {
  id: CorridorId;
  tabLabel: string;
  routeLabel: string;
  highwayLabel: string;
  regionLabel: string;
  defaultSpeedKmh: number;
  /** Diagonal viewing angle matching the valley axis so routes read clearly */
  bearing: number;
  pitch: number;
  /** Max zoom cap for Valley and 2D presets so short corridors frame with breathing room */
  valleyMaxZoom: number;
  maxZoom2d: number;
  /** Fallback bounds in case data hasn't loaded yet */
  fallbackBounds: [[number, number], [number, number]];
  /** Verified named highway towns matched by lat/lon so pins work across payload versions */
  landmarks: Array<{ lat: number; lon: number; label: string; preferredSide?: 'above' | 'below' }>;
}

export const CORRIDOR_LIST: CorridorMeta[] = [
  {
    id: 'manali-atal-tunnel',
    tabLabel: 'Manali',
    routeLabel: 'Manali → Atal Tunnel',
    highwayLabel: 'NH-3',
    regionLabel: 'Himachal Pradesh',
    defaultSpeedKmh: 35,
    bearing: -28,
    pitch: 44,
    valleyMaxZoom: 12.1,
    maxZoom2d: 11.2,
    fallbackBounds: [
      [77.133, 32.2432],
      [77.1887, 32.3642],
    ],
    landmarks: [
      { lat: 32.2432, lon: 77.1887, label: 'Manali' },
      { lat: 32.2830, lon: 77.1752, label: 'Palchan' },
      { lat: 32.3164, lon: 77.1562, label: 'Dhundi' },
    ],
  },
  {
    id: 'kufri-narkanda',
    tabLabel: 'Kufri',
    routeLabel: 'Kufri → Narkanda',
    highwayLabel: 'NH-5',
    regionLabel: 'Himachal Pradesh',
    defaultSpeedKmh: 30,
    bearing: 22,
    pitch: 44,
    valleyMaxZoom: 11.6,
    maxZoom2d: 10.6,
    fallbackBounds: [
      [77.2678, 31.0979],
      [77.4601, 31.2578],
    ],
    landmarks: [
      { lat: 31.0979, lon: 77.2678, label: 'Kufri' },
      { lat: 31.1214, lon: 77.3568, label: 'Theog' },
      { lat: 31.2578, lon: 77.4601, label: 'Narkanda' },
    ],
  },
  {
    id: 'tangmarg-gulmarg',
    tabLabel: 'Gulmarg',
    routeLabel: 'Tangmarg → Gulmarg',
    highwayLabel: 'Gulmarg Rd',
    regionLabel: 'Jammu & Kashmir',
    defaultSpeedKmh: 25,
    bearing: -30,
    pitch: 40,
    valleyMaxZoom: 12.6,
    maxZoom2d: 12.1,
    fallbackBounds: [
      [74.3805, 34.0484],
      [74.4265, 34.0583],
    ],
    landmarks: [
      { lat: 34.0583, lon: 74.4265, label: 'Tangmarg', preferredSide: 'below' },
      { lat: 34.0484, lon: 74.3805, label: 'Gulmarg', preferredSide: 'above' },
    ],
  },
];

export const CORRIDOR_META_MAP: Record<CorridorId, CorridorMeta> = {
  'manali-atal-tunnel': CORRIDOR_LIST[0]!,
  'kufri-narkanda': CORRIDOR_LIST[1]!,
  'tangmarg-gulmarg': CORRIDOR_LIST[2]!,
};
