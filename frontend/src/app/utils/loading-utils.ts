import buffs from '../../assets/game-data/buffs.json';
import characterClassStats from '../../assets/game-data/classStats.json';
import collectorBagData from '../../assets/game-data/collectorBagBonuses.json';
import dragonStones from '../../assets/game-data/dragonstones.json';
import enchantments from '../../assets/game-data/enchantments.json';
import essences from '../../assets/game-data/essences.json';
import gems from '../../assets/game-data/gems.json';
import jewels from '../../assets/game-data/jewels.json';
import levelMultiplierTable from '../../assets/game-data/levelMultiplierTable.json';
import mythicItems from '../../assets/game-data/mythicitems.json';
import pets from '../../assets/game-data/pets.json';
import runes from '../../assets/game-data/runes.json';
import setItems from '../../assets/game-data/setitems.json';
import sets from '../../assets/game-data/sets.json';
import uniqueItems from '../../assets/game-data/uniqueitems.json';
import wisdomGroups from '../../assets/game-data/wisdomGroups.json';
import wisdomSkills from '../../assets/game-data/wisdomSkills.json';
import limits from '../../assets/game-data/limits.json';
import { GameDataDTO } from '../models/gamedataDTOs/GameDataDTO';
import { CollectorBagCategoryBonusDefinitionDTO } from '../models/gamedataDTOs/CollectorBagCategoryBonusDefinitionDTO';
import { CollectorBagCategory } from '../enums/CollectorBagCategory';
import { CollectorBagBonusType } from '../enums/CollectorBagBonusType';
import { CharacterClass } from '../enums/CharacterClass';

export function loadData(): GameDataDTO {
  const items: GameDataDTO['items'] = {
    [CharacterClass.SPELLWEAVER]: {
      ...addItemCategory(setItems.SPELLWEAVER, 'SET'),
      ...addItemCategory(mythicItems.SPELLWEAVER, 'MYTHIC'),
      ...addItemCategory(uniqueItems.SPELLWEAVER, 'UNIQUE'),
    },
    [CharacterClass.DRAGONKNIGHT]: {
      ...addItemCategory(setItems.DRAGONKNIGHT, 'SET'),
      ...addItemCategory(mythicItems.DRAGONKNIGHT, 'MYTHIC'),
      ...addItemCategory(uniqueItems.DRAGONKNIGHT, 'UNIQUE'),
    },
    [CharacterClass.RANGER]: {
      ...addItemCategory(setItems.RANGER, 'SET'),
      ...addItemCategory(mythicItems.RANGER, 'MYTHIC'),
      ...addItemCategory(uniqueItems.RANGER, 'UNIQUE'),
    },
    [CharacterClass.STEAM_MECHANICUS]: {
      ...addItemCategory(setItems.STEAM_MECHANICUS, 'SET'),
      ...addItemCategory(mythicItems.STEAM_MECHANICUS, 'MYTHIC'),
      ...addItemCategory(uniqueItems.STEAM_MECHANICUS, 'UNIQUE'),
    },
  };

  const collectorBagBuffs: Record<CollectorBagCategory, CollectorBagCategoryBonusDefinitionDTO> =
    Object.fromEntries(
      Object.values(collectorBagData.categoryBonuses).map((category) => [
        category.category as CollectorBagCategory,
        {
          category: category.category as CollectorBagCategory,
          name: category.category,
          bonuses: category.bonuses.map((bonusType) => ({
            ...collectorBagData.bonuses[bonusType as keyof typeof collectorBagData.bonuses],
            bonusType: bonusType as CollectorBagBonusType,
            name: bonusType,
          })),
        },
      ]),
    ) as Record<CollectorBagCategory, CollectorBagCategoryBonusDefinitionDTO>;

  return {
    characterClassStats,
    items,
    sets,
    jewels,
    jewelLimits: limits.jewelLimits,
    enchantments: enchantments as unknown as GameDataDTO['enchantments'],
    gems: gems as GameDataDTO['gems'],
    gemLimits: limits.gemLimits,
    runes,
    runeLimits: limits.runeLimits,
    dragonStones,
    pets,
    essences,
    tonics: buffs.tonics as GameDataDTO['tonics'],
    physics: buffs.physics as GameDataDTO['physics'],
    levelMultiplierTable,
    wisdomSkills: wisdomSkills as GameDataDTO['wisdomSkills'],
    wisdomGroups: wisdomGroups as GameDataDTO['wisdomGroups'],
    collectorBagBuffs,
  };
}

function addItemCategory(items: Record<string, any>, category: string) {
  return Object.fromEntries(
    Object.entries(items).map(([key, item]) => [key, { ...item, itemCategory: category }]),
  );
}
