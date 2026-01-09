import { world, system, ItemStack } from "@minecraft/server";

const fallingBlockList = [
    {
        id: "runecraft:anvil",
        fallingId: "runecraft:falling_anvil",
        rotationValues: {
            north: 270,
            east: 0,
            south: 90,
            west: 180
        },
        landingSound: "random.anvil_land",
        breakingSound: "dig.stone",
        particle: "runecraft:anvil_break"
    }
]

const canReplaceList = [
    'minecraft:air',
    'minecraft:structure_void',
    'minecraft:water',
    'minecraft:flowing_water',
    'minecraft:bubble_column',
    'minecraft:lava',
    'minecraft:flowing_lava',
    'minecraft:fire',
    'minecraft:soul_fire',
    'minecraft:vine',
    'minecraft:glow_lichen',
    'minecraft:deadbush',
    'minecraft:short_grass',
    'minecraft:dry_grass',
    'minecraft:tall_dry_grass',
    'minecraft:sea_grass',
    'minecraft:tall_grass',
    'minecraft:fern',
    'minecraft:large_fern',
    'minecraft:seagrass',
    'minecraft:warped_roots',
    'minecraft:crimson_roots',
    'minecraft:nether_sprouts',
    'minecraft:leaf_litter',
    'minecraft:light_block_0',
    'minecraft:light_block_1',
    'minecraft:light_block_2',
    'minecraft:light_block_3',
    'minecraft:light_block_4',
    'minecraft:light_block_5',
    'minecraft:light_block_6',
    'minecraft:light_block_7',
    'minecraft:light_block_8',
    'minecraft:light_block_9',
    'minecraft:light_block_10',
    'minecraft:light_block_11',
    'minecraft:light_block_12',
    'minecraft:light_block_13',
    'minecraft:light_block_14',
    'minecraft:light_block_15'
]

const canDestroyList = [
'minecraft:moss_carpet', 'minecraft:pale_moss_carpet', 'minecraft:pale_hanging_moss',
    'minecraft:acacia_sapling', 'minecraft:bamboo_sapling', 'minecraft:birch_sapling',
    'minecraft:cherry_sapling', 'minecraft:dark_oak_sapling', 'minecraft:jungle_sapling',
    'minecraft:mangrove_propagule', 'minecraft:pale_oak_sapling', 'minecraft:oak_sapling',
    'minecraft:spruce_sapling', 'minecraft:kelp', "minecraft:kelp_plant", 'minecraft:sea_pickle', 'minecraft:reeds',
    'minecraft:nether_wart', 'minecraft:twisting_vines', 'minecraft:warped_fungus',
    'minecraft:crimson_fungus', 'minecraft:brown_mushroom', 'minecraft:red_mushroom',
    'minecraft:small_dripleaf_block', 'minecraft:snow_layer', 'minecraft:cocoa', 'minecraft:wheat', 
    'minecraft:potatoes', 'minecraft:carrots', 'minecraft:beetroot', 'minecraft:pumpkin_stem',
    'minecraft:melon_stem', 'minecraft:pitcher_crop', 'minecraft:torchflower_crop', 'minecraft:sweet_berry_bush',
    'minecraft:brain_coral', 'minecraft:brain_coral_fan', 'minecraft:brain_coral_wall_fan',
    'minecraft:bubble_coral', 'minecraft:bubble_coral_fan', 'minecraft:bubble_coral_wall_fan',
    'minecraft:fire_coral', 'minecraft:fire_coral_fan', 'minecraft:fire_coral_wall_fan',
    'minecraft:horn_coral', 'minecraft:horn_coral_fan', 'minecraft:horn_coral_wall_fan',
    'minecraft:tube_coral', 'minecraft:tube_coral_fan', 'minecraft:tube_coral_wall_fan',
    'minecraft:dead_brain_coral', 'minecraft:dead_brain_coral_fan', 'minecraft:dead_brain_coral_wall_fan',
    'minecraft:dead_bubble_coral', 'minecraft:dead_bubble_coral_fan', 'minecraft:dead_bubble_coral_wall_fan',
    'minecraft:dead_fire_coral', 'minecraft:dead_fire_coral_fan', 'minecraft:dead_fire_coral_wall_fan',
    'minecraft:dead_horn_coral', 'minecraft:dead_horn_coral_fan', 'minecraft:dead_horn_coral_wall_fan',
    'minecraft:dead_tube_coral', 'minecraft:dead_tube_coral_fan', 'minecraft:dead_tube_coral_wall_fan',
    'minecraft:dandelion', 'minecraft:poppy', 'minecraft:blue_orchid', 'minecraft:allium', 'minecraft:azure_bluet',
    'minecraft:red_tulip', 'minecraft:orange_tulip', 'minecraft:white_tulip', 'minecraft:pink_tulip', 'minecraft:oxeye_daisy',
    'minecraft:cornflower', 'minecraft:lily_of_the_valley', 'minecraft:sunflower', 'minecraft:lilac', 
    'minecraft:rose_bush', 'minecraft:peony', 'minecraft:pitcher_plant', 'minecraft:pink_petals',
    'minecraft:wither_rose', 'minecraft:torchflower', 'minecraft:open_eyeblossom', 'minecraft:closed_eyeblossom', 'minecraft:wildflower', 'minecraft:waterlily', 'minecraft:white_carpet', 'minecraft:orange_carpet', 'minecraft:magenta_carpet', 'minecraft:light_blue_carpet', 'minecraft:yellow_carpet', 'minecraft:lime_carpet', 'minecraft:pink_carpet', 'minecraft:gray_carpet', 'minecraft:light_gray_carpet', 'minecraft:cyan_carpet', 'minecraft:purple_carpet', 'minecraft:blue_carpet', 'minecraft:brown_carpet', 'minecraft:green_carpet', 'minecraft:red_carpet', 'minecraft:black_carpet',
    'minecraft:small_amethyst_bud', 'minecraft:medium_amethyst_bud', 'minecraft:large_amethyst_bud', 'minecraft:amethyst_cluster', 'minecraft:rail', 'minecraft:powered_rail', 'minecraft:detector_rail', 'minecraft:activator_rail', 'minecraft:turtle_egg', 'minecraft:twisting_vines_plant', 'minecraft:torch', 'minecraft:soul_torch', 'minecraft:redstone_torch', 'minecraft:copper_torch', 'minecraft:lantern', 'minecraft:soul_lantern', 'minecraft:copper_lantern' 
]
//1. add as slight delay before turning them into a block (entity desync thing)
//2. add a filter list that the entity can still be spawned on and the anvil will be considered "falling"
//3. Accumulate damage that any entity will receive if the anvil hits them while it's falling
//waterlogging

