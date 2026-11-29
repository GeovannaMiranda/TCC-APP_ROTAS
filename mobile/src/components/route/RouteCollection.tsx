import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { FlatList } from 'react-native';
import { useDeliveryRoute } from '@/contexts/DeliveryRouteContext';
import { useAsyncAction } from '@/hooks/useAsyncAction';
import { routeService } from '@/services';
import { globalStyles } from '@/theme';
import type { DeliveryRoute, RouteStatus } from '@/types/domain';
import { EmptyState } from '../common/EmptyState';
import { RouteListItem } from './RouteListItem';

interface RouteCollectionProps {
  status: RouteStatus;
  emptyTitle: string;
  emptyDescription: string;
}

export function RouteCollection({ status, emptyTitle, emptyDescription }: RouteCollectionProps) {
  const navigation = useNavigation();
  const { select } = useDeliveryRoute();
  const { loading, run } = useAsyncAction();
  const [routes, setRoutes] = useState<DeliveryRoute[]>([]);

  const load = useCallback(() => run(async () => setRoutes(await routeService.list(status))), [run, status]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const open = (route: DeliveryRoute) =>
    run(async () => {
      await select(route.id);
      navigation.navigate('RouteStops');
    });

  return (
    <FlatList
      style={globalStyles.screen}
      contentContainerStyle={[globalStyles.content, routes.length === 0 && globalStyles.flex]}
      data={routes}
      keyExtractor={(route) => route.id}
      renderItem={({ item }) => <RouteListItem route={item} onPress={open} />}
      refreshing={loading}
      onRefresh={load}
      ListEmptyComponent={loading ? undefined : <EmptyState icon="map-search-outline" title={emptyTitle} description={emptyDescription} />}
    />
  );
}
