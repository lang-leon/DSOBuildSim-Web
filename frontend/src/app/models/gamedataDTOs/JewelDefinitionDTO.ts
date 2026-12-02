import { StatType } from '../../enums/StatType';

export interface JewelDefinitionDTO {
  jewelType: string;
  jewelLimitGroup: string;
  name: string;
  defaultTier: number;
  statsPerTier: Record<string, Partial<Record<StatType, number>>>;
  descriptionPerTier: Record<string, string>;
}
