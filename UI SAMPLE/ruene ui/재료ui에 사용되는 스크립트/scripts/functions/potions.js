import { world, ItemStack, MolangVariableMap, system } from '@minecraft/server'
import { getPlayerScore } from './scoreboardsAndProperties';

export function lastSip(player, tags) {
    if (!tags.includes('last_sip')) return;
    const inventory = player.getComponent('minecraft:inventory').container;
    for (let i = 0; i < inventory.size; i++) {
        let currentItem = inventory.getItem(i);
        if (currentItem?.typeId == 'minecraft:glass_bottle' && currentItem?.amount < 64) {
            return inventory.setItem(i, new ItemStack('minecraft:glass_bottle', currentItem.amount + 1));
        }
    }
    return inventory.addItem(new ItemStack('minecraft:glass_bottle', 1));

}

//basic and enhanced
export function cure(entity) {
    entity?.removeEffect('darkness');
    entity?.removeEffect('mining_fatigue');
    entity?.removeEffect('blindness');
    entity?.removeEffect('nausea');
    entity?.removeEffect('poison');
    entity?.removeEffect('slowness');
    entity?.removeEffect('weakness');
    entity?.removeEffect('wither');
    entity?.removeEffect('oozing');
    entity?.removeEffect('fatal_poison');
    entity?.removeEffect('infested');
    entity?.removeEffect('hunger');
    entity?.removeEffect('wind_charged');
    return;
}

export function cureVillagerFromBlock(entity) {
    if ((Math.random() * 100) > 70) entity.triggerEvent('villager_converted');
    return;
}

//enhanced only function
export function cureVillager(player, entity, item) {
    if (entity.typeId == 'minecraft:zombie_villager_v2' && !entity.hasComponent('minecraft:is_shaking')) {
        const tags = item.getTags();
        if (!tags?.includes('enhanced_cure')) return;
        const test = lastSip(player, tags);
        if ((Math.random() * 100) > 70) {
            player.sendMessage(`%curePotion.success`);
            entity.triggerEvent('villager_converted');
        }
        else {
            player.sendMessage(`%curePotion.fail`);
        };
        const inventory = player.getComponent("minecraft:inventory").container;

        if (!tags?.includes('last_sip')) {
            const itemString = item.typeId;
            let lastValue = itemString[itemString.length - 1];
            const newPotionStack = itemString.replace(lastValue, lastValue - 1)
            inventory.setItem(player.selectedSlotIndex, new ItemStack(newPotionStack, 1))
        }
        else {
            inventory.setItem(player.selectedSlotIndex, undefined);
        }
    }
}

export function leap(player) {
    const viewDirection = player.getViewDirection();
    const horizontalForce = {
        x: viewDirection.x * 3,
        z: viewDirection.z * 3
    }
    return player.applyKnockback(horizontalForce, viewDirection.y * 1.5);
}

export function enhancedLeap(player) {
    const viewDirection = player.getViewDirection();
    const horizontalForce = {
        x: viewDirection.x * 6,
        z: viewDirection.z * 6
    }
    return player.applyKnockback(horizontalForce, viewDirection.y * 3);
}

