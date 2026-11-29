import { useEffect, useMemo, useRef } from 'react';
import { Platform, StyleSheet } from 'react-native';
import MapView, { PROVIDER_DEFAULT, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import { DEFAULT_MAP_CENTER } from '@/config/env';
import { toLatLng } from '@/domain/mapCoordinates';
import { palette } from '@/theme';
import type { DeliveryRoute, GeoPoint, Stop } from '@/types/domain';
import { StopMarker } from './StopMarker';

interface RouteMapProps {
  userLocation: GeoPoint | null;
  route: DeliveryRoute | null;
  onStopPress?(stop: Stop): void;
}

const EDGE_PADDING = { top: 48, right: 48, bottom: 48, left: 48 };
const CLOSE_ZOOM = { latitudeDelta: 0.02, longitudeDelta: 0.02 };

const MAP_PROVIDER = Platform.OS === 'android' ? PROVIDER_GOOGLE : PROVIDER_DEFAULT;

export function RouteMap({ userLocation, route, onStopPress }: RouteMapProps) {
  const mapRef = useRef<MapView>(null);
  const stops = route?.stops ?? [];
  const path = useMemo(() => (route?.geometry ?? []).map(toLatLng), [route?.geometry]);

  useEffect(() => {
    const points = [...(userLocation ? [userLocation] : []), ...stops.map((stop) => stop.location)].map(toLatLng);
    if (points.length > 1) {
      mapRef.current?.fitToCoordinates(points, { edgePadding: EDGE_PADDING, animated: true });
    } else if (points.length === 1) {
      mapRef.current?.animateToRegion({ ...points[0], ...CLOSE_ZOOM });
    }
  }, [route?.id, route?.reoptimizedAt, userLocation?.lat, userLocation?.lng]);

  return (
    <MapView
      ref={mapRef}
      provider={MAP_PROVIDER}
      style={StyleSheet.absoluteFill}
      initialRegion={{ ...toLatLng(userLocation ?? DEFAULT_MAP_CENTER), ...CLOSE_ZOOM }}
      showsUserLocation
      showsMyLocationButton
      toolbarEnabled={false}
    >
      {path.length > 1 ? <Polyline coordinates={path} strokeWidth={4} strokeColor={palette.asphalt} /> : null}
      {stops.map((stop) => (
        <StopMarker key={stop.id} stop={stop} onCalloutPress={onStopPress} />
      ))}
    </MapView>
  );
}
