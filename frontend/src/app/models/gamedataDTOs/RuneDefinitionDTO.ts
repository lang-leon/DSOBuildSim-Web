import { StatType } from '../../enums/StatType';

export interface RuneDefinitionDTO {
  runeType: string;
  name: string;
  runeLimitGroup: string;
  defaultTier: number;
  statsPerTier: Record<string, Partial<Record<StatType, number>>>;
  description: string;
}
