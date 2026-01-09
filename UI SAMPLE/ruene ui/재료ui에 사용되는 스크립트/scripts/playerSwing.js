import { world } from '@minecraft/server';
import { checkForLungeEnchant } from './functions/spears';

world.afterEvents.playerSwingStart.subscribe((eventData) => {
    const player = eventData.player;
    const item = eventData.heldItemStack;
    checkForLungeEnchant(player, item);
})