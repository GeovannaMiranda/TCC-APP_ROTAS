import type { GeoPoint } from '../../../shared/geo';
import type { OptimizationCriterion } from '../../routing/DistanceMatrix';
import type { RouteComparison } from '../../routing/metrics';

export const STOP_STATUSES = ['pending', 'on_the_way', 'delivered', 'failed'] as const;
export type StopStatus = (typeof STOP_STATUSES)[number];
export type OrderStatus = 'pending' | 'delivered' | 'failed';
export type RouteStatus = 'active' | 'finished';

export const ORDER_STATUS_BY_STOP: Record<StopStatus, OrderStatus> = {
  pending: 'pending',
  on_the_way: 'pending',
  delivered: 'delivered',
  failed: 'failed',
};

export const isStopFinished = (stop: Pick<Stop, 'status'>): boolean =>
  stop.status === 'delivered' || stop.status === 'failed';

export type CustomerResponseType = 'leave_with_neighbor' | 'return_package';

export interface CustomerResponse {
  type: CustomerResponseType;
  neighbor?: string;
  respondedAt: string;
}

export interface Order {
  id: string;
  code: string;
  status: OrderStatus;
}

export interface Stop {
  id: string;
  originalSequence: number;
  optimizedOrder: number;
  address: string;
  neighborhood: string;
  city: string;
  zipCode?: string;
  recipientName?: string;
  phone?: string;
  complement?: string;
  notes?: string;
  location: GeoPoint;
  orders: Order[];
  status: StopStatus;
  failureReason?: string;
  updatedAt?: string;
  trackingToken?: string;
  customerResponse?: CustomerResponse;
}

export interface DeliveryRoute {
  id: string;
  userId: string;
  name: string;
  status: RouteStatus;
  criterion: OptimizationCriterion;
  origin: GeoPoint;
  stops: Stop[];
  geometry: GeoPoint[];
  comparison: RouteComparison;
  skippedRows: number;
  createdAt: string;
  startedAt: string;
  updatedAt: string;
  reoptimizedAt?: string;
  finishedAt?: string;
}
