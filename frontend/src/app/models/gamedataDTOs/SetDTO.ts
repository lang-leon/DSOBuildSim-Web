import { StatType } from '../../enums/StatType';

export interface SetDTO {
  setType: string;
  name: string;
  defaultLevel: number;
  setItems: string[];
  baseValuesPerTier: Record<string, Partial<Record<StatType, number>>>;
  relativeValuesPerTier: Record<string, Partial<Record<StatType, number>>>;
  descriptionPerTier: Record<string, string>;
}
