export interface GeoPoint {
  lat: number;
  lng: number;
}

export type StopStatus = 'pending' | 'on_the_way' | 'delivered' | 'failed';
export type OrderStatus = 'pending' | 'delivered' | 'failed';
export type RouteStatus = 'active' | 'finished';
export type OptimizationCriterion = 'distance' | 'duration';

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

export interface SequenceMetrics {
  distanceKm: number;
  durationMin: number;
}

export interface RouteComparison {
  hub: SequenceMetrics;
  optimized: SequenceMetrics;
  distanceGainKm: number;
  distanceGainPct: number;
  durationGainMin: number;
  durationGainPct: number;
  matrixSource: 'osrm' | 'haversine';
}

export interface DeliveryRoute {
  id: string;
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

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  vehicle?: string;
}

export interface Session {
  token: string;
  user: User;
}

export interface UserPayload {
  name: string;
  email: string;
  password?: string;
  phone?: string;
  vehicle?: string;
}

export interface UpdateStopPayload {
  status: StopStatus;
  failureReason?: string;
}
