import { world, MolangVariableMap, ItemStack, EquipmentSlot  } from "@minecraft/server";
import { getPlayerScore, giveSkillExperience } from "./scoreboardsAndProperties";
import { farming, checkForLevelUp } from "./experience.js";
import { shouldDamageItem, reduceDurability } from "./tools.js";

export function setFertilizerLevel(block) {
    const placedOn = block.below(1).typeId;
    const blockPermutation = block.permutation;
    if (placedOn == 'runecraft:fertile_soil') {
        block.setPermutation(blockPermutation.withState("runecraft:fertilizer_level", 1));
    }
    else if (placedOn == 'runecraft:rich_soil') {
        block.setPermutation(blockPermutation.withState("runecraft:fertilizer_level", 2));
    }
    else if (placedOn == 'runecraft:pristine_soil') {
        block.setPermutation(blockPermutation.withState("runecraft:fertilizer_level", 3));
    }
    //block.setPermutation(blockPermutation.withState("runecraft:growth_stage", 3));

}
export function plantGrow(block) {
    const blockPermutation = block.permutation;
    const growthState = blockPermutation.getState('runecraft:growth_stage');
    const isDiseasable = blockPermutation.getState('runecraft:is_diseasable');
    const isDiseased = blockPermutation.getState('runecraft:is_diseased');
    const fertilizerLevel = blockPermutation.getState('runecraft:fertilizer_level');
    if (growthState < 3) {
        if (isDiseased) {
            if (growthState > 0 && Math.random() * 100 < (10 - (fertilizerLevel * 2))) block.setPermutation(blockPermutation.withState('runecraft:growth_stage', growthState - 1));
        }
        else {
            
            const num1 = Math.random() * 10000;
            const num2 = Math.random() * 10000;

            if (num1 >= (9000 - (fertilizerLevel * 350))) return block.setPermutation(blockPermutation.withState("runecraft:growth_stage", growthState + 1));
            if (checkForWhiteRose(block)) return;
            if (num2 >= 9700 + (fertilizerLevel * 50) && isDiseasable) return block.setPermutation(blockPermutation.withState("runecraft:is_diseased", true));
        }
    }
    return;
}

export function diseaseParticle(block) {
    if (!block.permutation.getState('runecraft:is_diseased')) return;
    const blockLocation = block.location;
    block.dimension.spawnParticle('runecraft:plant_disease', { x: blockLocation.x + 0.5, y: blockLocation.y, z: blockLocation.z + 0.5 }, new MolangVariableMap());
    return;
}

export function whiteRoseParticle(block) {
    const blockLocation = block.location;
    block.dimension.spawnParticle('runecraft:white_rose_smoke', { x: blockLocation.x + 0.5, y: blockLocation.y, z: blockLocation.z + 0.5 }, new MolangVariableMap());
    return;
}

