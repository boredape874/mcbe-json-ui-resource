import { world, ItemStack, system } from "@minecraft/server"

//To add a new mob head, add them to this array using the inserted format. Nothing else is needed.
const mobHeadArray = [
    //[item identifier, block identifier, sound]
    ["runecraft:witch_head", "runecraft:witch_head_block", "mob.witch.ambient"],
    ["runecraft:panda_head", "runecraft:panda_head_block", "mob.panda.eat"],
    ["runecraft:panda_head_brown", "runecraft:panda_head_brown_block", "mob.panda.sneeze"],
    ["runecraft:llama_head_white", "runecraft:llama_head_white_block", "mob.llama.idle"],
    ["runecraft:llama_head_gray", "runecraft:llama_head_gray_block", "mob.llama.hurt"],
    ["runecraft:llama_head_brown", "runecraft:llama_head_brown_block", "mob.llama.spit"],
    ["runecraft:llama_head_cream", "runecraft:llama_head_cream_block", "mob.llama.angry"],
    ["runecraft:koala_head", "runecraft:koala_head_block", "hey_everyone"],
    ["runecraft:arxance_head", "runecraft:arxance_head_block", "mob.panda.sneeze"]

]

export function getPreciseRotation(playerYRotation) {
    if (playerYRotation < 0) playerYRotation += 360;
    const rotation = Math.round(playerYRotation / 22.5);
    return rotation !== 16 ? rotation : 0;
}

export function mobHeadSound(block) {
    const blockBelow = block.below(1);
    const currentRedstonePower = blockBelow.getRedstonePower();
    if(blockBelow.typeId == "minecraft:noteblock" && currentRedstonePower > 0 && !block.permutation.getState("runecraft:is_powered")) {
        block.setPermutation(block.permutation.withState("runecraft:is_powered", true))
        for (const mobHead of mobHeadArray) {
            if (mobHead[1] == block.typeId) {
                block.dimension.playSound(mobHead[2], block.location)
            }
        }
    }
    if(currentRedstonePower == 0) block.setPermutation(block.permutation.withState("runecraft:is_powered", false))
    return;
}

export function deleteBlockIfSilkTouched(player, blockIdentifier, blockLocation) {
    //drop the item version of the block
    for (const mobHead of mobHeadArray) {
        if (mobHead[1] == blockIdentifier) {
            player.dimension.spawnItem(new ItemStack(mobHead[0], 1), blockLocation);
        }
    }
    //delete the block if the players held item has silk touch
    const item = player.getComponent("minecraft:inventory").container?.getItem(player.selectedSlotIndex);
    if (!item) return;
    const hasSilkTouch = item.getComponent("minecraft:enchantable")?.hasEnchantment("silk_touch");
    if (!hasSilkTouch) return;
    const blocksAtLocation = player.dimension.getEntitiesAtBlockLocation(blockLocation)
    for (const block of blocksAtLocation) {
        if (blockIdentifier == block.getComponent("minecraft:item").itemStack.typeId) {
            block.kill();
            return;
        }
    }
}

export function checkMobHeadNoteblock(block) {
    const aboveBlock = block.above(1);
    if(block.typeId == "minecraft:noteblock") {
        for (let i = 0; i < mobHeadArray.length; i++) {
            if (aboveBlock.typeId == mobHeadArray[i][1]) {
                system.run(() => {
                    aboveBlock.dimension.playSound(mobHeadArray[i][2], aboveBlock.location)
                })
            }
        }
    }
    return;
}

export function checkMobHeadExplode(impactedBlocksArray, dimension) {
    for (let i = 0; i < impactedBlocksArray.length; i++) {
        for (let x = 0; x < mobHeadArray.length; x++) {
            const block = dimension.getBlock(impactedBlocksArray[i]);
            if (block.typeId == mobHeadArray[x][1]) {
                const blockLocation = ({ x: block.location.x + 0.5, y: block.location.y + 0.4, z: block.location.z + 0.5 });
                system.run(() => {
                    dimension.spawnItem(new ItemStack(mobHeadArray[x][0], 1), blockLocation)
                })
                break;
            }
        }
    }
    return;
}

export function checkForPandaHeadDrop(deadEntity, damageSource, dimension) {
    if(deadEntity.typeId != 'minecraft:panda' && damageSource?.typeId != 'minecraft:player') return;
    const location = deadEntity.location;
    const offsetLocation = { x: location.x + 0.5, y: location.y + 0.5, z: location.z + 0.5 };
    if(deadEntity?.nameTag == 'Estrongel' || deadEntity?.nameTag == 'estrongel') {
        dimension.spawnItem(new ItemStack("runecraft:koala_head", 1), offsetLocation)
    }
    else if (damageSource.getComponent('minecraft:inventory').container.getItem(damageSource.selectedSlotIndex).typeId == 'minecraft:bamboo') {
        if(deadEntity.getComponent("minecraft:variant").value != 4) {
            dimension.spawnItem(new ItemStack("runecraft:panda_head", 1), offsetLocation)
        }
        else {
            dimension.spawnItem(new ItemStack("runecraft:panda_head_brown", 1), offsetLocation)
        }
    }
    return;
}
