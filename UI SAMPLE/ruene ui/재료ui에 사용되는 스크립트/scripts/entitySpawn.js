import { world, system } from '@minecraft/server';
import { fallingBlock } from './functions/falling_blocks';

world.afterEvents.entitySpawn.subscribe((eventData) => {
    const entity = eventData?.entity;
    if(!entity) return;
    //if(entity.typeId === 'runecraft:falling_anvil') fallingBlock(entity, dimension);
    if(entity.isValid) (entity.typeId == 'minecraft:slime' || entity.typeId == 'minecraft:magma_cube') ? setHealthSlime(entity) : entity?.setDynamicProperty('health', entity?.getComponent("minecraft:health")?.currentValue);
}) 

function setHealthSlime(entity) {
const movement = entity.getComponent('minecraft:movement').currentValue;
    if(movement > 0.59 && movement < 0.65) entity.setDynamicProperty('health', entity.getComponent("minecraft:health")?.currentValue);
    else if(movement > 0.39 && movement < 0.65) entity.setDynamicProperty('health', 4);
    else entity.setDynamicProperty('health', 1);
}