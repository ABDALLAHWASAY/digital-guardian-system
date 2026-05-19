import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  user: 'dg_user',
  baseUrl: 'dg_base_url',
};

export type DGUser = {
  user_id: number;
  digital_id: string;
  name: string;
  phone: string;
};

export async function getUser(): Promise<DGUser | null> {
  const raw = await AsyncStorage.getItem(KEYS.user);
  return raw ? JSON.parse(raw) : null;
}

export async function setUser(user: DGUser) {
  await AsyncStorage.setItem(KEYS.user, JSON.stringify(user));
}

export async function clearUser() {
  await AsyncStorage.removeItem(KEYS.user);
}

export async function getBaseUrl(): Promise<string> {
  const stored = await AsyncStorage.getItem(KEYS.baseUrl);
  if (stored) return stored;
  // Fallback to env (useful for dev), may be empty
  return process.env.EXPO_PUBLIC_API_BASE_URL || '';
}

export async function setBaseUrl(url: string) {
  // normalize - strip trailing slash
  const normalized = url.trim().replace(/\/$/, '');
  await AsyncStorage.setItem(KEYS.baseUrl, normalized);
}

function normalizeUrl(url: string): string {
  return url.replace(/\/$/, '');
}

async function apiRequest<T>(
  path: string,
  options: { method?: 'GET' | 'POST'; body?: unknown } = {}
): Promise<T> {
  const base = normalizeUrl(await getBaseUrl());
  if (!base) {
    throw new Error('Backend URL not configured. Open Settings to set your ngrok URL.');
  }
  const url = `${base}${path}`;
  const res = await fetch(url, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      // ngrok-free.app sometimes shows a browser-warning HTML page; this header bypasses it
      'ngrok-skip-browser-warning': 'true',
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Server returned non-JSON response (status ${res.status}). Check backend URL.`);
  }
  if (!res.ok) {
    throw new Error(data?.error || `Request failed (${res.status})`);
  }
  return data as T;
}

// API endpoints (match Flask backend exactly)
export const api = {
  ping: () => apiRequest<{ status: string; message: string }>('/'),
  register: (name: string, phone: string) =>
    apiRequest<DGUser>('/api/register', { method: 'POST', body: { name, phone } }),
  sendLocation: (user_id: number, lat: number, lng: number) =>
    apiRequest<{ zone: string; activity: string; description: string; severity: string }>(
      '/api/location',
      { method: 'POST', body: { user_id, lat, lng } }
    ),
  triggerSos: (user_id: number) =>
    apiRequest<{ status: string }>('/api/sos', { method: 'POST', body: { user_id } }),
  listUsers: () => apiRequest<DGUser[]>('/api/users'),
  listEvents: () =>
    apiRequest<
      {
        user_id: number;
        type: string;
        description: string;
        zone: string;
        severity: string;
        time: string;
      }[]
    >('/api/events'),
  listLocations: () =>
    apiRequest<{ user_id: number; lat: number; lng: number; zone: string; time: string }[]>(
      '/api/locations'
    ),
  listUnits: () =>
    apiRequest<
      {
        unit_id: string;
        name: string;
        type: string;
        status: string;
        location: string;
        officer: string;
      }[]
    >('/api/units'),
  listZones: () =>
    apiRequest<{ name: string; lat: number; lng: number; radius: number }[]>('/api/zones'),
};
