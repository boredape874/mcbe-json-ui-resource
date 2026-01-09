import {world} from '@minecraft/server'
import {drainStamina} from './stamina';

const entityEffectList = [
    {
        id: "minecraft:husk",
        effect: reduceStamina
    },
    {
        id: "minecraft:stray",
        effect: slow
    },
    {
        id: "minecraft:parched",
        effect: reduceStamina
    }
]

export function checkForDamagingEntityEffects(attackingEntityId, attackedEntity) {
    const effect = entityEffectList.find(entry => entry.id === attackingEntityId);
    if(!effect) return;

    effect.effect(attackedEntity);
}

function reduceStamina(entity){
    drainStamina(entity, entity?.getDynamicProperty('stamina'), 1000);
}

function slow(entity) {
    entity.addEffect('slowness', 600);
}