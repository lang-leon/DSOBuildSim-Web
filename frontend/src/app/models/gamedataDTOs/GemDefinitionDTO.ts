import { StatType } from '../../enums/StatType';

export interface GemDefinitionDTO {
  gemType: string;
  gemLimitGroup: string;
  name: string;
  gemUpgradeType: string;
  statType: StatType;
  statsPerTier: Record<number, number>;
}
