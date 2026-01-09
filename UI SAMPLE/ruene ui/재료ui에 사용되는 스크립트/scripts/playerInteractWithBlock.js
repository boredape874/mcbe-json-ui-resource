import { world, system } from '@minecraft/server';
import { checkMobHeadNoteblock } from './functions/mobHeads';
import { cleanHerb} from './functions/potion_craft';
import { farmland, shovelFunctionality, logStripping } from "./functions/tools";
import { fletchingTableInfo } from "./functions/fletching_table/fletching_list";
import { craftMenu } from './functions/fletching_table/crafting';
world.beforeEvents.playerInteractWithBlock.subscribe((eventData) => {
    const block = eventData.block;
    const blockId = block.typeId;
    const player = eventData.player;
    const item = eventData?.itemStack;
    if((blockId == 'minecraft:mob_spawner' && item?.typeId == 'runecraft:bag_full_of_gems')) {
        eventData.cancel = true;
    }
    else if(blockId == "minecraft:cake") {
        const permutation = block.permutation;
        const biteCounter = permutation.getState('bite_counter');
        
        const health = player.getComponent("minecraft:health");
        const currentHealth = health.currentValue;
        if(currentHealth >= health.effectiveMax) return eventData.cancel = true;
        system.run(() => {
            if(biteCounter == 6) block.setType('minecraft:air');
            else block.setPermutation(permutation.withState('bite_counter', biteCounter + 1));
            player.playSound('random.burp');
            if(currentHealth + 2 > health.effectiveMax) health.setCurrentValue(health.effectiveMax);
            else health.setCurrentValue(currentHealth + 2);
        })
    }
    else if(blockId == 'minecraft:cauldron') {
        if(block.getComponent('minecraft:fluid_container')?.fillLevel > 0 && item?.hasTag('runecraft:grimy'))  {
            system.run(() => {
                cleanHerb(player, eventData.itemStack, block);
            })

        }
    }
    else if(blockId == 'minecraft:fletching_table' && eventData.isFirstEvent) {
        eventData.cancel = true;
        //this is only temporary and we will swap it with a custom block when complete
        system.run(() => {craftMenu(player, block, fletchingTableInfo);})
    }
    logStripping(player, item, block);
    shovelFunctionality(player, item, block);
    farmland(player, item, block);
    /*if(block.hasTag('plant')) {
        system.run(() => {
            const blockPermutation = block.permutation;
            block.setPermutation(blockPermutation.withState("runecraft:growth_stage", 3));
        })
    }*/
})

world.afterEvents.playerInteractWithBlock.subscribe((eventData) => {
    const block = eventData.block;
    checkMobHeadNoteblock(block);
})