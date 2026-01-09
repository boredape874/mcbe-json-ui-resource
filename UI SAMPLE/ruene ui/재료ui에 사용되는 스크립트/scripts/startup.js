import { system, world, CustomCommandParamType, CommandPermissionLevel, CustomCommandSource } from '@minecraft/server';
import { buryBones, prayerBlockInteract, prayerActivation } from './functions/prayer';
import { jukeboxInteract, jukeboxDestroy } from './functions/jukebox';
import { isInstantMineableBlock, reduceDurability, shouldDamageItem } from "./functions/tools";
import { brewingTableInteract, cleanHerb } from './functions/potion_craft';
import { mobHeadSound, deleteBlockIfSilkTouched, getPreciseRotation } from './functions/mobHeads';
import *  as Potions from './functions/potions';
import { plantGrow, diseaseParticle, harvestPlant, setFertilizerLevel, whiteRoseParticle } from './functions/farming';
import { fan } from './functions/fan';
import { transferLore } from './functions/inventoryHelperFunctions';
import { smith } from './functions/smithing/smith';
import { smelt } from './functions/smithing/smelt';
import { noteForm } from './functions/noting_table/noting_table';
import * as Commands from './functions/commands';

system.beforeEvents.startup.subscribe((eventData) => {
    const itemRegistry = eventData.itemComponentRegistry;
    const blockRegistry = eventData.blockComponentRegistry;
    //POTIONS
    itemRegistry.registerCustomComponent('runecraft:clean_herb', {
        onUseOn: (eventData) => {
            cleanHerb(eventData.source, eventData.itemStack, eventData.block);
        }
    })
    itemRegistry.registerCustomComponent('runecraft:cure', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.cure(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:leap', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.leap(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_leap', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedLeap(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:darkness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.darkness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:blindness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.blindness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:fire_resistance', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.fireResistance(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:grow', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.grow(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_grow', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedGrow(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:shrink', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.shrink(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_shrink', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedShrink(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:haste', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.haste(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_haste', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedHaste(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:infested', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.infested(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:invisibility', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.invisibility(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:jump_boost', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.jumpBoost(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_jump_boost', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedJumpBoost(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:levitation', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.levitation(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_levitation', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedLevitation(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:night_vision', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.nightVision(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:oozing', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.oozing(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:poison', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.poison(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_poison', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedPoison(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:prayer', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.prayer(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_prayer', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedPrayer(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:self_destruct', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.selfDestruct(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_self_destruct', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedSelfDestruct(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:roar', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.roar(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_roar', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedRoar(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:slow_falling', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.slowFalling(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:slowness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.slowness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_slowness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedSlowness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:stamina', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.stamina(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_stamina', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedStamina(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:strength', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.strength(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_strength', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedStrength(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:swiftness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.swiftness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_swiftness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedSwiftness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:teleport', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.teleport(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_teleport', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedTeleport(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:pig_transformation', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.pigTransformation(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:cow_transformation', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.cowTransformation(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:creeper_transformation', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.creeperTransformation(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:salmon_transformation', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.salmonTransformation(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:chicken_transformation', {
        onCompleteUse: (eventData) => {
            Potions.chickenTransformation(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:water_breathing', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.waterBreathing(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:weakness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.weakness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:enhanced_weakness', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.enhancedWeakness(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:weaving', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.weaving(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:wind_charged', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.windCharged(eventData.source, 4800, 36000);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:surface', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.surface(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    itemRegistry.registerCustomComponent('runecraft:below', {
        onCompleteUse: (eventData) => {
            Potions.drinkSound(eventData.source);
            Potions.below(eventData.source);
            Potions.lastSip(eventData.source, eventData.itemStack.getTags());
            const player = eventData.source;
            const usedItem = eventData.itemStack;
            const inventory = player.getComponent('minecraft:inventory').container;
            const newItemStack = inventory?.getItem(player.selectedSlotIndex);
            transferLore(player, inventory, newItemStack, usedItem.getLore());
        }
    })
    //PRAYER ITEMS
    itemRegistry.registerCustomComponent('runecraft:prayer_xp', {
        onUseOn: (eventData) => {
            buryBones(eventData.source, eventData.block, eventData.itemStack);
        }
    });
    itemRegistry.registerCustomComponent('runecraft:prayer_activation', {
        onUse: (eventData) => {
            prayerActivation(eventData.source, eventData?.itemStack);
        }
    });
    //TOOLS
    itemRegistry.registerCustomComponent('runecraft:sword', {
        onMineBlock: (eventData) => {
            if (!isInstantMineableBlock(eventData.minedBlockPermutation.type.id)) {
                reduceDurability(eventData.source, eventData.itemStack, 2);
            }
        },
        onBeforeDurabilityDamage: (eventData) => {
            if (shouldDamageItem(eventData.itemStack.getComponent("minecraft:enchantable").getEnchantment("unbreaking")?.level)) return eventData.durabilityDamage = 1;
            eventData.durabilityDamage = 0;
        }
    })
    itemRegistry.registerCustomComponent('runecraft:pickaxe', {
        onMineBlock: (eventData) => {
            if (!isInstantMineableBlock(eventData.minedBlockPermutation.type.id)) {
                reduceDurability(eventData.source, eventData.itemStack, 1);
            }
        },
        onBeforeDurabilityDamage: (eventData) => {
            if (shouldDamageItem(eventData.itemStack.getComponent("minecraft:enchantable").getEnchantment("unbreaking")?.level)) return eventData.durabilityDamage = 2;
            eventData.durabilityDamage = 0;
        }
    });

    //CANNOT IMPLEMENT: Durability loss and arm swing animation when used on wood logs (on Use fires AFTER and does not get the block being changed)
    //NOTE: Implemented in before itemUseOn event
    itemRegistry.registerCustomComponent('runecraft:axe', {
        onMineBlock: (eventData) => {
            if (!isInstantMineableBlock(eventData.minedBlockPermutation.type.id)) reduceDurability(eventData.source, eventData.itemStack, 1);
        },
        onBeforeDurabilityDamage: (eventData) => {
            if (shouldDamageItem(eventData.itemStack.getComponent("minecraft:enchantable").getEnchantment("unbreaking")?.level)) return eventData.durabilityDamage = 2;
            eventData.durabilityDamage = 0;
        }
    });
    itemRegistry.registerCustomComponent('runecraft:shovel', {
        onMineBlock: (eventData) => {
            if (!isInstantMineableBlock(eventData.minedBlockPermutation.type.id)) {
                reduceDurability(eventData.source, eventData.itemStack, 1);
            }
        },
        onBeforeDurabilityDamage: (eventData) => {
            if (shouldDamageItem(eventData.itemStack.getComponent("minecraft:enchantable").getEnchantment("unbreaking")?.level)) return eventData.durabilityDamage = 2;
            eventData.durabilityDamage = 0;
        }
    });
    itemRegistry.registerCustomComponent('runecraft:hoe', {
        onMineBlock: (eventData) => {
            if (!isInstantMineableBlock(eventData.minedBlockPermutation.type.id)) {
                reduceDurability(eventData.source, eventData.itemStack, 1);
            }
        },
        onBeforeDurabilityDamage: (eventData) => {
            if (shouldDamageItem(eventData.itemStack.getComponent("minecraft:enchantable").getEnchantment("unbreaking")?.level)) return eventData.durabilityDamage = 2;
            eventData.durabilityDamage = 0;
        }
    });
    itemRegistry.registerCustomComponent('runecraft:charged_wither_core', {
        onUseOn: (eventData) => {
            const block = eventData.block;
            const player = eventData.source;
            const inventory = player.getComponent("minecraft:inventory").container;
            const selectedSlotIndex = player.selectedSlotIndex;
            if (inventory.getItem(selectedSlotIndex)?.typeId != 'runecraft:charged_wither_core') return;
            if (block.typeId == 'minecraft:wither_rose') {
                block.setType('runecraft:white_rose');
                //add purify sound, breaking sound, and charging sound
                player.sendMessage(`%general.wither_core_shatter`)
                player.playSound(`random.glass`)
                player.getComponent('minecraft:inventory').container.setItem(selectedSlotIndex, undefined)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:noting_table', {
        onPlayerInteract: (eventData) => {
            noteForm(eventData.player, eventData.block.location);
        }
    })
    blockRegistry.registerCustomComponent('runecraft:anvil_interact', {
        onPlayerInteract: (eventData) => {
            smith(eventData.player, eventData.block.location);
        }
    });
     blockRegistry.registerCustomComponent('runecraft:furnace_interact', {
        onPlayerInteract: (eventData) => {
            smelt(eventData.player, eventData.block.location);
        }
    })
    blockRegistry.registerCustomComponent('runecraft:silk_touch_delete', {
        onPlayerBreak: (eventData) => {
            const block = eventData.block;
            deleteBlockIfSilkTouched(eventData.player, eventData.brokenBlockPermutation.type.id, { x: block.location.x + 0.5, y: block.location.y + 0.4, z: block.location.z + 0.5 })
        }
    })
    blockRegistry.registerCustomComponent('runecraft:brewing_table', {
        onPlayerInteract: (eventData) => {
            brewingTableInteract(eventData.player, eventData.block.location);
        }
    });
    blockRegistry.registerCustomComponent('runecraft:restore_prayer', {
        onPlayerInteract: (eventData) => {
            prayerBlockInteract(eventData.player, eventData.block);
        }
    });
    blockRegistry.registerCustomComponent('runecraft:jukebox', {
        onPlayerInteract: (eventData) => {
            jukeboxInteract(eventData.player, eventData.block, eventData.dimension);
        },
        onPlayerBreak: (eventData) => {
            jukeboxDestroy(eventData.brokenBlockPermutation, eventData.block.location, eventData.dimension);
        }
    });
    //mob heads
    blockRegistry.registerCustomComponent('runecraft:mob_heads', {
        beforeOnPlayerPlace: (eventData) => {
            eventData.permutationToPlace = eventData.permutationToPlace.withState('runecraft:rotation', getPreciseRotation(eventData.player.getRotation().y))
        },
        onTick: (eventData) => {
            mobHeadSound(eventData.block);
        },
        onPlayerBreak: (eventData) => {
            const block = eventData.block;

            deleteBlockIfSilkTouched(eventData.player, eventData.brokenBlockPermutation.type.id, { x: block.location.x + 0.5, y: block.location.y + 0.4, z: block.location.z + 0.5 })
        }
    });
    //potion soaked sponges
    blockRegistry.registerCustomComponent('runecraft:below', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            if (entity.__teleportCooldown > Date.now()) return;
            Potions.below(eventData.entity);
            entity.__teleportCooldown = Date.now() + 500;
        }
    })
    blockRegistry.registerCustomComponent('runecraft:surface', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            if (entity.__teleportCooldown > Date.now()) return;
            Potions.surface(entity);
            entity.__teleportCooldown = Date.now() + 500;
        }
    })
    blockRegistry.registerCustomComponent('runecraft:leap', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            Potions.leap(entity);
        }
    })
    blockRegistry.registerCustomComponent('runecraft:enhanced_leap', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            Potions.enhancedLeap(entity);
        }
    })
    blockRegistry.registerCustomComponent('runecraft:haste', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.haste(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_haste', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.enhancedHaste(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:cure', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.cure(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_cure', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.typeId == 'minecraft:zombie_villager_v2' && !entity.hasComponent('minecraft:is_shaking')) Potions.cureVillagerFromBlock(entity)
                Potions.cure(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:darkness', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.darkness(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:blindness', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.blindness(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:fire_resistance', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.fireResistance(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:infested', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.infested(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:invisibility', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.invisibility(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:jump', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.jumpBoost(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_jump', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.enhancedJumpBoost(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:levitation', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.levitation(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_levitation', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.enhancedLevitation(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:self_destruct', {
        onStepOn: (eventData) => {
            Potions.selfDestruct(eventData.entity)
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_self_destruct', {
        onStepOn: (eventData) => {
            Potions.enhancedSelfDestruct(eventData.entity)
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_strength', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.enhancedStrength(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_swiftness', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.enhancedSwiftness(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:teleport', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            Potions.teleport(entity);
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_teleport', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            Potions.enhancedTeleport(entity);
        }
    });
    blockRegistry.registerCustomComponent('runecraft:roar', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            Potions.roar(entity);
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_roar', {
        onStepOn: (eventData) => {
            const entity = eventData.entity;
            Potions.enhancedRoar(entity);
        }
    });
    blockRegistry.registerCustomComponent('runecraft:night_vision', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.nightVision(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:oozing', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.oozing(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:poison', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.poison(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:slow_falling', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.slowFalling(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:slowness', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.slowness(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:strength', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.strength(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:swiftness', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.swiftness(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:water_breathing', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.waterBreathing(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:weakness', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.weakness(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:weaving', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.weaving(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:wind_charged', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                Potions.windCharged(entity, 1, 3600)
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:chicken_transformation', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__transformationCooldown > Date.now() && entity.getDynamicProperty('transformation_amplifier') != 1 || entity.typeId != 'minecraft:player') continue;
                Potions.chickenTransformation(entity, 1, 3600);
                entity.__transformationCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:cow_transformation', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__transformationCooldown > Date.now() && entity.getDynamicProperty('transformation_amplifier') != 2 || entity.typeId != 'minecraft:player') continue;
                Potions.cowTransformation(entity, 1, 3600);
                entity.__transformationCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:creeper_transformation', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__transformationCooldown > Date.now() && entity.getDynamicProperty('transformation_amplifier') != 5 || entity.typeId != 'minecraft:player') continue;
                Potions.creeperTransformation(entity, 1, 3600);
                entity.__transformationCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:pig_transformation', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__transformationCooldown > Date.now() && entity.getDynamicProperty('transformation_amplifier') != 3 || entity.typeId != 'minecraft:player') continue;
                Potions.pigTransformation(entity, 1, 3600);
                entity.__transformationCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:salmon_transformation', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__transformationCooldown > Date.now() && entity.getDynamicProperty('transformation_amplifier') != 4 || entity.typeId != 'minecraft:player') continue;
                Potions.salmonTransformation(entity, 1, 3600);
                entity.__transformationCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:shrink', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__sizeCooldown > Date.now() && entity.getDynamicProperty('size_change_amplifier') != 1 || entity.typeId != 'minecraft:player') continue;
                Potions.shrink(entity, 1, 3600);
                entity.__sizeCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_shrink', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__sizeCooldown > Date.now() && entity.getDynamicProperty('size_change_amplifier') != 2 || entity.typeId != 'minecraft:player') continue;
                Potions.enhancedShrink(entity, 1, 3600);
                entity.__sizeCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:grow', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__sizeCooldown > Date.now() && entity.getDynamicProperty('size_change_amplifier') != 3 || entity.typeId != 'minecraft:player') continue;
                Potions.grow(entity, 1, 3600);
                entity.__sizeCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_grow', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.__sizeCooldown > Date.now() && entity.getDynamicProperty('size_change_amplifier') != 4 || entity.typeId != 'minecraft:player') continue;
                Potions.enhancedGrow(entity, 1, 3600);
                entity.__sizeCooldown = Date.now() + 20;
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:prayer', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.typeId != 'minecraft:player') continue;
                if (entity.__stepOnPrayer == undefined) entity.__stepOnPrayer = 40;
                else {
                    entity.__stepOnPrayer--;
                    if (entity.__stepOnPrayer <= 0) {
                        entity.getDynamicProperty('prayer') + 4 < entity.getDynamicProperty('max_prayer') ? entity.setDynamicProperty('prayer', entity.getDynamicProperty('prayer') + 4) : entity.setDynamicProperty('prayer', entity.getDynamicProperty('max_prayer'))
                        entity.__stepOnPrayer = 40;
                    }
                }
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_prayer', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.typeId != 'minecraft:player') continue;
                if (entity.__enhanceStepOnPrayer == undefined) entity.__enhanceStepOnPrayer = 40;
                else {
                    entity.__enhanceStepOnPrayer--;
                    if (entity.__enhanceStepOnPrayer <= 0) {
                        entity.getDynamicProperty('prayer') + 8 < entity.getDynamicProperty('max_prayer') ? entity.setDynamicProperty('prayer', entity.getDynamicProperty('prayer') + 8) : entity.setDynamicProperty('prayer', entity.getDynamicProperty('max_prayer'))
                        entity.__enhanceStepOnPrayer = 40;
                    }
                }
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:stamina', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.typeId != 'minecraft:player') continue;
                if (entity.__stepOnStamina == undefined) entity.__stepOnStamina = 40;
                else {
                    entity.__stepOnStamina--;
                    if (entity.__stepOnStamina <= 0) {
                        entity.getDynamicProperty('stamina') + 40 > 10000 ? entity.setDynamicProperty('stamina', 10000) : entity.setDynamicProperty('stamina', entity.getDynamicProperty('stamina') + 40)
                        entity.__stepOnStamina = 40;
                    }
                }
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:enhanced_stamina', {
        onTick: (eventData) => {
            const block = eventData.block;
            const blockLocation = block.location;
            const entities = eventData.dimension.getEntitiesAtBlockLocation({ x: blockLocation.x, y: blockLocation.y + 1, z: blockLocation.z });
            for (const entity of entities) {
                if (entity.typeId != 'minecraft:player') continue;
                if (entity.__enhancedStepOnStamina == undefined) entity.__enhancedStepOnStamina = 40;
                else {
                    entity.__enhancedStepOnStamina--;
                    if (entity.__enhancedStepOnStamina <= 0) {
                        entity.getDynamicProperty('stamina') + 80 > 10000 ? entity.setDynamicProperty('stamina', 10000) : entity.setDynamicProperty('stamina', entity.getDynamicProperty('stamina') + 80)
                        entity.__enhancedStepOnStamina = 40;
                    }
                }
            }
        }
    });
    blockRegistry.registerCustomComponent('runecraft:fan', {
        onTick: (eventData) => {
            const block = eventData.block;
            fan(block, block.permutation.getState('minecraft:facing_direction'), block.getRedstonePower());
        }
    })
    blockRegistry.registerCustomComponent('runecraft:plant', {
        onRandomTick: (eventData) => {
            plantGrow(eventData.block);
        },
        onTick: (eventData) => {
            diseaseParticle(eventData.block);
        },
        onPlayerInteract: (eventData) => {
            harvestPlant(eventData.player, eventData.block);
        },
        onPlace: (eventData) => {
            setFertilizerLevel(eventData.block);
        }
    });
    blockRegistry.registerCustomComponent('runecraft:white_rose_particle', {
        onRandomTick: (eventData) => {
            whiteRoseParticle(eventData.block);
        }
    });
    /*blockRegistry.registerCustomComponent('runecraft:falling_block', {
        onTick: (eventData) => {
            checkForFallingBlock(eventData.block, eventData.dimension);
        }
    })*/
    const commandRegistry = eventData.customCommandRegistry;
    commandRegistry.registerEnum('rc:skills', ['agility', 'attack', 'constitution', 'defense', 'digging', 'farming', 'fletching', 'herblore', 'mining', 'prayer', 'ranged', 'smithing', 'thieving', 'woodcutting']);
    commandRegistry.registerEnum('rc:team', ['red', 'orange', 'yellow', 'green', 'blue']);
    commandRegistry.registerCommand(Commands.helpCommand, Commands.helpPage);
    commandRegistry.registerCommand(Commands.aboutCommand, Commands.aboutPage);
    commandRegistry.registerCommand(Commands.agilityInfoCommand, Commands.agilityInfoPage);
    commandRegistry.registerCommand(Commands.agilityUnlockCommand, Commands.agilityUnlockPage);
    commandRegistry.registerCommand(Commands.attackInfoCommand, Commands.attackInfoPage);
    commandRegistry.registerCommand(Commands.attackUnlockCommand, Commands.attackUnlockPage);
    commandRegistry.registerCommand(Commands.fletchingInfoCommand, Commands.fletchingInfoPage);
    commandRegistry.registerCommand(Commands.fletchingUnlockCommand, Commands.fletchingUnlockPage);
    commandRegistry.registerCommand(Commands.constitutionInfoCommand, Commands.constitutionInfoPage);
    commandRegistry.registerCommand(Commands.constitutionUnlockCommand, Commands.constitutionUnlockPage);
    commandRegistry.registerCommand(Commands.defenseInfoCommand, Commands.defenseInfoPage);
    commandRegistry.registerCommand(Commands.defenseUnlockCommand, Commands.defenseUnlockPage);
    commandRegistry.registerCommand(Commands.prayerInfoCommand, Commands.prayerInfoPage);
    commandRegistry.registerCommand(Commands.prayerUnlockCommand, Commands.prayerUnlockPage);
    commandRegistry.registerCommand(Commands.thievingInfoCommand, Commands.thievingInfoPage);
    commandRegistry.registerCommand(Commands.thievingUnlockCommand, Commands.thievingUnlockPage);
    commandRegistry.registerCommand(Commands.rangedInfoCommand, Commands.rangedInfoPage);
    commandRegistry.registerCommand(Commands.rangedUnlockCommand, Commands.rangedUnlockPage);
    commandRegistry.registerCommand(Commands.miningInfoCommand, Commands.miningInfoPage);
    commandRegistry.registerCommand(Commands.miningUnlockCommand, Commands.miningUnlockPage);
    commandRegistry.registerCommand(Commands.diggingInfoCommand, Commands.diggingInfoPage);
    commandRegistry.registerCommand(Commands.diggingUnlockCommand, Commands.diggingUnlockPage);
    commandRegistry.registerCommand(Commands.farmingInfoCommand, Commands.farmingInfoPage);
    commandRegistry.registerCommand(Commands.farmingUnlockCommand, Commands.farmingUnlockPage);
    commandRegistry.registerCommand(Commands.herbloreInfoCommand, Commands.herbloreInfoPage);
    commandRegistry.registerCommand(Commands.herbloreUnlockCommand, Commands.herbloreUnlockPage);
    commandRegistry.registerCommand(Commands.smithingInfoCommand, Commands.smithingInfoPage);
    commandRegistry.registerCommand(Commands.smithingUnlockCommand, Commands.smithingUnlockPage);
    commandRegistry.registerCommand(Commands.woodcuttingInfoCommand, Commands.woodcuttingInfoPage);
    commandRegistry.registerCommand(Commands.woodcuttingUnlockCommand, Commands.woodcuttingUnlockPage);
    commandRegistry.registerCommand(Commands.statsCommand, Commands.statsPage);
    commandRegistry.registerCommand(Commands.teamJoinCommand, Commands.teamJoinFunction);
    commandRegistry.registerCommand(Commands.teamLeaveCommand, Commands.teamLeaveFunction);
    commandRegistry.registerCommand(Commands.resourcesCommand, Commands.resourcesPage);
    commandRegistry.registerCommand(Commands.creditsCommand, Commands.creditsPage);
    commandRegistry.registerCommand(Commands.deathsCommand, Commands.deathsPage);
    commandRegistry.registerCommand(Commands.toggleStatsCommand, Commands.toggleStats);
    commandRegistry.registerCommand(Commands.toggleExpCommand, Commands.toggleExp);
    commandRegistry.registerCommand(Commands.resetStatsCommand, Commands.resetStatsPage);
    commandRegistry.registerCommand(Commands.skillcapeShopCommand, Commands.skillcapeShopPage);
    commandRegistry.registerCommand(Commands.setSkillLevelCommand, Commands.setSkillLevel);
    commandRegistry.registerCommand(Commands.addExperienceCommand, Commands.addExperience);
    commandRegistry.registerCommand(Commands.toggleSkillcapeMasteryCommand, Commands.toggleSkillcapeMastery);
})
