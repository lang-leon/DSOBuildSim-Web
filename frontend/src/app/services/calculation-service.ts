import { Injectable } from '@angular/core';
import { CharacterDTO } from '../models/instanceDTOs/CharacterDTO';
import { GameDataService } from '../services/game-data-service';
import { WisdomSkillType } from '../enums/WisdomSkillType';
import { WisdomSkillInstanceDTO } from '../models/instanceDTOs/WisdomSkillInstanceDTO';
import { StatType } from '../enums/StatType';
import { ClassSkillType } from '../enums/ClassSkillType';
import { CharacterClass } from '../enums/CharacterClass';
import { MasteryType } from '../enums/MasteryType';
import { ItemSlot } from '../enums/ItemSlot';
import { ItemInstanceDTO } from '../models/instanceDTOs/ItemInstanceDTO';
import { DragonCrestTrinketDTO } from '../models/instanceDTOs/DragonCrestTrinketDTO';
import { JewelTrinketDTO } from '../models/instanceDTOs/JewelTrinketDTO';
import { RuneTrinketDTO } from '../models/instanceDTOs/RuneTrinketDTO';
import { CollectorBagCategoryBonusInstanceDTO } from '../models/instanceDTOs/CollectorBagCategoryBonusInstanceDTO';
import { ItemSlotType } from '../enums/ItemSlotType';
import { ClassStatsDTO } from '../models/gamedataDTOs/ClassStatsDTO';

@Injectable({
  providedIn: 'root',
})
export class StatsCalculationService {
  constructor(private gameDataService: GameDataService) {}

  calculateCharacterStats(character: CharacterDTO, equippedSets: Record<string, Set<string>>) {
    const absoluteStats: Partial<Record<StatType, number>> = this.calculateTotalAbsoluteStats(
      character,
      equippedSets,
    );
    const relativeStats: Partial<Record<StatType, number>> = this.calculateTotalRelativeStats(
      character,
      equippedSets,
    );

    //apply 1h/2h specific %stats
    const item = character.items[ItemSlot.MAIN_HAND];
    if (item !== undefined) {
      if (
        this.gameDataService.gameData.items[character.characterClass][item.itemType]
          .itemSlotType === ItemSlotType.ONE_HAND_WEAPON
      ) {
        const absoluteOneHandDamage = absoluteStats[StatType.ONE_HAND_DAMAGE] ?? 0;
        const relativeOneHandDamage = relativeStats[StatType.ONE_HAND_DAMAGE] ?? 0;
        let totalOneHandDamage =
          (this.calculateItemAbsoluteStats(item, character.characterClass)[StatType.DAMAGE] ?? 0) *
          relativeOneHandDamage;
        totalOneHandDamage += absoluteOneHandDamage * (1 + relativeOneHandDamage);
        absoluteStats[StatType.DAMAGE] = (absoluteStats[StatType.DAMAGE] ?? 0) + totalOneHandDamage;

        const oneHandAttackSpeed = absoluteStats[StatType.ONE_HAND_ATTACK_SPEED] ?? 0;
        absoluteStats[StatType.ATTACK_SPEED] =
          (absoluteStats[StatType.ATTACK_SPEED] ?? 0) + oneHandAttackSpeed;
      } else if (
        this.gameDataService.gameData.items[character.characterClass][item.itemType]
          .itemSlotType === ItemSlotType.TWO_HAND_WEAPON
      ) {
        const absoluteTwoHandDamage = absoluteStats[StatType.TWO_HAND_DAMAGE] ?? 0;
        const relativeTwoHandDamage = relativeStats[StatType.TWO_HAND_DAMAGE] ?? 0;
        let totalTwoHandDamage =
          (this.calculateItemAbsoluteStats(item, character.characterClass)[StatType.DAMAGE] ?? 0) *
          relativeTwoHandDamage;
        totalTwoHandDamage += absoluteTwoHandDamage * (1 + relativeTwoHandDamage);
        absoluteStats[StatType.DAMAGE] = (absoluteStats[StatType.DAMAGE] ?? 0) + totalTwoHandDamage;

        const twoHandAttackSpeed = absoluteStats[StatType.TWO_HAND_ATTACK_SPEED] ?? 0;
        absoluteStats[StatType.ATTACK_SPEED] =
          (absoluteStats[StatType.ATTACK_SPEED] ?? 0) + twoHandAttackSpeed;
      }
      delete absoluteStats[StatType.ONE_HAND_DAMAGE];
      delete relativeStats[StatType.ONE_HAND_DAMAGE];
      delete absoluteStats[StatType.ONE_HAND_ATTACK_SPEED];
      delete absoluteStats[StatType.TWO_HAND_DAMAGE];
      delete relativeStats[StatType.TWO_HAND_DAMAGE];
      delete absoluteStats[StatType.TWO_HAND_ATTACK_SPEED];
    }

    //separate "other values" (relative only values)
    const otherValues: Partial<Record<StatType, number>> = {};
    otherValues[StatType.XP_GAIN] = relativeStats[StatType.XP_GAIN] ?? 0;
    delete relativeStats[StatType.XP_GAIN];
    otherValues[StatType.HONOR_GAIN] = relativeStats[StatType.HONOR_GAIN] ?? 0;
    delete relativeStats[StatType.HONOR_GAIN];
    otherValues[StatType.ANDERMANT_DROP_BONUS] = relativeStats[StatType.ANDERMANT_DROP_BONUS] ?? 0;
    delete relativeStats[StatType.ANDERMANT_DROP_BONUS];
    otherValues[StatType.COIN_DROP_BONUS] = absoluteStats[StatType.COIN_DROP_BONUS] ?? 0;
    delete absoluteStats[StatType.COIN_DROP_BONUS];
    otherValues[StatType.ANCIENT_WISDOM_DROP_BONUS] =
      relativeStats[StatType.ANCIENT_WISDOM_DROP_BONUS] ?? 0;
    delete relativeStats[StatType.ANCIENT_WISDOM_DROP_BONUS];
    otherValues[StatType.MATERI_FRAGMENT_DROP_BONUS] =
      relativeStats[StatType.MATERI_FRAGMENT_DROP_BONUS] ?? 0;
    delete relativeStats[StatType.MATERI_FRAGMENT_DROP_BONUS];

    const finalStats: Partial<Record<StatType, number>> = {};
    for (const [statType, value] of Object.entries(absoluteStats) as [StatType, number][]) {
      finalStats[statType] = value * (1 + (relativeStats[statType] ?? 0));
    }

    return { absoluteStats: finalStats, relativeStats: otherValues } as ClassStatsDTO;
  }

