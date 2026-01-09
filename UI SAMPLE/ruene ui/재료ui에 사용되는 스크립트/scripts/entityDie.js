import { world, EquipmentSlot } from '@minecraft/server';
import { deactivatePrayers } from './functions/prayer';
import { setPlayerNameTag } from './main';
import { checkForPandaHeadDrop } from './functions/mobHeads';
import { resetEffects } from './functions/effects';
import { instantCancelCraftingHud } from './functions/crafting';
import { checkForCore } from './functions/farming';
import { retribution } from './functions/prayer'

world.afterEvents.entityDie.subscribe((eventData) => {
    //use try...catch because game is stupid and you cannot get the entities dimension after it has died for projectiles
    try { 
const deadEntity = eventData?.deadEntity;
    const deadEntityId = deadEntity?.typeId
    if(deadEntityId == 'minecraft:item' || deadEntityId == 'minecraft:shulker_bullet' || deadEntityId == 'minecraft:llama_spit') return;
    const damageSource = eventData?.damageSource;
    const dimension = deadEntity?.dimension;
    if(deadEntityId == 'minecraft:player') {
        
        if(deadEntity.getDynamicProperty('prayers_active')) {
            const prayerIds = [deadEntity.getDynamicProperty('prayer_one'), deadEntity.getDynamicProperty('prayer_two'), deadEntity.getDynamicProperty('prayer_three')];
            if(prayerIds.includes(22)) {
                retribution(deadEntity, undefined);
            }
            deadEntity.setDynamicProperty('prayers_active', false);
            deactivatePrayers(deadEntity, false);

        }
        deadEntity.setDynamicProperty('prayer', deadEntity.getDynamicProperty('max_prayer'))
        deadEntity.setDynamicProperty('deaths', deadEntity.getDynamicProperty('deaths') + 1);
        setPlayerNameTag(deadEntity);
        resetEffects(deadEntity, true);
        if(deadEntity.__isCrafting) {
            deadEntity.sendMessage(`§o§7%crafting.cancel.death`)
            instantCancelCraftingHud(deadEntity);
        }
        /*const equipment = deadEntity.getComponent('minecraft:equippable');
        if(equipment.getEquipment(EquipmentSlot['Offhand'])?.typeId === 'runecraft:totem_of_preservation') {
            equipment.setEquipment(EquipmentSlot['Offhand'], undefined);
        }
        else if(equipment.getEquipment(EquipmentSlot['Mainhand'])?.typeId === 'runecraft:totem_of_preservation') {
            equipment.setEquipment(EquipmentSlot['Mainhand'], undefined);
        }*/
    }
    if(damageSource.damagingEntity?.typeId == 'minecraft:player') {
        if(deadEntityId == 'minecraft:wither_skeleton') {
            checkForCore(damageSource.damagingEntity);
        }
    }
    checkForPandaHeadDrop(deadEntity, damageSource.damagingEntity, dimension);
    } catch(err) {}
    
})