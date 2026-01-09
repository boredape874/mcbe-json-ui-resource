import { world } from '@minecraft/server';
import { skillPage} from './main';
import { checkForFoodCooldown } from './functions/food';
import { enableCrossbowV2 } from './functions/bow';
//handles special tool functionality that custom components cannot support. However this does not implement arm swing, sound
world.afterEvents.itemUse.subscribe((eventData) => {
    const item = eventData.itemStack;
    const player = eventData.source;
    //checkForFoodCooldown(player, item);
    //unloadCrossbow(player, item);
    //enableCrossbowV2(player, item);
    if (eventData.itemStack.typeId == "runecraft:stat_tracker") {
        skillPage(eventData.source);
    }
})

world.beforeEvents.itemUse.subscribe((eventData) => {
    const item = eventData.itemStack;
    const player = eventData.source;
    //if(cancelCrossbowUse(player, item)) eventData.cancel = true;
    /*if(foodList.some(([id]) => id === item.typeId)) {
        //player.sendMessage(`you cannot eat for another ${player.getDynamicProperty('food_cooldown') / 20} seconds`)
        eventData.cancel = true;
    }*/
})