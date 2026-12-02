import { StatType } from '../../enums/StatType';

export interface ClassStatsDTO {
  absoluteStats: Partial<Record<StatType, number>>;
  relativeStats: Partial<Record<StatType, number>>;
}
