import { palette } from '@/theme/tokens';
import type { Stop, StopStatus } from '@/types/domain';

interface StatusMeta {
  label: string;
  icon: string;
  color: string;
  onColor: string;
}

export const STOP_STATUS_META: Record<StopStatus, StatusMeta> = {
  pending: { label: 'Pendente', icon: 'clock-outline', color: palette.roadYellow, onColor: palette.asphalt },
  on_the_way: { label: 'A caminho', icon: 'truck-fast-outline', color: palette.onTheWay, onColor: palette.white },
  delivered: { label: 'Entregue', icon: 'check-circle-outline', color: palette.delivered, onColor: palette.white },
  failed: { label: 'Não entregue', icon: 'close-circle-outline', color: palette.failed, onColor: palette.white },
};

export const isStopFinished = (stop: Pick<Stop, 'status'>): boolean =>
  stop.status === 'delivered' || stop.status === 'failed';

export type StopFilter = 'all' | 'pending' | 'done';

export const STOP_FILTERS: { value: StopFilter; label: string; matches: (stop: Stop) => boolean }[] = [
  { value: 'all', label: 'Todas', matches: () => true },
  { value: 'pending', label: 'Pendentes', matches: (stop) => !isStopFinished(stop) },
  { value: 'done', label: 'Concluídas', matches: isStopFinished },
];

export const FAILURE_REASONS = ['Recusa', 'Ocorrência'] as const;
