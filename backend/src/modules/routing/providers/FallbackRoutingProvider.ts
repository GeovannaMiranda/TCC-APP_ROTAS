import type { GeoPoint } from '../../../shared/geo';
import type { DistanceMatrix } from '../DistanceMatrix';
import type { RoutingProvider } from './RoutingProvider';

export class FallbackRoutingProvider implements RoutingProvider {
  constructor(
    private readonly primary: RoutingProvider,
    private readonly fallback: RoutingProvider,
    private readonly logger: Pick<Console, 'warn'> = console,
  ) {}

  buildMatrix(points: GeoPoint[]): Promise<DistanceMatrix> {
    return this.attempt((provider) => provider.buildMatrix(points));
  }

  buildGeometry(points: GeoPoint[]): Promise<GeoPoint[]> {
    return this.attempt((provider) => provider.buildGeometry(points));
  }

  private async attempt<T>(operation: (provider: RoutingProvider) => Promise<T>): Promise<T> {
    try {
      return await operation(this.primary);
    } catch (error) {
      this.logger.warn(`[routing] provedor principal indisponível, usando estimativa: ${(error as Error).message}`);
      return operation(this.fallback);
    }
  }
}