function checkForWhiteRose(block) {
    const whiteRose = block.north(1).typeId == 'runecraft:white_rose' || block.east(1).typeId == 'runecraft:white_rose' || block.south(1).typeId == 'runecraft:white_rose' || block.west(1).typeId == 'runecraft:white_rose' || block.west(1).north(1).typeId == 'runecraft:white_rose' || block.west(1).south(1).typeId == 'runecraft:white_rose' || block.east(1).north(1).typeId == 'runecraft:white_rose' || block.east(1).south(1).typeId == 'runecraft:white_rose'
    return whiteRose;
}
const plants = [
    {
        name: '%item.visadyme',
        tag: "visadyme",
        levelRequirement: 1,
        xp: 73,
        seed: 'runecraft:visadyme_seeds',
        herb: 'runecraft:grimy_visadyme'
    },
    {
        name: '%item.jumia',
        tag: "jumia",
        levelRequirement: 10,
        xp: 93,
        seed: 'runecraft:jumia_seeds',
        herb: 'runecraft:grimy_jumia'
    },
    {
        name: '%item.swiftine',
        tag: 'swiftine',
        levelRequirement: 13,
        xp: 99,
        seed: 'runecraft:swiftine_seeds',
        herb: 'runecraft:grimy_swiftine'
    },
    {
        name: '%item.bubblo',
        tag: 'bubblo',
        levelRequirement: 16,
        xp: 105,
        seed: 'runecraft:bubblo_seeds',
        herb: 'runecraft:grimy_bubblo'
    },
    {
        name: '%item.enhantoe',
        tag: 'enhantoe',
        levelRequirement: 17,
        xp: 107,
        seed: 'runecraft:enhantoe_seeds',
        herb: 'runecraft:grimy_enhantoe'
    },
    {
        name: '%item.slowent',
        tag: 'slowent',
        levelRequirement: 19,
        xp: 111,
        seed: 'runecraft:slowent_seeds',
        herb: 'runecraft:grimy_slowent'
    },
    {
        name: '%item.strontar',
        tag: 'strontar',
        levelRequirement: 22,
        xp: 117,
        seed: 'runecraft:strontar_seeds',
        herb: 'runecraft:grimy_strontar'
    },
    {
        name: '%item.windrill',
        tag: 'windrill',
        levelRequirement: 25,
        xp: 123,
        seed: 'runecraft:windrill_seeds',
        herb: 'runecraft:grimy_windrill'
    },
    {
        name: '%item.shapis',
        tag: 'shapis',
        levelRequirement: 43,
        xp: 159,
        seed: 'runecraft:shapis_seeds',
        herb: 'runecraft:grimy_shapis'
    },
    {
        name: '%item.endurill',
        tag: 'endurill',
        levelRequirement: 55,
        xp: 183,
        seed: 'runecraft:endurill_seeds',
        herb: 'runecraft:grimy_endurill'
    },
    {
        name: '%item.reveril',
        tag: "reveril",
        levelRequirement: 58,
        xp: 189,
        seed: 'runecraft:reveril_seeds',
        herb: 'runecraft:grimy_reveril'
    },
    {
        name: '%item.telerit',
        tag: 'telerit',
        levelRequirement: 70,
        xp: 201,
        seed: 'runecraft:telerit_seeds',
        herb: 'runecraft:grimy_telerit'
    }
]

//make it so breaking a diseased plant will not drop any seeds

