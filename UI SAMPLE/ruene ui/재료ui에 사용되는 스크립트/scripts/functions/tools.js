import {world, system } from "@minecraft/server";
//array of all instant mine blocks (These do not reduce durability on items).
const instantMineableBlocks = [
    "minecraft:azalea",
    "minecraft:flowering_azalea",
    "minecraft:beetroot",
    "minecraft:cave_vines_body_with_berries",
    "minecraft:cave_vines_head_with_berries",
    "minecraft:tube_coral",
    "minecraft:tube_coral_fan",
    "minecraft:dead_tube_coral",
    "minecraft:dead_tube_coral_fan",
    "minecraft:brain_coral",
    "minecraft:brain_coral_fan",
    "minecraft:dead_brain_coral",
    "minecraft:dead_brain_coral_fan",
    "minecraft:bubble_coral",
    "minecraft:bubble_coral_fan",
    "minecraft:dead_bubble_coral",
    "minecraft:dead_bubble_coral_fan",
    "minecraft:horn_coral",
    "minecraft:horn_coral_fan",
    "minecraft:dead_horn_coral",
    "minecraft:dead_horn_coral_fan",
    "minecraft:fire_coral",
    "minecraft:fire_coral_fan",
    "minecraft:dead_fire_coral",
    "minecraft:dead_fire_coral_fan",
    "minecraft:deadbush",
    "minecraft:decorated_pot",
    "minecraft:end_rod",
    "minecraft:fern",
    "minecraft:large_fern",
    "minecraft:short_grass",
    "minecraft:tall_grass",
    "minecraft:sunflower",
    "minecraft:poppy",
    "minecraft:blue_orchid",
    "minecraft:allium",
    "minecraft:azure_bluet",
    "minecraft:orange_tulip",
    "minecraft:pink_tulip",
    "minecraft:red_tulip",
    "minecraft:white_tulip",
    "minecraft:oxeye_daisy",
    "minecraft:cornflower",
    "minecraft:lily_of_the_valley",
    "minecraft:yellow_flower",
    "minecraft:torchflower",
    "minecraft:wither_rose",
    "minecraft:lilac",
    "minecraft:peony",
    "minecraft:pitcher_plant",
    "minecraft:rose_bush",
    "minecraft:flower_pot",
    "minecraft:frog_spawn",
    "minecraft:crimson_fungus",
    "minecraft:warped_fungus",
    "minecraft:hanging_roots",
    "minecraft:honey_block",
    "minecraft:waterlily",
    "minecraft:melon_stem",
    "minecraft:brown_mushroom",
    "minecraft:red_mushroom",
    "minecraft:nether_wart",
    "minecraft:pink_petals",
    "minecraft:potatoes",
    "minecraft:pumpkin_stem",
    "minecraft:unpowered_repeater",
    "minecraft:powered_repeater",
    "minecraft:unpowered_comparator",
    "minecraft:powered_comparator",
    "minecraft:redstone_torch",
    "minecraft:redstone_wire",
    "minecraft:crimson_roots",
    "minecraft:warped_roots",
    "minecraft:oak_sapling",
    "minecraft:spruce_sapling",
    "minecraft:birch_sapling",
    "minecraft:jungle_sapling",
    "minecraft:acacia_sapling",
    "minecraft:dark_oak_sapling",
    "minecraft:cherry_sapling",
    "minecraft:scaffolding",
    "minecraft:seagrass",
    "minecraft:slime",
    "minecraft:small_dripleaf",
    "minecraft:soul_torch",
    "minecraft:spore_blossom",
    "minecraft:reeds",
    "minecraft:sweet_berry_bush",
    "minecraft:tnt",
    "minecraft:torch",
    "minecraft:trip_wire",
    "minecraft:tripwire_hook",
    "minecraft:twisting_vines",
    "minecraft:weeping_vines",
    "minecraft:wheat",
    "minecraft:carrots"
]

