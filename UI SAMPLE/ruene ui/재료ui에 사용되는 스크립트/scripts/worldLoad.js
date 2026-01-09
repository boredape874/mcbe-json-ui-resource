import { world } from '@minecraft/server';
import { createScoreboards } from './functions/scoreboardsAndProperties';
import { systemMessages } from './functions/messages';

world.afterEvents.worldLoad.subscribe((eventData) => {
    systemMessages();
    createScoreboards();
})
