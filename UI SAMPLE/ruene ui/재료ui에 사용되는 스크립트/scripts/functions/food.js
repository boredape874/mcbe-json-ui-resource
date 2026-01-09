import { world } from '@minecraft/server';


export function checkForEatingFood(player, item) {
    const potentialFood = foodList.find(([id]) => id === item?.typeId);
    if (!potentialFood) return;
    //if(cooldown.cooldownTicks > 0) return;
    const health = player.getComponent("minecraft:health");
    const currentHealth = health.currentValue;
    
    if (currentHealth + potentialFood[1] > health.effectiveMax) return health.setCurrentValue(health.effectiveMax);
    else return health.setCurrentValue(currentHealth + potentialFood[1]);
}

export function checkForFoodCooldown(player, item) {
    const potentialFood = foodList.find(([id]) => id === item?.typeId);
    if(!potentialFood) return;
    const cooldownComponent = item?.getComponent('minecraft:cooldown');
    if(!cooldownComponent) return;
    const remainingCooldown = cooldownComponent.getCooldownTicksRemaining(player);
    if(cooldownComponent.getCooldownTicksRemaining(player) < 280) {
        player.sendMessage(`You cannot eat for another ${Math.ceil(remainingCooldown / 20)} second(s).`)

    }
 
}

export const foodList = [
    //["minecraft:milk_bucket", 1],
    //["minecraft:carrot", 1],
    //["minecraft:beetroot", 1],
    //["minecraft:potato", 1],
    ["minecraft:cookie", 4],
    ["minecraft:dried_kelp", 4],
    ["minecraft:glow_berries", 4],
    ["minecraft:melon", 4],
    ["minecraft:melon_slice", 4],
    ["minecraft:sweet_berries", 4],
    ["minecraft:apple", 4],
    ["minecraft:clownfish", 8],
    ["minecraft:tropical_fish", 8],
    ["minecraft:fish", 8],
    ["minecraft:mutton", 8],
    ["minecraft:porkchop", 8],
    ["minecraft:salmon", 8],
    ["minecraft:cod", 8],
    ["minecraft:beef", 8],
    ["minecraft:rabbit", 8],
    ["minecraft:bread", 8],
    ["minecraft:chicken", 8],
    ["minecraft:baked_potato", 12],
    ["minecraft:cooked_fish", 16],
    ["minecraft:cooked_rabbit", 16],
    ["minecraft:cooked_salmon", 16],
    ["minecraft:cooked_cod", 16],
    ["minecraft:golden_carrot", 16],
    ["minecraft:cooked_mutton", 16],
    ["minecraft:cooked_beef", 16],
    ["minecraft:cooked_chicken", 16],
    ["minecraft:cooked_porkchop", 16],
    ["minecraft:pumpkin_pie", 16],
    ["minecraft:golden_carrot", 16],
    ["minecraft:rabbit_stew", 20],
    ["minecraft:mushroom_stew", 20],
    ["minecraft:beetroot_soup", 20]
]