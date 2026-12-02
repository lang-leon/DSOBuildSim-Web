export interface EssenceDefinitionDTO {
  essenceType: string;
  name: string;
  defaultTier: number;
  damagePerTier: Record<number, number>;
  descriptionPerTier: Record<number, string>;
}
