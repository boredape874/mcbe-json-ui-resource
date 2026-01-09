import { ItemStack, system } from "@minecraft/server";
import { checkForLevelUp, digging, mining, woodcutting } from './experience';
import { getPlayerScore, giveSkillExperience } from './scoreboardsAndProperties.js';

//contains info for all mining skills (Mining, Woodcutting, Digging)
const miningList = [
    /*{
        //block identifier
        id: 'runecraft:rune_block',

        //level required to mine block
        requiredLevel: ['mining_level', 50],

        //tag group (for multi-dimension ores)
        group: 'runecraft:rune_ore_block',

        //whether it drops a single item or multiple (0 for single, 1 for ores like lapis/redstone)
        dropType: 0,

        //how much xp to give for the skill
        xp: 125
    }*/
    {
        id: ['runecraft:rune_ore_block', 'runecraft:nether_rune_ore_block', 'runecraft:end_rune_ore_block', 'runecraft:deepslate_rune_ore_block'],
        requiredLevel: ['mining_level', 50],
        group: 'rune_ore_block',
        drops: 'runecraft:rune_ore',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 6,
        xp: 125,
        warnMessage: '%levelCheck.miningRune'
    },
    {
        id: ['runecraft:gemstone_ore_block', 'runecraft:nether_gemstone_ore_block', 'runecraft:end_gemstone_ore_block', 'runecraft:deepslate_gemstone_ore_block'],
        requiredLevel: ['mining_level', 45],
        group: 'gemstone_ore_block',
        tool: 'is_pickaxe',
        drops: gemOutcomes,
        dropType: 0,
        orbs: 4,
        xp: 117,
        warnMessage: '%levelCheck.miningGemstone'
    },
    {
        id: ['runecraft:adamant_ore_block', 'runecraft:nether_adamant_ore_block', 'runecraft:end_adamant_ore_block', 'runecraft:deepslate_adamant_ore_block'],
        requiredLevel: ['mining_level', 40],
        group: 'adamant_ore_block',
        drops: 'runecraft:adamant_ore',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 4,
        xp: 110,
        warnMessage: '%levelCheck.miningAdamant'
    },
    {
        id: ['runecraft:redstone_ore_block', 'runecraft:nether_redstone_ore_block', 'runecraft:end_redstone_ore_block', 'runecraft:deepslate_redstone_ore_block'],
        requiredLevel: ['mining_level', 35],
        group: 'runecraft:redstone_ore_block',
        drops: 'minecraft:redstone',
        tool: 'is_pickaxe',
        dropType: 1,
        orbs: 3,
        xp: 102,
        warnMessage: '%levelCheck.miningRedstone'
    },
    {
        id: ['runecraft:lapis_lazuli_ore_block', 'runecraft:nether_lapis_lazuli_ore_block', 'runecraft:end_lapis_lazuli_ore_block', 'runecraft:deepslate_lapis_lazuli_ore_block'],
        requiredLevel: ['mining_level', 35],
        group: 'lapis_lazuli_ore_block',
        drops: 'minecraft:lapis_lazuli',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 3,
        xp: 102,
        warnMessage: '%levelCheck.miningLapis'
    },
    {
        id: ['runecraft:mithril_ore_block', 'runecraft:nether_mithril_ore_block', 'runecraft:end_mithril_ore_block', 'runecraft:deepslate_mithril_ore_block'],
        requiredLevel: ['mining_level', 30],
        group: 'mithril_ore_block',
        drops: 'runecraft:mithril_ore',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 3,
        xp: 95,
        warnMessage: '%levelCheck.miningMithril'
    },
    {
        id: ['runecraft:gold_ore_block', 'runecraft:nether_gold_ore_block', 'runecraft:end_gold_ore_block', 'runecraft:deepslate_gold_ore_block'],
        requiredLevel: ['mining_level', 15],
        group: 'gold_ore_block',
        drops: 'minecraft:raw_gold',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 2,
        xp: 72,
        warnMessage: '%levelCheck.miningGold'
    },
    {
        id: ['runecraft:iron_ore_block', 'runecraft:nether_iron_ore_block', 'runecraft:end_iron_ore_block', 'runecraft:deepslate_iron_ore_block', 'minecraft:deepslate_iron_ore', 'minecraft:iron_ore'],
        requiredLevel: ['mining_level', 10],
        group: 'iron_ore_block',
        drops: 'minecraft:raw_iron',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 1,
        xp: 65,
        warnMessage: '%levelCheck.miningIron'
    },
    {
        id: ['runecraft:coal_ore_block', 'runecraft:nether_coal_ore_block', 'runecraft:end_coal_ore_block', 'runecraft:deepslate_coal_ore_block'],
        requiredLevel: ['mining_level', 1],
        group: 'coal_ore_block',
        drops: 'minecraft:coal',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 1,
        xp: 50,
    },
    {
        id: ['runecraft:copper_ore_block', 'runecraft:nether_copper_ore_block', 'runecraft:end_copper_ore_block', 'runecraft:deepslate_copper_ore_block', 'minecraft:deepslate_copper_ore', 'minecraft:copper_ore'],
        requiredLevel: ['mining_level', 1],
        group: 'copper_ore_block',
        drops: 'minecraft:raw_copper',
        tool: 'is_pickaxe',
        dropType: 0,
        orbs: 1,
        xp: 50,
    },
    {
        id: ['minecraft:stone', 'minecraft:sandstone', 'minecraft:end_stone', 'minecraft:dripstone_block', 'minecraft:deepslate', 'minecraft:tuff', 'minecraft:pointed_dripstone', 'minecraft:netherrack', 'minecraft:basalt', 'minecraft:basalt', 'minecraft:blackstone', 'minecraft:crimson_nylium', 'minecraft:warped_nylium', 'minecraft:granite',
            'minecraft:diorite', 'minecraft:andesite', 'minecraft:terracotta', 'minecraft:white_terracotta', 'minecraft:red_terracotta', 'minecraft:lime_terracotta', 'minecraft:pink_terracotta', 'minecraft:gray_terracotta', 'minecraft:cyan_terracotta', 'minecraft:blue_terracotta', 'minecraft:brown_terracotta', 'minecraft:green_terracotta',
            'minecraft:black_terracotta', 'minecraft:orange_terracotta', 'minecraft:yellow_terracotta', 'minecraft:purple_terracotta', 'minecraft:magenta_terracotta', 'minecraft:light_blue_terracotta', 'minecraft:light_gray_terracotta'],
        requiredLevel: ['mining_level', 1],
        tool: 'is_pickaxe',
        xp: 3
    },
    {
        id: ['minecraft:quartz_ore'],
        requiredLevel: ['mining_level', 1],
        tool: 'is_pickaxe',
        xp: 25
    },
    {
        id: ['minecraft:amethyst_cluster'],
        requiredLevel: ['mining_level', 1],
        tool: 'is_pickaxe',
        xp: 125
    },
    {
        id: ['minecraft:small_amethyst_bud'],
        requiredLevel: ['mining_level', 1],
        tool: 'is_pickaxe',
        xp: 80
    },
    {
        id: ['minecraft:medium_amethyst_bud'],
        requiredLevel: ['mining_level', 1],
        tool: 'is_pickaxe',
        xp: 95
    },
    {
        id: ['minecraft:large_amethyst_bud'],
        requiredLevel: ['mining_level', 1],
        tool: 'is_pickaxe',
        xp: 110
    },
    {
        id: ['minecraft:clay', 'minecraft:dirt_with_roots', 'minecraft:dirt', 'minecraft:grass', 'minecraft:grass_block', 'minecraft:gravel', 'minecraft:mycelium', 'minecraft:podzol', 'minecraft:sand', 'minecraft:snow', 'minecraft:powder_snow', 'minecraft:soul_sand', 'minecraft:soul_soil'],
        requiredLevel: ['digging_level', 1],
        tool: 'is_shovel',
        xp: 60
    },
    {
        id: ['minecraft:log', 'minecraft:mangrove_log', 'minecraft:log2', 'minecraft:oak_log', 'minecraft:pale_oak_log', 'minecraft:dark_oak_log', 'minecraft:cherry_log', 'minecraft:birch_log', 'minecraft:spruce_log', 'minecraft:jungle_log', 'minecraft:acacia_log', 'minecraft:dark_oak_log', 'minecraft:crimson_stem', 'minecraft:warped_stem', 'minecraft:bamboo'],
        requiredLevel: ['woodcut_level', 1],
        tool: 'is_axe',
        xp: 80
    },
]

