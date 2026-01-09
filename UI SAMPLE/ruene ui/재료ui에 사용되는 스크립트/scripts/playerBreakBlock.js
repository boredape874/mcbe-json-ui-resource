import { world } from '@minecraft/server';
import { miningSkillCheck } from './functions/mining';

world.beforeEvents.playerBreakBlock.subscribe((eventData) => {
    const player = eventData.player;
    const block = eventData.block;
    const blockLocation = block.location;
    const item = eventData?.itemStack;
    eventData.cancel = miningSkillCheck(player, block, blockLocation, item) || false;
})