export const axeUseBlocks = [
    ["minecraft:acacia_log", 'use.wood'],
    ["minecraft:birch_log", 'use.wood'],
    ["minecraft:cherry_log", 'use.wood'],
    ["minecraft:dark_oak_log", 'use.wood'],
    ["minecraft:jungle_log", 'use.wood'],
    ["minecraft:mangrove_log", 'use.wood'],
    ["minecraft:oak_log", 'use.wood'],
    ["minecraft:pale_oak_log", 'use.wood'],
    ["minecraft:spruce_log", 'use.wood'],
    ["minecraft:warped_stem", 'use.stem'],
    ["minecraft:crimson_stem", 'use.stem'],
    ["minecraft:bamboo_block", 'step.bamboo_wood']
]

//accepts an integer value and returns true/false for whether a tool should reduce durability on an item.
export function shouldDamageItem(unbreakingLevel) {
    return 1 / (1 + (unbreakingLevel == undefined ? 0 : unbreakingLevel)) >= Math.random();
}

//accepts a block identifier and returns true/false for whether a block can reduce durability on an item.
export function isInstantMineableBlock(blockIdentifier) {
    return instantMineableBlocks.includes(blockIdentifier);
}

//accepts an entity, the item stack, and the damage that will be applied to the item. Also handles breaking the item if it were to run out of durability.
export function reduceDurability(entity, itemStack, damageAmount) {
    const durability = itemStack.getComponent("minecraft:durability");
    const inventory = entity.getComponent("minecraft:inventory").container;
    const unbreakingEnchantmentLevel = itemStack.getComponent("minecraft:enchantable").getEnchantment("unbreaking")?.level;
    if(!shouldDamageItem(unbreakingEnchantmentLevel)) return;
    if(durability.damage + damageAmount >= durability.maxDurability) return (inventory.setItem(entity.selectedSlotIndex, undefined), entity.playSound('random.break'))
    return (itemStack.getComponent("minecraft:durability").damage += damageAmount, inventory.setItem(entity.selectedSlotIndex, itemStack));
}

export function logStripping(player, item, block) {
    if(!item?.hasTag('minecraft:is_axe')) return;

    const blockId = block.typeId;
    for(const currentBlock of axeUseBlocks) {
        if(currentBlock[0] == blockId) {
            system.run(() => {
                player.playAnimation('animation.custom_swing');
                block.dimension.playSound(currentBlock[1], block.location);
                reduceDurability(player, item, 1);
            })
        }
    }
    return;
}

export function shovelFunctionality(player, item, block) {
    if(!item?.hasTag('minecraft:is_shovel')) return;

    const blockId = block.typeId;
    if((blockId == 'minecraft:grass_block' || blockId == 'minecraft:dirt') && block.above(1).typeId == 'minecraft:air') {
        system.run(() => {
            if(blockId == 'minecraft:dirt') {
                block.dimension.setBlockType(block.location, 'minecraft:grass_path');
            }
            player.playAnimation('animation.custom_swing');
            block.dimension.playSound('use.grass', block.location);
            reduceDurability(player, item, 1);
        })
    }
    else if(blockId == 'minecraft:campfire' || blockId == 'minecraft:soul_campfire') {
        const blockPermutation = block.permutation;
        const litState = blockPermutation.getState('extinguished');
        if(litState) return;
        system.run(() => {
            player.playAnimation('animation.custom_swing');
            block.dimension.playSound('extinguish.candle', block.location);
            block.setPermutation(blockPermutation.withState('extinguished', true));
            reduceDurability(player, item, 1);
        })
    }
    return;
}

export function farmland(player, item, block) {
    if(!item?.hasTag('minecraft:is_hoe')) return;
    const blockId = block.typeId;
    if((blockId == 'minecraft:grass_block' || blockId == 'minecraft:dirt' || blockId == 'minecraft:grass_path') && block.above(1).typeId == 'minecraft:air') {
        system.run(() => {
            player.playAnimation('animation.custom_swing');
            block.dimension.playSound('hit.gravel', block.location);
            reduceDurability(player, item, 1);
        })
    }
}

//useless
/*export function axeUse(blockIdentifier) {
    return axeUseBlocks.includes(blockIdentifier);
}*/