import { world } from '@minecraft/server';
import { explosionDrops } from './functions/mining'
import { jukeboxDestroy } from './functions/jukebox';
import { checkMobHeadExplode} from './functions/mobHeads';

world.beforeEvents.explosion.subscribe((eventData) => {
    const source = eventData.source;
    const dimension = eventData.dimension;
    const impactedBlocks = eventData.getImpactedBlocks();
    explosionDrops(source, impactedBlocks);
    for(const block of impactedBlocks) {
        if(block.typeId == 'runecraft:jukebox') {
            jukeboxDestroy(block.permutation, block.location, dimension);
        }
    }
    checkMobHeadExplode(impactedBlocks, dimension);

})