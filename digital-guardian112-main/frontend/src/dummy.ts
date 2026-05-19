// Dummy fallback data — used when backend returns empty arrays so the app feels alive.
import { colors } from './theme';

export const dummyEvents = [
  {
    user_id: 0,
    type: 'ZONE',
    description: '[Demo] Entered Yellow Zone near Old Market',
    zone: 'YELLOW',
    severity: 'MEDIUM',
    time: 'Today 10:42 AM',
  },
  {
    user_id: 0,
    type: 'ANOMALY',
    description: '[Demo] AI detected unusual movement pattern',
    zone: 'SAFE',
    severity: 'MEDIUM',
    time: 'Today 09:15 AM',
  },
  {
    user_id: 0,
    type: 'SOS',
    description: '[Demo] Manual SOS triggered — patrol dispatched',
    zone: 'RED',
    severity: 'HIGH',
    time: 'Yesterday 08:30 PM',
  },
  {
    user_id: 0,
    type: 'ZONE',
    description: '[Demo] Returned to Safe Zone',
    zone: 'SAFE',
    severity: 'LOW',
    time: 'Yesterday 07:45 PM',
  },
];

export const dummyUnits = [
  {
    unit_id: 'DEMO-001',
    name: 'Alpha Patrol [Demo]',
    type: 'Vehicle',
    status: 'AVAILABLE',
    location: 'North Zone',
    officer: 'Vikram',
  },
  {
    unit_id: 'DEMO-002',
    name: 'Bravo Response [Demo]',
    type: 'Vehicle',
    status: 'BUSY',
    location: 'River Side',
    officer: 'Arjun',
  },
  {
    unit_id: 'DEMO-003',
    name: 'Charlie Foot Patrol [Demo]',
    type: 'Officer',
    status: 'AVAILABLE',
    location: 'Tourist Square',
    officer: 'Priya',
  },
];

// Generate dummy zones around a center point (used when /api/zones is empty / missing)
export function dummyZonesAround(lat: number, lng: number) {
  return [
    { name: 'RED', lat: lat + 0.004, lng: lng + 0.005, radius: 250 },
    { name: 'YELLOW', lat: lat - 0.003, lng: lng + 0.002, radius: 350 },
    { name: 'YELLOW', lat: lat + 0.001, lng: lng - 0.004, radius: 280 },
  ];
}

export const _accentForDummy = colors.amber; // unused but keeps type imports tidy
