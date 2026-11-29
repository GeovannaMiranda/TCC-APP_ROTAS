import type { LatLng } from 'react-native-maps';
import type { GeoPoint } from '@/types/domain';

export const toLatLng = ({ lat, lng }: GeoPoint): LatLng => ({ latitude: lat, longitude: lng });
