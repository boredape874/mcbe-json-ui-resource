import { world } from '@minecraft/server';
import { thievingSystem } from './functions/thieving';
import { cureVillager } from './functions/potions';

world.afterEvents.playerInteractWithEntity.subscribe((eventData) => {
    const player = eventData.player;
    const entity = eventData.target;
    const item = eventData.itemStack;
    thievingSystem(player, entity);
    cureVillager(player, entity, item);
})