export function checkForFallingBlock(block, dimension) {
    const blockId = block.typeId;
    const isPassableOrDestroyableBlock = canReplaceList.includes(block.below(1).typeId);
    if (!isPassableOrDestroyableBlock) return;


    const fallingBlock = fallingBlockList.find((entry) => entry.id === blockId);
    const blockCardinalDirection = block.permutation.getState('minecraft:cardinal_direction');
    const rotationValue = fallingBlock.rotationValues[blockCardinalDirection];
    const blockLocation = block.bottomCenter();
    dimension.setBlockType(blockLocation, 'minecraft:air');
    const entity = dimension.spawnEntity(fallingBlock.fallingId, blockLocation, { initialRotation: rotationValue });
    entity.setProperty('runecraft:direction', blockCardinalDirection);

}



const gravityPerTick = -0.08;       // vanilla acceleration
const terminalVelocity = -3.92;     // max speed

//get all of the blocks in a vertical column
export function fallingBlock(entity, dimension) {
    const fallingBlock = fallingBlockList.find((entry) => entry.fallingId === entity.typeId);
    let velocity = 0;
    const fallingInterval = system.runInterval(() => {
        const entityLocation = entity.location;
        const entityLocationOffset = {x: entityLocation.x, y: entityLocation.y - 1, z: entityLocation.z}
        const blockBelow = dimension.getBlock(entityLocationOffset);
        const isInDestroyList = canDestroyList.includes(blockBelow.typeId);

        velocity = Math.max(velocity + gravityPerTick, terminalVelocity);
        entity.applyImpulse({ x: 0, y: velocity / 20, z: 0 }); 

        //world.sendMessage(`${blockBelow.typeId} ${JSON.stringify(entity.getVelocity())}`)

        if(isInDestroyList) {
            
            system.runTimeout(() => {
                dimension.spawnItem(new ItemStack(fallingBlock.id, 1), entity.location);
                dimension.spawnParticle(fallingBlock.particle, entity.location);
                dimension.playSound(fallingBlock.breakingSound, entity.location);
                entity.triggerEvent('despawn');
            }, 8)
            system.clearRun(fallingInterval)
        }
        //THIS ONLY CHECKS IF VELOCITY OF THE ENTITY IS 0, NOT ACTUALLY ON THE GROUND
        else if (entity.isOnGround) {
            system.runTimeout(() => {
                dimension.setBlockType(entity.location, fallingBlock.id);
                const block = dimension.getBlock(entity.location);
                block.setPermutation(block.permutation.withState('minecraft:cardinal_direction', entity.getProperty('runecraft:direction')));

                dimension.playSound(fallingBlock.landingSound, entity.location);
                entity.triggerEvent('despawn');

            }, 5)
            system.clearRun(fallingInterval)
        }
    }, 1)
}

