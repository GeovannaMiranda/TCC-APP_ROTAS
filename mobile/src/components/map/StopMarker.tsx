import { memo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Marker } from 'react-native-maps';
import { Text } from 'react-native-paper';
import { toLatLng } from '@/domain/mapCoordinates';
import { STOP_STATUS_META } from '@/domain/stopStatus';
import type { Stop } from '@/types/domain';

interface StopMarkerProps {
  stop: Stop;
  onCalloutPress?(stop: Stop): void;
}

export const StopMarker = memo(function StopMarker({ stop, onCalloutPress }: StopMarkerProps) {
  const meta = STOP_STATUS_META[stop.status];
  return (
    <Marker
      coordinate={toLatLng(stop.location)}
      title={`${stop.optimizedOrder}º · Parada ${stop.originalSequence}`}
      description={`${stop.address} (${meta.label})`}
      onCalloutPress={() => onCalloutPress?.(stop)}
      anchor={{ x: 0.5, y: 1 }}
    >
      <View style={styles.wrapper}>
        <View style={[styles.balloon, { backgroundColor: meta.color }]}>
          <Text style={[styles.label, { color: meta.onColor }]}>{stop.optimizedOrder}</Text>
        </View>
        <View style={[styles.tip, { borderTopColor: meta.color }]} />
      </View>
    </Marker>
  );
});

const styles = StyleSheet.create({
  wrapper: { alignItems: 'center' },
  balloon: {
    minWidth: 30,
    height: 30,
    paddingHorizontal: 4,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontSize: 13, fontWeight: '800' },
  tip: {
    width: 0,
    height: 0,
    marginTop: -1,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
