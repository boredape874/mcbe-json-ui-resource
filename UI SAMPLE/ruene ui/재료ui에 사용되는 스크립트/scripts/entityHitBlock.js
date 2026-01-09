import { world } from '@minecraft/server';
import { checkTools } from './functions/equipment';

world.afterEvents.entityHitBlock.subscribe((eventData) => {
    const player = eventData.damagingEntity;
    if(player.typeId == 'minecraft:player') {
        checkTools(player);
    }
})