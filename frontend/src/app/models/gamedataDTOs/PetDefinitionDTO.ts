import { StatType } from '../../enums/StatType';

export interface PetDefinitionDTO {
  petType: string;
  petCategory: string;
  name: string;
  defaultTier: number;
  statsPerTier: Record<number, Partial<Record<StatType, number>>>;
  descriptionPerTier: Record<number, string>;
}