export function explosionDrops(source, impactedBlocks) {
    for (let i = 0; i < impactedBlocks.length; i++) {
        const impactedBlock = impactedBlocks[i];
        if (!impactedBlock.typeId.startsWith('runecraft:')) continue;
        for (const block of miningList) {
            if (!impactedBlock.hasTag(`${block.group}`)) continue;
            const chance = dropChance(source);
            dropItemfromExplosion(block, chance, impactedBlock);
        }
    }
    return;
}

function dropItemfromExplosion(block, chance, impactedBlock) {
    const blockLocation = impactedBlock.location;
    const dimension = impactedBlock.dimension;
    if ((Math.random() * chance) + 1 <= 2) {
        system.run(() => {
            dimension.spawnItem(new ItemStack(`${block.drops}`, 1), { x: blockLocation.x + 0.5, y: blockLocation.y + 0.4, z: blockLocation.z + 0.5 });
            if (block.tool == 'is_pickaxe') dimension.spawnEntity('minecraft:xp_orb', blockLocation);
        })
    }
    return;
}

function dropChance(source) {
    const id = source?.typeId;
    if (id == 'minecraft:creeper') {
        if (source.getComponent('minecraft:is_charged')) return 6;
        return 3;
    }
    if (id == 'minecraft:ender_crystal') return 6;
    return 1;
}

