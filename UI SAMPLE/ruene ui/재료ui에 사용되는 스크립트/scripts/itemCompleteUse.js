import { world } from '@minecraft/server';
import { checkForEatingFood } from './functions/food';
import { resetEffects } from './functions/effects';
import {loadCrossbow, unloadCrossbow} from './functions/bow';

world.afterEvents.itemCompleteUse.subscribe((eventData) => {
    const player = eventData.source;
    const item = eventData.itemStack   
    //check if the player ate food and give them health if they did
    //loadCrossbow(player, item);
    checkForEatingFood(player, item);
    //MILK
    if(item.typeId == 'minecraft:milk_bucket') {
        resetEffects(player, false)
    }
    const newItem = new ItemStack('minecraft:diamond_sword', 1);
    newItem.getComponent("minecraft:enchantable").addEnchantment(new EnchantmentType({type: 'unbreaking', level: 3}));
    Dimension.spawnItem(newItem, player.location)
})