import { StatType } from '../../enums/StatType';

export interface DragonStoneDefinitionDTO {
  dragonStoneType: string;
  name: string;
  defaultTier: number;
  statsPerTier: Record<number, Partial<Record<StatType, number>>>;
  descriptionPerTier: Record<number, string>;
}
