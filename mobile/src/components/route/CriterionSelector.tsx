import { SegmentedButtons } from 'react-native-paper';
import type { OptimizationCriterion } from '@/types/domain';

const OPTIONS = [
  { value: 'distance', label: 'Menor distância', icon: 'map-marker-distance' },
  { value: 'duration', label: 'Menor tempo', icon: 'clock-fast' },
];

interface CriterionSelectorProps {
  value: OptimizationCriterion;
  onChange(value: OptimizationCriterion): void;
}

export function CriterionSelector({ value, onChange }: CriterionSelectorProps) {
  return (
    <SegmentedButtons
      density="small"
      value={value}
      onValueChange={(selected) => onChange(selected as OptimizationCriterion)}
      buttons={OPTIONS}
    />
  );
}
