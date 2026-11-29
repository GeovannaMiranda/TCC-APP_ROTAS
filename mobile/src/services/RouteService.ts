import type { ApiClient } from '@/core/http/ApiClient';
import type {
  DeliveryRoute,
  GeoPoint,
  OptimizationCriterion,
  RouteStatus,
  UpdateStopPayload,
} from '@/types/domain';
import type { PickedFile } from './FilePickerService';

export interface ImportRouteInput {
  file: PickedFile;
  origin: GeoPoint;
  criterion: OptimizationCriterion;
}

export interface TrackingStart {
  route: DeliveryRoute;
  trackingUrl: string;
}

export class RouteService {
  constructor(private readonly api: ApiClient) {}

  list(status: RouteStatus): Promise<DeliveryRoute[]> {
    return this.api.get<DeliveryRoute[]>(`/routes?status=${status}`);
  }

  getById(routeId: string): Promise<DeliveryRoute> {
    return this.api.get<DeliveryRoute>(`/routes/${routeId}`);
  }

  import({ file, origin, criterion }: ImportRouteInput): Promise<DeliveryRoute> {
    return this.api.post<DeliveryRoute>('/routes/import', {
      fileBase64: file.base64,
      fileName: file.name,
      originLat: origin.lat,
      originLng: origin.lng,
      criterion,
    });
  }

  updateStop(routeId: string, stopId: string, payload: UpdateStopPayload): Promise<DeliveryRoute> {
    return this.api.patch<DeliveryRoute>(`/routes/${routeId}/stops/${stopId}`, payload);
  }

  startTracking(routeId: string, stopId: string): Promise<TrackingStart> {
    return this.api.post<TrackingStart>(`/routes/${routeId}/stops/${stopId}/tracking`);
  }

  reportLocation(routeId: string, position: GeoPoint): Promise<void> {
    return this.api.put<void>(`/routes/${routeId}/location`, position);
  }

  reoptimize(routeId: string, position: GeoPoint): Promise<DeliveryRoute> {
    return this.api.post<DeliveryRoute>(`/routes/${routeId}/reoptimize`, position);
  }

  finish(routeId: string): Promise<DeliveryRoute> {
    return this.api.post<DeliveryRoute>(`/routes/${routeId}/finish`);
  }
}
