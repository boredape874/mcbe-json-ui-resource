import { world, system, BiomeTypes } from '@minecraft/server';
import { bowMechanicsCheck } from './functions/bow';
import { unloadCrossbow, disableCrossbow, enableCrossbowV2, loadCrossbowV2 } from './functions/bow';
//handles special tool functionality that custom components cannot support. However this does not implement arm swing, sound
world.afterEvents.itemStartUse.subscribe((eventData) => {
    const item = eventData.itemStack;
    const player = eventData.source;

    //enableCrossbowV2(player, item);
    //disableCrossbow(player, item);
    //check for entity first, if no entity, check for block. if entity, show entity health and any other important stats
    if(item.typeId == "minecraft:spyglass") {
        //player stops using the spyglass
        const spyGlassUse = world.afterEvents.itemStopUse.subscribe((eventData) => {
            system.clearRun(spyglass);
            world.afterEvents.itemStopUse.unsubscribe(spyGlassUse);
        })

        const biomes = BiomeTypes.getAll();
        const spyglass = system.runInterval(() => {
            //check for entity
            const entities = player.getEntitiesFromViewDirection();
            if(entities.length > 0) {
                const entity = entities[0].entity;
                
                const location = entity.location;
                if(entity.hasComponent('minecraft:item')) {
                    const item = entity.getComponent('minecraft:item').itemStack;
                    const lore = item.getLore();
                    return player.onScreenDisplay.setActionBar(`§6${!item.nameTag ? formatIdentifierToText(item.typeId) : item.nameTag}${lore.length > 0 ? (`\n`+lore.join(`\n`)) : ''}\n§7X:§c${Math.round(location.x)} §7Y:§a${Math.round(location.y)} §7Z:§b${Math.round(location.z)}§r\n§7Biome: §s${getCurrentBiome(entity.dimension, location, biomes)}`)
                } 
                const health = entity.getComponent("minecraft:health");
                const currentHealth = health.currentValue;
                const maxHealth = health.effectiveMax;
                const colorCode = getHealthColor(currentHealth/maxHealth)
                player.onScreenDisplay.setActionBar(`§6${entity.nameTag == '' ? formatIdentifierToText(entity.typeId) : entity.nameTag}\n§7Health: ${colorCode}${roundToTenth(currentHealth)}§7/${colorCode}${roundToTenth(maxHealth)}\n§7X:§c${Math.round(location.x)} §7Y:§a${Math.round(location.y)} §7Z:§b${Math.round(location.z)}§r\n§7Biome: §s${getCurrentBiome(entity.dimension, location, biomes)}`)
            }
            else {
             const block = player?.getBlockFromViewDirection()?.block;
             if(block) {
                if(player.dimension.getBlock(block.location)) {
                    const location = block.location;
                    //const tags = block.getTags();
                    //disease
                    //growth state
                    //fertilizer
                    /*if(tags.includes('plant')) {
                        const growTextArray = [
                            'Small',
                            'Medium',
                            'Large',
                            'Full Grown'
                        ];
                        const fertilizerTextArray = [
                            'Not Fertilized',
                            'Fertilized (Basic)',
                            'Fertilized (Improved)',
                            'Fertilized (Advanced)'
                        ];
                        const blockPermutation = block.permutation;
                        const growthState = blockPermutation.getState('runecraft:growth_stage');
                        const isDiseased = blockPermutation.getState('runecraft:is_diseased');
                        const fertilizerLevel = blockPermutation.getState('runecraft:fertilizer_level');    
                        const diseaseText = isDiseased ? 'Diseased' : 'Healthy';
                        const growthText = growTextArray[growthState];
                        const fertilizeText = fertilizerTextArray[fertilizerLevel];
                        player.onScreenDisplay.setActionBar(`§6${formatIdentifierToText(block.typeId)}\n§7X:§c${Math.round(location.x)} §7Y:§a${Math.round(location.y)} §7Z:§b${Math.round(location.z)}§r\n§7Biome: §s${getCurrentBiome(block.dimension, location, biomes)}`)
                    }*/
                    player.onScreenDisplay.setActionBar(`§6${formatIdentifierToText(block.typeId)}\n§7X:§c${Math.round(location.x)} §7Y:§a${Math.round(location.y)} §7Z:§b${Math.round(location.z)}§r\n§7Biome: §s${getCurrentBiome(block.dimension, location, biomes)}`)
                    
                }
             }
            }
        }, 1)
    }
    bowMechanicsCheck(player, item);
})

world.afterEvents.itemStopUse.subscribe((eventData) => {
})

world.afterEvents.itemReleaseUse.subscribe((eventData) => {
    const duration = eventData.useDuration;
    const item = eventData.itemStack;
})
function getCurrentBiome(dimension, location, biomes) {
    for(const currentBiome of biomes) {
        const biome = dimension.findClosestBiome(location, currentBiome.id, {boundingSize: {x: 64, y: 64, z: 64}});
        if(biome != undefined) {
            return formatIdentifierToText(currentBiome.id);
        }
    }
    return 
}

function getBiomeSet(dimension, location, biomes) {
    let biomeSet = [];
    for(let i = 0; i < biomes.length; i++) {
        const biome = dimension.findClosestBiome(location, biomes[i].id, {boundingSize: {x: 64, y: 64, z: 64}});
        if(biome != undefined) {
            biomeSet.push(biomes[i].id)
        }
    }
    return biomeSet;
}

function formatIdentifierToText(string) {
    const prefixRemoved = string.split(':')[1];
    let words = prefixRemoved.split('_');
    for(let i = 0; i < words.length; i++) {
        words[i] = words[i].charAt(0).toUpperCase() + words[i].slice(1);
    }
    return words.join(' ')
}

function roundToTenth(number) {
    return Math.round(number * 10) / 10;
}


function getHealthColor(percentage) {
    if(percentage > 0.75) return '§a'
    else if(percentage > 0.5) return '§e'
    else if(percentage > 0.25) return '§6'
    else return '§c'
}

/*world.afterEvents.itemUse.subscribe((eventData) => {
    if(eventData.itemStack.typeId == 'minecraft:wooden_shovel') {
        const player = eventData.source;
        const location = player.location;
        const viewDirection = player.getViewDirection();
        const adjustedLocation = {
            x: location.x - 0.5,
            y: location.y + 1,
            z: location.z
        }
        const projectile = player.dimension.spawnEntity('minecraft:egg', adjustedLocation);
        const velocity = {
            x: viewDirection.x * 1.5,
            y: viewDirection.y,
            z: viewDirection.z * 1.5
        }
        player.playSound('random.pop');
        projectile.applyImpulse(velocity)
    }

})

world.afterEvents.projectileHitBlock.subscribe((eventData) => {
    eventData.dimension.setBlockType(eventData.getBlockHit().block.location, 'minecraft:air')
})*/