//using shears on a diseased plant will reduce growth stage back 1 
export function harvestPlant(player, block) {
    const tags = block.getTags();
    const blockPermutation = block.permutation;
    const inventory = player.getComponent('minecraft:inventory').container;
    const heldItem = inventory.getItem(player.selectedSlotIndex);
    const isDiseased = blockPermutation.getState('runecraft:is_diseased');
    const growthState = blockPermutation.getState('runecraft:growth_stage');
    const blockLocation = block.location;
    const blockDimension = block.dimension;
    const blockLocationOffset = { x: blockLocation.x + 0.5, y: blockLocation.y + 0.4, z: blockLocation.z + 0.5 };
    if (isDiseased) {
        const tags = heldItem?.getTags();
        if (tags?.includes('cure') || tags?.includes('enhanced_cure')) {
            
            player.sendMessage(`§7%farming.cure`)
            player.playSound(`bucket.empty_water`, {location: player.location, pitch:2})
            block.setPermutation(blockPermutation.withState("runecraft:is_diseased", false));

            let lastValue = heldItem.typeId.slice(-1);
            const newItemId = heldItem.typeId.replace(lastValue, --lastValue);

            if(lastValue == 1) return inventory.setItem(player.selectedSlotIndex, new ItemStack('minecraft:glass_bottle', 1));
            return inventory.setItem(player.selectedSlotIndex, new ItemStack(newItemId, 1));

        }
        else if (heldItem?.typeId == 'minecraft:shears') {
            blockDimension.playSound('mob.sheep.shear', blockLocationOffset);
            player.sendMessage(`§7%farming.trim`)
            return block.setPermutation(blockPermutation.withState("runecraft:is_diseased", false).withState("runecraft:growth_stage", growthState == 0 ? 0 : growthState - 1));
        }
        else return player.sendMessage(`§7%farming.diseased`);
    }
    if (growthState != 3) return player.sendMessage(`§7%farming.growing`)
    if (heldItem?.typeId != 'minecraft:shears') return player.sendMessage(`§7%farming.shears`)

    for (const plant of plants) {
        if (!tags.includes(plant.tag)) continue;
        const farmingLevel = getPlayerScore(player, 'farming_level');
        if (farmingLevel < plant.levelRequirement) return player.sendMessage(`%farming.lockedCraft1 §6${plant.levelRequirement}§7 %farming.lockedCraft2 §d${plant.name}§7.`);
        const levelDifference = farmingLevel > 99 ? 99 : farmingLevel - plant.levelRequirement;
        reduceDurability(player, heldItem, 1);
        blockDimension.playSound('mob.sheep.shear', blockLocationOffset);
        blockDimension.spawnItem(new ItemStack(plant.herb, calculateDrops(levelDifference, 1)), blockLocationOffset);
        const seedDrops = calculateDrops(levelDifference, 2);
        if(seedDrops > 0)  blockDimension.spawnItem(new ItemStack(plant.seed, seedDrops), blockLocationOffset);

        block.setPermutation(blockPermutation.withState("runecraft:growth_stage", 0));
        //gives xp to all skills in array
        giveSkillExperience(player, ['farming_xp_c', 'tot_farming_xp', 'total_xp'], plant.xp);

        //sends a message to player to tell them xp gained if toggled
        const experienceFilter = player.getDynamicProperty('experieexperience_hud_filternce_filter');
        if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${plant.xp} §r\uE10F §o%general.xp`)

        //checks if the player has gained enough xp to level up

        checkForLevelUp(player, [farming]);

        //player can harvest the plant

    }
    return;
}

function calculateDrops(levelDifference, type) {
    // Define base chances (adjustable)
    let baseChanceForOne = 0.8;  // 80% chance for 1 drop initially
    let baseChanceForTwo = 0.15; // 15% chance for 2 drops initially
    let baseChanceForThree = 0.05; // 5% chance for 3 drops initially

    // Max level difference for focusing on increasing 2 drops before 3 takes over
    let twoDropsMaxLevel = 10;
    let maxLevelDifference = 30; // Cap level at 30

    // Calculate how much to reduce the chance for 1 drop
    let oneDropReduction = Math.min(levelDifference / maxLevelDifference, 1) * 0.8;

    // Increase 2 drops chance rapidly up to twoDropsMaxLevel, then slow down and reduce after a point
    let twoDropIncrease;
    if (levelDifference <= twoDropsMaxLevel) {
        twoDropIncrease = (levelDifference / twoDropsMaxLevel) * 0.6;  // Rapid increase at first
    } else {
        let extraLevelDifference = levelDifference - twoDropsMaxLevel;
        twoDropIncrease = 0.6 + Math.min(extraLevelDifference / (maxLevelDifference - twoDropsMaxLevel), 1) * 0.15;
        if (levelDifference > 20) {
            // Begin reducing 2 drop chance slightly after level difference > 20
            twoDropIncrease -= (levelDifference - 20) * 0.02;
        }
    }

    // Increase 3 drops chance gradually and ensure it overtakes at higher levels
    let threeDropIncrease = Math.min(levelDifference / maxLevelDifference, 1) * 0.9; // More aggressive growth towards 3 drops

    // Update the chances
    let chanceForOne = baseChanceForOne - oneDropReduction;
    let chanceForTwo = baseChanceForTwo + twoDropIncrease;
    let chanceForThree = baseChanceForThree + threeDropIncrease;

    // Normalize the chances so they sum to 1
    let totalChance = chanceForOne + chanceForTwo + chanceForThree;
    chanceForOne /= totalChance;
    chanceForTwo /= totalChance;
    chanceForThree /= totalChance;

    const randomValue = Math.random();
    if (randomValue < chanceForOne) {
        return (type == 1 ? 1 : undefined);
    }
    else if (randomValue < chanceForOne + chanceForTwo) {
        return (type == 1 ? 2 : 1);
    }
    else {
        return (type == 1 ? 3 : 2);
    }
}

export function checkForCore(player) {
    const equippable = player.getComponent('minecraft:equippable')
    const offhandItem = equippable.getEquipment(EquipmentSlot['Offhand']);
    if(offhandItem?.typeId == 'runecraft:uncharged_wither_core') {
        if(!offhandItem.getDynamicProperty('remaining_charges')) offhandItem.setDynamicProperty('remaining_charges', 20);
        offhandItem.setDynamicProperty('remaining_charges', offhandItem.getDynamicProperty('remaining_charges') - 1);
        offhandItem.nameTag = `Uncharged Wither Core\n§7Can be charged while held in offhand by killing Wither Skeletons\nKills remaining: ${offhandItem.getDynamicProperty('remaining_charges')}`
        equippable.setEquipment(EquipmentSlot['Offhand'], offhandItem)
        if(offhandItem.getDynamicProperty('remaining_charges') == 0) {
            const newItem = new ItemStack('runecraft:charged_wither_core', 1);
            equippable.setEquipment(EquipmentSlot['Offhand'], newItem)
        }
        //give the item durability, cancel out it's ability to lose durability (if that garbage actually works now) if it doesn't work, use lore and set amount value
    }
}