function gemOutcomes() {
    const number = (Math.random() * 128) + 1;
    if (number <= 60) return 'runecraft:uncut_opal_gem';
    if (number <= 90) return 'runecraft:uncut_jade_gem';
    if (number <= 105) return 'runecraft:uncut_red_topaz_gem';
    if (number <= 114) return 'runecraft:uncut_sapphire_gem';
    if (number <= 119) return 'runecraft:uncut_emerald_gem';
    if (number <= 124) return 'runecraft:uncut_ruby_gem';
    return 'runecraft:uncut_diamond_gem';
}

//function to summon specified number of xp orbs
function spawnXp(count, blockLocation, dimension) {
    system.run(() => {
        for (let i = 0; i < count; i++) {
            dimension.spawnEntity("minecraft:xp_orb", blockLocation);
        }
    })
    return;
};

function spawnItems(count, blockLocation, item, dimension) {
    system.run(() => {
        for (let i = 0; i < count; i++) {
            dimension.spawnItem(item, blockLocation);
        }
    })
    return;
};

export function miningSkillCheck(player, blockPermutation, blockLocation, item) {
    const enchantable = item?.getComponent('enchantable');
    if(enchantable?.hasEnchantment('silk_touch')) return;
    for(const miningListEntry of miningList) {
        if(!item?.hasTag(miningListEntry.tool)) continue;
        if(blockPermutation?.hasTag(`${miningListEntry?.group}`)) return miningListEntryFound(player, miningListEntry, blockLocation, enchantable.getEnchantment('fortune')?.level, blockPermutation.type.id);
        const idList = miningListEntry.id;
        for(let i = 0; i < idList.length; i++) {
            if(blockPermutation.type.id == idList[i]) return miningListEntryFound(player, miningListEntry, blockLocation, enchantable.getEnchantment('fortune')?.level, blockPermutation.type.id);
        }
    }
    return;
} 

