import * as Location from 'expo-location';
import type { GeoPoint } from '@/types/domain';

export class LocationService {
  async getCurrent(): Promise<GeoPoint> {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Permita o acesso à localização para ordenar as paradas a partir de onde você está.');
    }
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { lat: coords.latitude, lng: coords.longitude };
  }
}
