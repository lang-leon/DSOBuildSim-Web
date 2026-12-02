import { StatType } from '../../enums/StatType';
import { WisdomSkillType } from '../../enums/WisdomSkillType';

export interface WisdomSkillDefinitionDTO {
  wisdomSkillType: WisdomSkillType;
  name: string;
  maxLevel: number;
  costPerLevel: number;
  statType: StatType | null;
  increasePerLevel: number;
  firstLevelBonus: number;
  statValueAbsolute: boolean;
  description: string;
}