  calculateTotalAbsoluteStats(character: CharacterDTO, equippedSets: Record<string, Set<string>>) {
    const stats: Partial<Record<StatType, number>> = {
      ...this.gameDataService.gameData.characterClassStats[character.characterClass].absoluteStats,
    };

    for (const [type, value] of Object.entries(
      this.calculateWisdomStats(character.wisdomSkills),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(
      this.calculateTotalItemAbsoluteStats(character.items, character.characterClass),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(
      this.calculateTotalSetAbsoluteStats(equippedSets, character.characterClass),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    if (character.tonic) {
      const tonicDefinition = this.gameDataService.gameData.tonics[character.tonic.type];
      stats[tonicDefinition.statType] =
        (stats[tonicDefinition.statType] ?? 0) + tonicDefinition.statsPerTier[character.tonic.tier];
    }

    const resistanceValue = stats[StatType.RESISTANCE_VALUE] ?? 0;
    delete stats[StatType.RESISTANCE_VALUE];

    if (resistanceValue > 0) {
      const resistanceTypes: StatType[] = [
        StatType.FIRE_RESISTANCE,
        StatType.ICE_RESISTANCE,
        StatType.LIGHTNING_RESISTANCE,
        StatType.POISON_RESISTANCE,
        StatType.ANDERMAGIC_RESISTANCE,
      ];

      for (const statType of resistanceTypes) {
        stats[statType] = (stats[statType] ?? 0) + resistanceValue;
      }
    }

    return stats;
  }

  calculateTotalRelativeStats(character: CharacterDTO, equippedSets: Record<string, Set<string>>) {
    const stats: Partial<Record<StatType, number>> = {
      ...this.gameDataService.gameData.characterClassStats[character.characterClass].relativeStats,
    };

    for (const [type, value] of Object.entries(
      this.calculateExperienceSkillTreeRelativeStats(character),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(
      this.calculateTotalItemRelativeStats(character.items, character.characterClass),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(
      this.calculateTotalSetRelativeStats(equippedSets, character.characterClass),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(this.calculateRuneStats(character.runeTrinkets)) as [
      StatType,
      number,
    ][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(
      this.calculateJewelStats(character.jewelTrinkets, character.characterClass),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(
      this.calculateDragonStoneStats(character.dragonCrest),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    for (const [type, value] of Object.entries(
      this.calculateCollectorBagStats(character.collectorBagBuffs),
    ) as [StatType, number][]) {
      stats[type] = (stats[type] ?? 0) + value;
    }

    if (character.pet) {
      const petDefinition = this.gameDataService.gameData.pets[character.pet.petType];
      for (const [statType, value] of Object.entries(
        petDefinition.statsPerTier[character.pet.tier],
      ) as [StatType, number][]) {
        stats[statType] = (stats[statType] ?? 0) + value;
      }
    }

    if (character.essence) {
      const essenceDefinition =
        this.gameDataService.gameData.essences[character.essence.essenceType];
      stats[StatType.DAMAGE] =
        (stats[StatType.DAMAGE] ?? 0) + essenceDefinition.damagePerTier[character.essence.tier];
    }

    if (character.physic) {
      const physicDefinition = this.gameDataService.gameData.physics[character.physic.type];
      stats[physicDefinition.statType] =
        (stats[physicDefinition.statType] ?? 0) +
        physicDefinition.statsPerTier[character.physic.tier];
    }

    const resistanceValue = stats[StatType.RESISTANCE_VALUE] ?? 0;
    delete stats[StatType.RESISTANCE_VALUE];

    if (resistanceValue > 0) {
      const resistanceTypes: StatType[] = [
        StatType.FIRE_RESISTANCE,
        StatType.ICE_RESISTANCE,
        StatType.LIGHTNING_RESISTANCE,
        StatType.POISON_RESISTANCE,
        StatType.ANDERMAGIC_RESISTANCE,
      ];

      for (const statType of resistanceTypes) {
        stats[statType] = (stats[statType] ?? 0) + resistanceValue;
      }
    }

    return stats;
  }

  calculateTotalItemAbsoluteStats(
    items: Partial<Record<ItemSlot, ItemInstanceDTO>>,
    characterClass: CharacterClass,
  ) {
    const stats: Partial<Record<StatType, number>> = {};

    for (const item of Object.values(items)) {
      if (!item) continue;
      for (const [statType, value] of Object.entries(
        this.calculateItemAbsoluteStats(item, characterClass),
      ) as [StatType, number][]) {
        stats[statType] = (stats[statType] ?? 0) + value;
      }
    }

    return stats;
  }

  calculateItemAbsoluteStats(item: ItemInstanceDTO, characterClass: CharacterClass) {
    if (!item) return {};
    const definition = this.gameDataService.gameData.items[characterClass][item.itemType];
    const stats: Partial<Record<StatType, number>> = { ...item.baseValues };

    for (const gem of Object.values(item.gems)) {
      if (!gem) continue;
      for (const gemType of Object.values(gem.gemType)) {
        const gemDefinition = this.gameDataService.gameData.gems[gemType];
        if (gem.gemCategory === 'OPAL') {
          stats[gemDefinition.statType] =
            (stats[gemDefinition.statType] ?? 0) + gemDefinition.statsPerTier[gem.tier] * 0.75;
        } else {
          stats[gemDefinition.statType] =
            (stats[gemDefinition.statType] ?? 0) + gemDefinition.statsPerTier[gem.tier];
        }
      }
    }

    for (const [statType, value] of Object.entries(item.uniqueBaseValues ?? {}) as [
      StatType,
      number,
    ][]) {
      stats[statType] = (stats[statType] ?? 0) + value;
    }

    const enchantments: Partial<Record<StatType, number>> = {};
    for (const enchantment of Object.values(item.enchantments ?? {})) {
      enchantments[enchantment.statType] =
        (enchantments[enchantment.statType] ?? 0) + enchantment.value;
    }
    for (const enchantment of Object.values(item.uniqueEnchantments ?? {})) {
      enchantments[enchantment.statType] =
        (enchantments[enchantment.statType] ?? 0) + enchantment.value;
    }

    for (const [statType, value] of Object.entries(enchantments) as [StatType, number][]) {
      stats[statType] = (stats[statType] ?? 0) * (1 + value);
    }

    for (const [statType, value] of Object.entries(definition.uniqueAbsoluteValues ?? {}) as [
      StatType,
      number,
    ][]) {
      stats[statType] = (stats[statType] ?? 0) + value;
    }

    return stats;
  }

  calculateTotalItemRelativeStats(
    items: Partial<Record<ItemSlot, ItemInstanceDTO>>,
    characterClass: CharacterClass,
  ) {
    const stats: Partial<Record<StatType, number>> = {};

    for (const item of Object.values(items)) {
      if (!item) continue;
      if (item.itemCategory === 'SET') continue;
      const definition = this.gameDataService.gameData.items[characterClass][item.itemType];
      for (const [statType, value] of Object.entries(definition.uniqueRelativeValues ?? {}) as [
        StatType,
        number,
      ][]) {
        stats[statType] = (stats[statType] ?? 0) + value;
      }
    }

    return stats;
  }

  calculateTotalSetAbsoluteStats(
    equippedSets: Record<string, Set<string>>,
    characterClass: CharacterClass,
  ) {
    const stats: Partial<Record<StatType, number>> = {};

    for (const [setType, equippedItems] of Object.entries(equippedSets)) {
      const setDefinition = this.gameDataService.gameData.sets[characterClass][setType];
      if (!setDefinition) continue;
      for (let i = 1; i <= equippedItems.size; i++) {
        for (const [statType, value] of Object.entries(
          setDefinition.baseValuesPerTier[i] ?? {},
        ) as [StatType, number][]) {
          stats[statType] = (stats[statType] ?? 0) + value;
        }
      }
    }

    return stats;
  }

  calculateTotalSetRelativeStats(
    equippedSets: Record<string, Set<string>>,
    characterClass: CharacterClass,
  ) {
    const stats: Partial<Record<StatType, number>> = {};

    for (const [setType, equippedItems] of Object.entries(equippedSets)) {
      const setDefinition = this.gameDataService.gameData.sets[characterClass][setType];
      if (!setDefinition) continue;
      for (let i = 1; i <= equippedItems.size; i++) {
        for (const [statType, value] of Object.entries(
          setDefinition.relativeValuesPerTier[i] ?? {},
        ) as [StatType, number][]) {
          stats[statType] = (stats[statType] ?? 0) + value;
        }
      }
    }

    return stats;
  }

  calculateRuneStats(runeTrinkets: RuneTrinketDTO[]) {
    const stats: Partial<Record<StatType, number>> = {};

    for (const runeTrinket of Object.values(runeTrinkets)) {
      for (const rune of Object.values(runeTrinket.runes)) {
        if (!rune) continue;
        const runeDefinition = this.gameDataService.gameData.runes[rune.runeType];
        for (const [statType, value] of Object.entries(runeDefinition.statsPerTier[rune.tier]) as [
          StatType,
          number,
        ][]) {
          stats[statType] = (stats[statType] ?? 0) + value;
        }
      }
    }

    return stats;
  }

  calculateJewelStats(jewelTrinkets: JewelTrinketDTO[], characterClass: CharacterClass) {
    const stats: Partial<Record<StatType, number>> = {};

    for (const jewelTrinket of Object.values(jewelTrinkets)) {
      for (const jewel of Object.values(jewelTrinket.jewels)) {
        if (!jewel) continue;
        const jewelDefinition =
          this.gameDataService.gameData.jewels[characterClass][jewel.jewelType];
        for (const [statType, value] of Object.entries(
          jewelDefinition.statsPerTier[jewel.tier] ?? {},
        ) as [StatType, number][]) {
          stats[statType] = (stats[statType] ?? 0) + value;
        }
      }
    }

    return stats;
  }

  calculateDragonStoneStats(dragonCrest: DragonCrestTrinketDTO) {
    const stats: Partial<Record<StatType, number>> = {};

    for (const dragonStone of Object.values(dragonCrest.dragonStones)) {
      if (!dragonStone) continue;

      const dragonStoneDefinition =
        this.gameDataService.gameData.dragonStones[dragonStone.dragonStoneType];

      for (const [statType, value] of Object.entries(
        dragonStoneDefinition.statsPerTier[dragonStone.tier],
      ) as [StatType, number][]) {
        stats[statType] = (stats[statType] ?? 0) + value;
      }
    }

    return stats;
  }

  calculateExperienceSkillTreeRelativeStats(
    character: CharacterDTO,
  ): Partial<Record<StatType, number>> {
    const stats: Partial<Record<StatType, number>> = {};

    if (character.classSkillLevel >= 1) {
      switch (character.characterClass) {
        case CharacterClass.SPELLWEAVER:
          if (character.classSkillType === ClassSkillType.BLOODMAGE)
            stats[StatType.DAMAGE] = 0.3 + (character.classSkillLevel - 1) * 0.05;
          break;
        case CharacterClass.DRAGONKNIGHT:
          if (character.classSkillType === ClassSkillType.QUICK_STRIKER)
            stats[StatType.ATTACK_SPEED] = 0.3 + (character.classSkillLevel - 1) * 0.05;
          else if (character.classSkillType === ClassSkillType.IMMOVEABLE_WALL)
            stats[StatType.ARMOR_VALUE] = 0.5 + (character.classSkillLevel - 1) * 0.05;
          break;
      }
    }

    if (character.masteryType === MasteryType.NONE || character.masteryLevel <= 0) return stats;

    const masteryResValue = 0.5 + (character.masteryLevel - 1) * 0.05;

    let masteryResType: StatType | null;

    switch (character.masteryType) {
      case MasteryType.FIRE:
        masteryResType = StatType.FIRE_RESISTANCE;
        break;
      case MasteryType.ICE:
        masteryResType = StatType.ICE_RESISTANCE;
        break;
      case MasteryType.LIGHTNING:
        masteryResType = StatType.LIGHTNING_RESISTANCE;
        break;
      case MasteryType.POISON:
        masteryResType = StatType.POISON_RESISTANCE;
        break;
      default:
        masteryResType = null;
    }

    if (masteryResType !== null) stats[masteryResType] = masteryResValue;

    const masteryResistanceTypes: StatType[] = [
      StatType.FIRE_RESISTANCE,
      StatType.ICE_RESISTANCE,
      StatType.LIGHTNING_RESISTANCE,
      StatType.POISON_RESISTANCE,
    ];

    for (const stat of masteryResistanceTypes) {
      if (stat !== masteryResType) stats[stat] = -0.25;
    }

    return stats;
  }

  calculateWisdomStats(
    wisdomSkills: Record<WisdomSkillType, WisdomSkillInstanceDTO>,
  ): Partial<Record<StatType, number>> {
    const stats: Partial<Record<StatType, number>> = {};

    Object.entries(wisdomSkills).forEach(([skillType, instance]) => {
      const definition = this.gameDataService.gameData.wisdomSkills[skillType as WisdomSkillType];

      if (definition.statType === null) return;

      const skillStats =
        instance.currentLevel * definition.increasePerLevel + definition.firstLevelBonus;

      stats[definition.statType] = skillStats;
    });

    return stats;
  }

  calculateCollectorBagStats(collectorBagBuffs: CollectorBagCategoryBonusInstanceDTO[]) {
    const stats: Partial<Record<StatType, number>> = {};
    for (const collectorBagCategoryBonus of Object.values(collectorBagBuffs)) {
      if (!collectorBagCategoryBonus) continue;
      const collectorBagCategoryDefinition =
        this.gameDataService.gameData.collectorBagBuffs[collectorBagCategoryBonus.category];
      for (let i = 0; i < collectorBagCategoryBonus.tier; i++) {
        const collectorBagBuff = collectorBagCategoryDefinition.bonuses[i];
        for (const [statType, value] of Object.entries(collectorBagBuff.stats) as [
          StatType,
          number,
        ][]) {
          stats[statType] = (stats[statType] ?? 0) + value;
        }
      }
    }
    return stats;
  }
}
