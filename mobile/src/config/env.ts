import Constants from 'expo-constants';

const API_PORT = 3333;

function resolveApiUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) return fromEnv;

  const devHost = Constants.expoConfig?.hostUri?.split(':')[0];
  if (devHost) return `http://${devHost}:${API_PORT}`;

  return `http://localhost:${API_PORT}`;
}

export const env = {
  apiUrl: resolveApiUrl().replace(/\/$/, ''),
  requestTimeoutMs: 60_000,
} as const;

export const DEFAULT_MAP_CENTER = { lat: -19.9317, lng: -44.0536 } as const;
