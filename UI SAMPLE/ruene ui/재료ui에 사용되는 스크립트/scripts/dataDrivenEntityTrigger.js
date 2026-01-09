import { world } from '@minecraft/server';
import {pickUpArrows} from './functions/bow';

//handles picking up arrows that have been fired
world.afterEvents.dataDrivenEntityTrigger.subscribe((eventData) => {
    const triggerId = eventData.eventId;
    const entity = eventData.entity;

    pickUpArrows(triggerId, entity);
});
