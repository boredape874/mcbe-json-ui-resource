import { drainStamina } from './stamina'; 

export function checkForLungeEnchant(player, item) {
    const lungeEnchantment = item?.getComponent('minecraft:enchantable')?.getEnchantment('lunge');
    if(lungeEnchantment && player.getComponent('minecraft:player.hunger').currentValue == 20) drainStamina(player, player.getDynamicProperty('stamina'), lungeEnchantment.level * 275);
}