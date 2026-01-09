import { world } from '@minecraft/server';
import { checkForShieldParticle } from './functions/combat'
import { checkTools } from './functions/equipment';
import { timeoutCraftingHud } from './functions/crafting';

world.afterEvents.entityHitEntity.subscribe((eventData) => {
    const hitEntity = eventData.hitEntity;
    const damagingEntity = eventData.damagingEntity;
    if(hitEntity.typeId == 'minecraft:player') {
        checkForShieldParticle(hitEntity, eventData.damagingEntity, hitEntity.getComponent("minecraft:health").currentValue);
        if(damagingEntity.__isCrafting) {
            damagingEntity.sendMessage(`§o§7%crafting.cancel.combat`)
            timeoutCraftingHud(damagingEntity);
        }
    }

    if(damagingEntity.typeId == 'minecraft:player') {
        checkTools(damagingEntity);
        if(damagingEntity.__isCrafting) {
            damagingEntity.sendMessage(`§o§7%crafting.cancel.combat`)
            timeoutCraftingHud(damagingEntity);
        }
    }
    //handles shield blocking
    /*if (eventData.hitEntity?.typeId == "minecraft:player") {
        checkForShieldParticle(eventData.hitEntity)
        const location = ({ x: eventData.hitEntity.location.x, y: eventData.hitEntity.getHeadLocation().y + 1.0, z: eventData.hitEntity.location.z });
        if (eventData.hitEntity.getDynamicProperty('health') == eventData.hitEntity.getComponent("minecraft:health").currentValue) {
            eventData.hitEntity.dimension.spawnParticle('runecraft:block_hitsplat', location)
        }
        eventData.hitEntity.setDynamicProperty('health', eventData.hitEntity.getComponent("minecraft:health").currentValue)
    }*/
})