export function darkness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('darkness');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('darkness', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function blindness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('blindness');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('blindness', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function fireResistance(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('fire_resistance');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('fire_resistance', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function grow(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('size_change_duration') + timeToAdd;
    if (player.getDynamicProperty('size_change_amplifier') == 3) {
        player.setDynamicProperty('size_change_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.triggerEvent('runecraft:size_3')
        player.setDynamicProperty('size_change_amplifier', 3);
        player.setDynamicProperty('size_change_duration', timeToAdd);
    }
}

export function enhancedGrow(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('size_change_duration') + timeToAdd;
    if (player.getDynamicProperty('size_change_amplifier') == 4) {
        player.setDynamicProperty('size_change_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.triggerEvent('runecraft:size_4')
        player.setDynamicProperty('size_change_amplifier', 4);
        player.setDynamicProperty('size_change_duration', timeToAdd);
    }
}
export function shrink(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('size_change_duration') + timeToAdd;
    if (player.getDynamicProperty('size_change_amplifier') == 1) {
        player.setDynamicProperty('size_change_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.triggerEvent('runecraft:size_1')
        player.setDynamicProperty('size_change_amplifier', 1);
        player.setDynamicProperty('size_change_duration', timeToAdd);
    }
}

export function enhancedShrink(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('size_change_duration') + timeToAdd;
    if (player.getDynamicProperty('size_change_amplifier') == 2) {
        player.setDynamicProperty('size_change_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.triggerEvent('runecraft:size_2')
        player.setDynamicProperty('size_change_amplifier', 2);
        player.setDynamicProperty('size_change_duration', timeToAdd);
    }
}

export function haste(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('haste');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('haste', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedHaste(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('haste');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('haste', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function infested(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('infested');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('infested', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}


export function invisibility(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('invisibility');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('invisibility', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function jumpBoost(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('jump_boost');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = effect?.duration ?? 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('jump_boost', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedJumpBoost(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('jump_boost');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('jump_boost', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function levitation(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('levitation');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('levitation', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedLevitation(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('levitation');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('levitation', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function nightVision(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('night_vision');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('night_vision', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function oozing(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('oozing');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('oozing', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function poison(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('poison');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('poison', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedPoison(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('poison');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('poison', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function prayer(player) {
    const prayerIncreaseAmount = (8 * (getPlayerScore(player, 'prayer_level') / 3))
    return player.getDynamicProperty('prayer') + prayerIncreaseAmount > player.getDynamicProperty('max_prayer') ? player.setDynamicProperty('prayer', player.getDynamicProperty('max_prayer')) : player.setDynamicProperty('prayer', player.getDynamicProperty('prayer') + prayerIncreaseAmount);
}

export function enhancedPrayer(player) {
    const prayerIncreaseAmount = (16 * (getPlayerScore(player, 'prayer_level') / 3))
    return player.getDynamicProperty('prayer') + prayerIncreaseAmount > player.getDynamicProperty('max_prayer') ? player.setDynamicProperty('prayer', player.getDynamicProperty('max_prayer')) : player.setDynamicProperty('prayer', player.getDynamicProperty('prayer') + prayerIncreaseAmount);
}

export function selfDestruct(player) {
    return player.dimension.createExplosion(player.location, 3, { allowUnderwater: true, breaksBlocks: true, causesFire: true });
}

export function enhancedSelfDestruct(player) {
    return player.dimension.createExplosion(player.location, 6, { allowUnderwater: true, breaksBlocks: true, causesFire: true });
}

export function roar(player) {
    const nearbyEntities = player.dimension.getEntities({ location: player.location, maxDistance: 6 }).filter(e => e.id != player.id);
    for (const entity of nearbyEntities) {
        const playerLocation = player.location;
        const entityLocation = entity.location;

         let dx = entityLocation.x - playerLocation.x;
         let dz = entityLocation.z - playerLocation.z;
         
         const magnitude = Math.hypot(dx, dz);
         if (magnitude !== 0) {
             dx /= magnitude;
             dz /= magnitude;
         }
 
         const knockbackVector = { x: dx * 0.8, z: dz * 0.8 };
 
        if (entity.hasComponent('minecraft:item')) entity.applyImpulse({x:dx / 4, y:1, z:dz / 4})
        else entity.applyKnockback(knockbackVector, 0.8)
    }
}

export function enhancedRoar(player) {
    const nearbyEntities = player.dimension.getEntities({ location: player.location, maxDistance: 6 }).filter(e => e.id != player.id);
    for (const entity of nearbyEntities) {
        const playerLocation = player.location;
        const entityLocation = entity.location;
         let dx = entityLocation.x - playerLocation.x;
         let dz = entityLocation.z - playerLocation.z;
         
         const magnitude = Math.hypot(dx, dz);
         if (magnitude !== 0) {
             dx /= magnitude;
             dz /= magnitude;
         }
 
         const knockbackVector = { x: dx * 1.6, z: dz * 1.6 };
 
        if (entity.hasComponent('minecraft:item')) entity.applyImpulse({x:dx / 4, y:1, z:dz / 4})
        else entity.applyKnockback(knockbackVector, 1.6)
    }
}

export function slowFalling(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('slow_falling');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('slow_falling', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function slowness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('slowness');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('slowness', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedSlowness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('slowness');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('slowness', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function stamina(player) {
    return player.getDynamicProperty('stamina') + 2750 > 10000 ? player.setDynamicProperty('stamina', 10000) : player.setDynamicProperty('stamina', player.getDynamicProperty('stamina') + 2750)
}

export function enhancedStamina(player) {
    return player.getDynamicProperty('stamina') + 4500 > 10000 ? player.setDynamicProperty('stamina', 10000) : player.setDynamicProperty('stamina', player.getDynamicProperty('stamina') + 4500)
}

export function strength(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('strength');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('strength', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedStrength(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('strength');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('strength', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function swiftness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('speed');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('speed', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedSwiftness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('speed');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('speed', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function teleport(entity) {
 const players = world.getAllPlayers();
    let closestDistance, closestPlayerLocation;
    for (const currentPlayer of players) {
        if (currentPlayer.name == entity.name) continue;
        const playerLocation = entity.location;
        const currentPlayerLocation = currentPlayer.location;
        const distance = Math.hypot(playerLocation.x - currentPlayerLocation.x, playerLocation.y - currentPlayerLocation.y, playerLocation.z - currentPlayerLocation.z);
        if (distance < 250 && (distance < closestDistance || !closestDistance)) {
            closestDistance = distance;
            closestPlayerLocation = {x:currentPlayerLocation.x, y:currentPlayerLocation.y + 1, z:currentPlayerLocation.z};
        }
    }
    if (!closestDistance) {
        entity.sendMessage('§o§7%potion.tp.fail');
    }
    else {
        const dimension = entity.dimension;
        dimension.playSound('mob.shulker.teleport', entity.location);
        entity.teleport(closestPlayerLocation);
        system.runTimeout(() => {
            dimension.playSound('mob.shulker.teleport', closestPlayerLocation);

        }, 1)
    }
}

export function enhancedTeleport(entity) {
    const players = world.getAllPlayers();
    let closestDistance, closestPlayerLocation;
    for (const currentPlayer of players) {
        if (currentPlayer.name == entity.name) continue;
        const playerLocation = entity.location;
        const currentPlayerLocation = currentPlayer.location;
        const distance = Math.hypot(playerLocation.x - currentPlayerLocation.x, playerLocation.y - currentPlayerLocation.y, playerLocation.z - currentPlayerLocation.z);
        if (distance < 500 && (distance < closestDistance || !closestDistance)) {
            closestDistance = distance;
            closestPlayerLocation = {x:currentPlayerLocation.x, y:currentPlayerLocation.y + 1, z:currentPlayerLocation.z};
        }
    }
    if (!closestDistance) {
        entity.sendMessage('§o§7%potion.tp.fail');
    }
    else {
        const dimension = entity.dimension;
        dimension.playSound('mob.shulker.teleport', entity.location);
        entity.teleport(closestPlayerLocation);
        system.runTimeout(() => {
            dimension.playSound('mob.shulker.teleport', closestPlayerLocation);

        }, 1)
    }
}

export function chickenTransformation(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('transformation_duration') + timeToAdd;
    if (player.getDynamicProperty('transformation_amplifier') == 1) {
        player.setProperty('runecraft:transformation', 1)
        player.setDynamicProperty('transformation_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.setDynamicProperty('transformation_amplifier', 1);
        player.triggerEvent('runecraft:transformation_1');
        player.setProperty('runecraft:transformation', 1);
        player.setDynamicProperty('transformation_duration', timeToAdd == 1 ? 3 : timeToAdd);
        player.playSound("poof");
        player.dimension.spawnParticle("runecraft:transformation", { x: player.location.x, y: player.location.y, z: player.location.z }, new MolangVariableMap())
    }
}

export function cowTransformation(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('transformation_duration') + timeToAdd;
    if (player.getDynamicProperty('transformation_amplifier') == 2) {
        player.setProperty('runecraft:transformation', 2)
        player.setDynamicProperty('transformation_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.setDynamicProperty('transformation_amplifier', 2);
        player.triggerEvent('runecraft:transformation_2');
        player.setProperty('runecraft:transformation', 2);
        player.setDynamicProperty('transformation_duration', timeToAdd == 1 ? 3 : timeToAdd);
        player.playSound("poof");
        player.dimension.spawnParticle("runecraft:transformation", { x: player.location.x, y: player.location.y, z: player.location.z }, new MolangVariableMap())
    }
}
export function creeperTransformation(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('transformation_duration') + timeToAdd;
    if (player.getDynamicProperty('transformation_amplifier') == 5) {
        player.setProperty('runecraft:transformation', 5)
        player.setDynamicProperty('transformation_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.setDynamicProperty('transformation_amplifier', 5);
        player.triggerEvent('runecraft:transformation_5');
        player.setProperty('runecraft:transformation', 5);
        player.setDynamicProperty('transformation_duration', timeToAdd == 1 ? 3 : timeToAdd);
        player.playSound("poof");
        player.dimension.spawnParticle("runecraft:transformation", { x: player.location.x, y: player.location.y, z: player.location.z }, new MolangVariableMap())
    }
}

export function pigTransformation(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('transformation_duration') + timeToAdd;
    if (player.getDynamicProperty('transformation_amplifier') == 3) {
        player.setProperty('runecraft:transformation', 3)
        player.setDynamicProperty('transformation_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.setDynamicProperty('transformation_amplifier', 3);
        player.triggerEvent('runecraft:transformation_3');
        player.setProperty('runecraft:transformation', 3);
        player.setDynamicProperty('transformation_duration', timeToAdd == 1 ? 3 : timeToAdd);
        player.playSound("poof");
        player.dimension.spawnParticle("runecraft:transformation", { x: player.location.x, y: player.location.y, z: player.location.z }, new MolangVariableMap())
    }
}

export function salmonTransformation(player, timeToAdd, timeLimit) {
    const durationTotal = player.getDynamicProperty('transformation_duration') + timeToAdd;
    if (player.getDynamicProperty('transformation_amplifier') == 4) {
        player.setProperty('runecraft:transformation', 4)
        player.setDynamicProperty('transformation_duration', durationTotal >= timeLimit ? timeLimit : durationTotal);
    }
    else {
        player.setDynamicProperty('transformation_amplifier', 4);
        player.triggerEvent('runecraft:transformation_4');
        player.setProperty('runecraft:transformation', 4);
        player.setDynamicProperty('transformation_duration', timeToAdd == 1 ? 3 : timeToAdd);
        player.playSound("poof");
        player.dimension.spawnParticle("runecraft:transformation", { x: player.location.x, y: player.location.y, z: player.location.z }, new MolangVariableMap())
    }
}

export function waterBreathing(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('water_breathing');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('water_breathing', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function weakness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('weakness');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('weakness', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function enhancedWeakness(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('weakness');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 1) return;
    const currentDuration = currentAmplifier == 1 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('weakness', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 1 });
}

export function weaving(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('weaving');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('weaving', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function windCharged(player, timeToAdd, timeLimit) {
    const effect = player.getEffect('wind_charged');
    const currentAmplifier = effect?.amplifier ?? 0;
    if (currentAmplifier > 0) return;
    const currentDuration = currentAmplifier == 0 ? (effect?.duration ?? 0) : 0;
    const newDuration = currentDuration + ((timeToAdd == 1 && currentDuration == 0) ? 3 : timeToAdd);
    return player.addEffect('wind_charged', newDuration >= timeLimit ? timeLimit : newDuration, { amplifier: 0 });
}

export function surface(player) {
    const location = player.location;
    let alteredLocation;
    if (player.dimension.id == 'minecraft:nether') {
        let hitBlock = false;
        let currentBlockAbove = player.dimension.getBlock(player.location);
        while (!hitBlock) {
            if (currentBlockAbove.location.y > 124) return player.sendMessage(`§o§7%potion.tp.fail`)
            currentBlockAbove = currentBlockAbove.above(1);
            if (currentBlockAbove.typeId != 'minecraft:air') hitBlock = true;

        }
        while (hitBlock) {
            if (currentBlockAbove.location.y > 124) return player.sendMessage(`§o§7%potion.tp.fail`)
            currentBlockAbove = currentBlockAbove.above(1);
            if (currentBlockAbove.typeId == 'minecraft:air') hitBlock = false;
        }
        alteredLocation = { x: location.x, y: currentBlockAbove.y + 1, z: location.z }
    }
    else {
        const blockLocation = player.dimension.getTopmostBlock({ x: location.x, z: location.z });
        alteredLocation = { x: location.x, y: blockLocation.y + 2, z: location.z }
        if (blockLocation.y + 1 <= location.y) return player.sendMessage(`§o§7%potion.tp.fail`)
    }
    player.dimension.playSound('mob.shulker.teleport', location);
    player.teleport(alteredLocation);
    system.runTimeout(() => {
        player.dimension.playSound('mob.shulker.teleport', alteredLocation);

    }, 1)
    return;
}

export function below(player) {
    const location = player.location;
    let alteredLocation;
    let hitAir = false;
    let currentBlockBelow = player.dimension.getBlock({ x: location.x, y: location.y - 1, z: location.z });
    while (!hitAir) {
        currentBlockBelow = currentBlockBelow.below(1);
        if (currentBlockBelow.typeId == 'minecraft:air') {
            hitAir = true;
        }
        else if (currentBlockBelow.location.y < -63 && player.dimension.id == 'minecraft:overworld') {
            return player.sendMessage(`§o§7%potion.tp.fail`)
        }
        else if (currentBlockBelow.location.y < 3 && player.dimension.id == 'minecraft:nether') {
            return player.sendMessage(`§o§7%potion.tp.fail`)
        }
    }
    while (hitAir) {
        currentBlockBelow = currentBlockBelow.below(1);
        if (currentBlockBelow.typeId != 'minecraft:air') {
            hitAir = false;
        }
        else if (currentBlockBelow.location.y < -63 && player.dimension.id == 'minecraft:overworld') {
            return player.sendMessage(`§o§7%potion.tp.fail`)
        }
        else if (currentBlockBelow.location.y < 3 && player.dimension.id == 'minecraft:nether') {
            return player.sendMessage(`§o§7%potion.tp.fail`)
        }
        alteredLocation = { x: location.x, y: currentBlockBelow.location.y + 2, z: location.z }
    }

    player.dimension.playSound('mob.shulker.teleport', location);
    player.teleport(alteredLocation);
    system.runTimeout(() => {
        player.dimension.playSound('mob.shulker.teleport', alteredLocation);

    }, 1)
    return;
}

export function drinkSound(player) {
    player.dimension.runCommand('stopsound @s random.burp');
    player.playSound('bottle.empty');
}
