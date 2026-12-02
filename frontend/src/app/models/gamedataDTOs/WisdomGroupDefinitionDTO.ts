import { WisdomGroupType } from '../../enums/WisdomGroupType';
import { WisdomSkillType } from '../../enums/WisdomSkillType';
import { WisdomSkillDefinitionDTO } from './WisdomSkillDefinitionDTO';

export interface WisdomGroupDefinitionDTO {
  wisdomGroupType: WisdomGroupType;
  name: string;
  maxLevel: number;
  wisdomSkills: WisdomSkillType[];
}
