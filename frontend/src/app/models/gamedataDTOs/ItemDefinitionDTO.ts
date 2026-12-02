import { EnchantmentDTO } from './EnchantmentDTO';
import { StatType } from '../../enums/StatType';
import { ItemSlotType } from '../../enums/ItemSlotType';

export interface ItemDefinitionDTO {
  itemCategory: string;
  itemType: string;
  name: string;
  defaultLevel: number;
  tier: number;
  itemSlotType: ItemSlotType;
  rawBaseValues: Partial<Record<StatType, number>>;
  //optional fields, might be empty
  uniqueBaseValues: Partial<Record<StatType, number>>;
  uniqueRelativeValues: Partial<Record<StatType, number>>;
  uniqueAbsoluteValues: Partial<Record<StatType, number>>;
  uniqueEnchantments: EnchantmentDTO[];
  uniqueDescription: string;
  set: string;
}
