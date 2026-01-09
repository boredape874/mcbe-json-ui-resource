import { world } from '@minecraft/server';

world.afterEvents.entityLoad.subscribe((eventData) => {
    const entity = eventData.entity;
    entity?.setDynamicProperty('health', entity?.getComponent("minecraft:health")?.currentValue);
})