function miningListEntryFound(player, entry, blockLocation, fortuneLevel, id) {
    if(player.getGameMode() == 'Creative') return player.sendMessage(`%gathering.experienceWarning`);
    const requirementMet = checkLevelRequirement(player, entry);
    if(!requirementMet) {
        system.run(() => {
            //fail sound
            player.playSound('random.pop', {pitch:0.1});
        })
        player.sendMessage(`${entry.warnMessage}`);
        return true;
    }
    const dropCount = getDropAmount(fortuneLevel, entry.dropType);
    const dimension = player.dimension;
    const locationOffset = ({ x: blockLocation.x + 0.5, y: blockLocation.y + 0.4, z: blockLocation.z + 0.5 });
    if(entry.drops) {
        const dropType = typeof entry.drops === 'function';
        if(dropType) {
            for(let i = 0; i < dropCount; i++) {
                spawnItems(1, locationOffset, new ItemStack(entry.drops(), 1), dimension);
            }
        }
        else {
            if(id.slice(0, id.indexOf(':')) != 'minecraft') spawnItems(dropCount, locationOffset, new ItemStack(entry.drops, 1), dimension);
        }        
        spawnXp(entry.orbs, locationOffset, dimension);
    }

    
    //add message and party hat
    const experienceFilter = player.getDynamicProperty('experience_hud_filter');
    if(entry.requiredLevel[0] == 'mining_level') {
        system.run(() => {
            giveSkillExperience(player, ['mining_xp_c', 'tot_mining_xp', 'total_xp'], entry.xp); 
            checkForLevelUp(player, [mining]);
        })
        if(!experienceFilter)  player.sendMessage(`\uE1FD§o§7+§a${entry.xp} \uE10C §r%general.xp`); 
        if(Math.round(Math.random() * 5000) == 1) system.run(() => {
            dimension.spawnItem(new ItemStack('runecraft:ore_party_hat', 1), locationOffset);
        })
    }
    if(entry.requiredLevel[0] == 'woodcut_level') {
        system.run(() => {
            giveSkillExperience(player, ['woodcutting_xp_c', 'tot_woodcut_xp', 'total_xp'], entry.xp); 
            checkForLevelUp(player, [woodcutting]);
        })
        if(!experienceFilter)  player.sendMessage(`\uE1FD§o§7+§a${entry.xp} \uE10D §r%general.xp`); 
        if(Math.round(Math.random() * 5000) == 1) 
            system.run(() => {
                dimension.spawnItem(new ItemStack('runecraft:tree_party_hat', 1), locationOffset);
            })

    }
    if(entry.requiredLevel[0] == 'digging_level') {
        system.run(() => {
            giveSkillExperience(player, ['digging_xp_c', 'tot_digging_xp', 'total_xp'], entry.xp); 
            checkForLevelUp(player, [digging]);
        })
        if(!experienceFilter)  player.sendMessage(`\uE1FD§o§7+§a${entry.xp} \uE10E §r%general.xp`); 
        if(Math.round(Math.random() * 5000) == 1)  system.run(() => {
            dimension.spawnItem(new ItemStack('runecraft:dirt_party_hat', 1), locationOffset);
        })
    }
    return;
}

function checkLevelRequirement(player, entry) {
    return getPlayerScore(player, entry.requiredLevel[0]) >= entry.requiredLevel[1];
}

function getDropAmount(fortuneLevel, dropType) {
    if(dropType == 0) return getDropAmountTypeZero(fortuneLevel);
    return getDropAmountTypeOne(fortuneLevel);
}
//calculates the chance to spawn ore
function getDropAmountTypeZero(fortuneLevel) {
    if(!fortuneLevel) return 1;
    const weight = Math.random() * ((3 * fortuneLevel) + (fortuneLevel > 1 ? (fortuneLevel == 2 ? 2 : 1): 0));
    if(weight >= 8) return 4;
    if(weight >= 6) return 3;
    if(weight >= 4) return 2;
    if(weight >= 2 && fortuneLevel == 1) return 2;
    return 1;
}

//used for ores with drop ranges similar to redstone/lapis
function getDropAmountTypeOne(fortuneLevel) {
    const weight = Math.random();
    switch(fortuneLevel) {
        case 1: return weight >= 0.67 ? 6 : (weight >= 0.33 ? 5 : 4);
        case 2: return weight >= 0.67 ? 4 : (weight >= 0.5 ? 5 : (weight >= 0.33 ? 6: 7));
        case 3: return weight >= 0.67 ? 4 : (weight >= 0.5 ? 5 : (weight >= 0.17 ? 8: 7));
        default: return weight >= 0.5 ?  5 : 4;
    }
}