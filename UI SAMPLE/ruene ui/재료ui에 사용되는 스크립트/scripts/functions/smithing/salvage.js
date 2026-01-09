import { ActionFormData } from "@minecraft/server-ui";
import { getMaterials, getLowestAmount, getRequiredMaterials, missingMaterials, timeoutCraftingHud } from "../crafting.js";
import { getPlayerScore } from '../scoreboardsAndProperties';
import { addPadding } from "../hud.js";
import { fuelSelect, getFuelAmount, removeFuel } from "./fuel.js";
import { addItemStack } from "../inventoryHelperFunctions.js";
import { salvageSmithList } from "./smith.js";
import { smelt } from "./smelt.js";

const salvageMenu = {
    title: `%salvage.title`,
    bodyCraft: `%salvage.body`,
    craftSignifier: `%salvage.crafting`,
    craftSound: 'fire.fire',
    block: `runecraft:furnace`,
    skillName: `%smithing.name`,
    skillsToGiveExperience: [`smithing_xp_c`, `tot_smithing_xp`, `total_xp`],
    craftArray: salvageSmithList
}

const romanMap = {
    "1": "I",
    "2": "II",
    "3": "III",
    "4": "IV",
    "5": "V",
    "6": "VI",
    "7": "VII",
    "8": "VIII",
    "9": "IX",
    "10": "X"
};

export async function salvage(player, blockLocation, selectedSlots = [], warnMessage = '') {

    if (player.__isThieving || (player.__craftingId > 0 && player.dimension.getBlock(blockLocation).typeId != menu.block)) return player.sendMessage(`%general.busy`);
    const inventory = player.getComponent('minecraft:inventory').container;

    const fuel = await getFuelAmount(player, player.getDynamicProperty('fuel_selected'));
    const selectedFuelAmount = fuel[2];
    const currentFuel = player.getDynamicProperty('current_fuel');
    const totalUsableFuel = selectedFuelAmount + currentFuel;

    const values = getSumRange(selectedSlots);
    const listOfSalvagables = [];
    const form = new ActionFormData()
        .title(`;${addPadding(totalUsableFuel, 5)};%salvage.title`) //make the nuggets into a plural form
        .body((warnMessage.length > 0 ? warnMessage + '\n\n' : '') + `%salvage.body` + `;` + (selectedSlots.length > 0 ? selectedSlots.map(entry => entry.itemInfo.itemName + `\n§f%salvage.id§h ` + entry.itemInfo.identifier + `\n§f%salvage.durability ${entry.itemInfo.currentDurability != entry.itemInfo.maxDurability ? `§c` : `§a`}` + entry.itemInfo.currentDurability + `§r/§a` + entry.itemInfo.maxDurability + (entry.itemInfo.enchantments.length > 0 ? `\n§f%salvage.enchants\n§e` + entry.itemInfo.enchantments.map(entry => entry.type.id.charAt(0).toUpperCase() + entry.type.id.slice(1) + ` ` + romanMap[entry.level]).join(`\n`) : ``) + `\n§f%salvage.yield§3 ` + entry.itemInfo.salvageRange[0] + ` §7-§3 ` + entry.itemInfo.salvageRange[1] + ` §5` + entry.itemInfo.salvageName + `\n`).join(`\n\n`) + `\n\n§f%salvage.yields` + Object.entries(values).map(([key, { label, lowValue, highValue }]) => `\n§5${label}§7: §3${lowValue} §7-§3 ${highValue}`).join('') : ``))
    const selectedSlot = inventory.getItem(player.selectedSlotIndex);
    if (selectedSlot) {
        const salvageItem = salvageSmithList.find(entry => entry.id === selectedSlot.typeId);
        if (salvageItem != undefined && salvageItem?.id != 'minecraft:mace') {
            const durabilityComponent = selectedSlot.getComponent('minecraft:durability');
            const maxDurability = durabilityComponent.maxDurability;
            const currentDurability = maxDurability - durabilityComponent.damage;
            const enchantmentComponent = selectedSlot.getComponent('minecraft:enchantable')?.getEnchantments();

            const itemDetails = {
                itemName: selectedSlot.nameTag ? selectedSlot.nameTag : salvageItem.name,
                identifier: selectedSlot.typeId,
                maxDurability: maxDurability,
                currentDurability: currentDurability,
                enchantments: enchantmentComponent,
                relativeLevel: salvageItem.requiredLevel,
                salvageName: salvageItem.nuggetName,
                salvageReward: salvageItem.gives,
                salvageRange: salvageItem.range
            }
            const durabilityPercent = addPadding(Math.trunc(((currentDurability) / maxDurability) * 100), 3);
            const isEnchanted = itemDetails.enchantments.length;
            listOfSalvagables.push({ itemInfo: itemDetails, slot: player.selectedSlotIndex });
            const buttonText = selectedSlot.nameTag ? selectedSlot.nameTag : salvageItem.name + `\n§f%salvage.id§h ` + selectedSlot.typeId + `\n§f%salvage.durability ` + (currentDurability != maxDurability ? `§c` : `§a`) + currentDurability + `§r/§a` + maxDurability + `\n` + (isEnchanted > 0 ? `§f%salvage.enchants\n§e` + itemDetails.enchantments.map(entry => entry.type.id.charAt(0).toUpperCase() + entry.type.id.slice(1) + ` ` + romanMap[entry.level]).join(`\n`) + `\n` : ``) + `§f%salvage.yield§3 ` + itemDetails.salvageRange[0] + ` §7-§3 ` + itemDetails.salvageRange[1] + ` §5` + itemDetails.salvageName;
            const isSelected = selectedSlots.some(entry => entry.slot === player.selectedSlotIndex);
            form.button(`;;` + durabilityPercent + `;` + isEnchanted + `;1;` + buttonText, isSelected ? salvageItem.selectedTexture : (totalUsableFuel > selectedSlots.length) ? salvageItem.unlockedTexture : salvageItem.notEnoughMaterialsTexture);
        }

    }
    //search the inventory for any salvagable items 
    for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);
        if (!item || i == player.selectedSlotIndex) continue;
        const salvageItem = salvageSmithList.find(entry => entry.id === item.typeId);
        if (!salvageItem || salvageItem?.id == 'minecraft:mace') continue;
        const durabilityComponent = item.getComponent('minecraft:durability');
        const maxDurability = durabilityComponent.maxDurability;
        const currentDurability = maxDurability - durabilityComponent.damage;
        const enchantmentComponent = item.getComponent('minecraft:enchantable')?.getEnchantments();

        const itemDetails = {
            itemName: item.nameTag ? item.nameTag : salvageItem.name,
            identifier: item.typeId,
            maxDurability: maxDurability,
            currentDurability: currentDurability,
            enchantments: enchantmentComponent,
            relativeLevel: salvageItem.requiredLevel,
            salvageName: salvageItem.nuggetName,
            salvageReward: salvageItem.gives,
            salvageRange: salvageItem.range
        }
        const durabilityPercent = addPadding(Math.trunc(((currentDurability) / maxDurability) * 100), 3);
        const isEnchanted = itemDetails.enchantments.length;
        listOfSalvagables.push({ itemInfo: itemDetails, slot: i });
        const buttonText = item.nameTag ? item.nameTag : salvageItem.name + `\n§f%salvage.id§h ` + item.typeId + `\n§f%salvage.durability ` + (currentDurability != maxDurability ? `§c` : `§a`) + currentDurability + `§r/§a` + maxDurability + `\n` + (isEnchanted > 0 ? `§f%salvage.enchants\n§e` + itemDetails.enchantments.map(entry => entry.type.id.charAt(0).toUpperCase() + entry.type.id.slice(1) + ` ` + romanMap[entry.level]).join(`\n`) + `\n` : ``) + `§f%salvage.yield§3 ` + itemDetails.salvageRange[0] + ` §7-§3 ` + itemDetails.salvageRange[1] + ` §5` + itemDetails.salvageName;
        const isSelected = selectedSlots.some(entry => entry.slot === i);
        form.button(`;;` + durabilityPercent + `;` + isEnchanted + `;0;` + buttonText, isSelected ? salvageItem.selectedTexture : (totalUsableFuel > selectedSlots.length) ? salvageItem.unlockedTexture : salvageItem.notEnoughMaterialsTexture);
    }
    if (selectedSlots.length > 0) form.button(`%salvage.title`);
    else form.button(`dummy`);
    form.button(`%smelting.title`);
    form.button(`%fuel.title`);
    const response = await form.show(player)


    if (!response.canceled) {
        const selection = response.selection;
        if (player.dimension.getBlock(blockLocation).typeId != 'runecraft:furnace') return player.sendMessage(`§o§7%general.block_gone`);

        //player is selecting an item to add/remove from the salvage list
        else if (selection < listOfSalvagables.length) {
            const selectedItem = listOfSalvagables[response.selection];
            const isAlreadySelected = selectedSlots.some(entry => entry.slot === selectedItem.slot);
            //check for item already being selected
            if (isAlreadySelected) {
                //deselect the selected item
                const selectedIndex = selectedSlots.findIndex(entry => entry.slot === selectedItem.slot);
                selectedSlots.splice(selectedIndex, 1);
            }
            else if (totalUsableFuel < selectedSlots.length + 1) {
                return salvage(player, blockLocation, selectedSlots, `%salvage.notEnoughFuel`);
            }
            else {
                selectedSlots.push(listOfSalvagables[response.selection]);
            }
            //need to also remove it if it was already selected
            salvage(player, blockLocation, selectedSlots);
        }
        else if (selection == listOfSalvagables.length) {
            player.playSound('fire.fire', player.location);
            const returnAmounts = salvageEquipment(selectedSlots, player);
            for (const entry in selectedSlots) {
                inventory.setItem(selectedSlots[entry].slot, undefined);
            }
            removeFuel(player, inventory, fuel[1], selectedSlots.length);
            //It is NOT adding these item stacks
            for (const entry in returnAmounts) {
                const currentRow = returnAmounts[entry];
                //player.sendMessage(`NUGGET AMOUNT:${currentRow.nuggetAmount} INGOT AMOUNT:${currentRow.ingotAmount}`)
                player.sendMessage(`§e%salvage.salvaged ${currentRow.ingotAmount > 0 ? '§3' + currentRow.ingotAmount + ' §5' + currentRow.ingotName : ''} ${currentRow.nuggetAmount > 0 ? '§3' + currentRow.nuggetAmount + ' §5' + currentRow.nuggetName : ''}`)
                if (currentRow.nuggetAmount > 0) addItemStack(inventory, currentRow.nuggetId, currentRow.nuggetAmount, player);
                if (currentRow.ingotAmount > 0) addItemStack(inventory, currentRow.ingotId, currentRow.ingotAmount, player);
            }
            salvage(player, blockLocation);
        }
        else if (selection == listOfSalvagables.length + 1) {
            smelt(player, blockLocation);

        }
        else if (selection == listOfSalvagables.length + 2) {
            fuelSelect(player, blockLocation);
        }
    }
}

function getSumRange(selectedSlots) {
    let values = selectedSlots.reduce((sums, entry) => {
        const salvageRangeLowValue = entry.itemInfo.salvageRange[0];
        const salvageRangeHighValue = entry.itemInfo.salvageRange[1];

        const reward = entry.itemInfo.salvageReward;
        // Determine the associated string for each category
        switch (reward) {
            case 'minecraft:copper_nugget':
                sums.copper.lowValue += salvageRangeLowValue;
                sums.copper.highValue += salvageRangeHighValue;
                sums.copper.label = '%item.copper_nuggets';
                break;
            case 'runecraft:black_nugget':
                sums.black.lowValue += salvageRangeLowValue;
                sums.black.highValue += salvageRangeHighValue;
                sums.black.label = '%item.black_nuggets';
                break;
            case 'minecraft:iron_nugget':
                sums.iron.lowValue += salvageRangeLowValue;
                sums.iron.highValue += salvageRangeHighValue;
                sums.iron.label = '%item.iron_nuggets';
                break;
            case 'minecraft:gold_nugget':
                sums.gold.lowValue += salvageRangeLowValue;
                sums.gold.highValue += salvageRangeHighValue;
                sums.gold.label = '%item.gold_nuggets';
                break;
            case 'runecraft:steel_nugget':
                sums.steel.lowValue += salvageRangeLowValue;
                sums.steel.highValue += salvageRangeHighValue;
                sums.steel.label = '%item.steel_nuggets';
                break;
            case 'runecraft:mithril_nugget':
                sums.mithril.lowValue += salvageRangeLowValue;
                sums.mithril.highValue += salvageRangeHighValue;
                sums.mithril.label = '%item.mithril_nuggets';
                break;
            case 'runecraft:adamant_nugget':
                sums.adamant.lowValue += salvageRangeLowValue;
                sums.adamant.highValue += salvageRangeHighValue;
                sums.adamant.label = '%item.adamant_nuggets';
                break;
            case 'runecraft:rune_nugget':
                sums.rune.lowValue += salvageRangeLowValue;
                sums.rune.highValue += salvageRangeHighValue;
                sums.rune.label = '%item.rune_nuggets';
                break;
        }
        return sums;
    }, {
        copper: { lowValue: 0, highValue: 0, label: '' },
        iron: { lowValue: 0, highValue: 0, label: '' },
        gold: { lowValue: 0, highValue: 0, label: '' },
        steel: { lowValue: 0, highValue: 0, label: '' },
        black: { lowValue: 0, highValue: 0, label: '' },
        mithril: { lowValue: 0, highValue: 0, label: '' },
        adamant: { lowValue: 0, highValue: 0, label: '' },
        rune: { lowValue: 0, highValue: 0, label: '' }
    });
    return (Object.fromEntries(
        Object.entries(values)
            .filter(([_, { lowValue }]) => lowValue > 0)  // Filter entries where value > 0
    ))
}

function salvageEquipment(items, player) {
    let nuggets = {
        copper: { nuggetAmount: 0, nuggetId: 'minecraft:copper_nugget', ingotAmount: 0, ingotId: 'minecraft:copper_ingot', nuggetName: '%item.copper_nuggets', ingotName: '%salvage.copperIngot' },
        black: { nuggetAmount: 0, nuggetId: 'runecraft:black_nugget', ingotAmount: 0, ingotId: 'runecraft:black_ingot', nuggetName: '%item.black_nuggets', ingotName: '%salvage.blackIngot' },
        iron: { nuggetAmount: 0, nuggetId: 'minecraft:iron_nugget', ingotAmount: 0, ingotId: 'minecraft:iron_ingot', nuggetName: '%item.iron_nuggets', ingotName: '%salvage.ironIngot' },
        gold: { nuggetAmount: 0, nuggetId: 'minecraft:gold_nugget', ingotAmount: 0, ingotId: 'minecraft:gold_ingot', nuggetName: '%item.gold_nuggets', ingotName: '%salvage.goldIngot' },
        steel: { nuggetAmount: 0, nuggetId: 'runecraft:steel_nugget', ingotAmount: 0, ingotId: 'runecraft:steel_ingot', nuggetName: '%item.steel_nuggets', ingotName: '%salvage.steelIngot' },
        mithril: { nuggetAmount: 0, nuggetId: 'runecraft:mithril_nugget', ingotAmount: 0, ingotId: 'runecraft:mithril_ingot', nuggetName: '%item.mithril_nuggets', ingotName: '%salvage.mithrilIngot' },
        adamant: { nuggetAmount: 0, nuggetId: 'runecraft:adamant_nugget', ingotAmount: 0, ingotId: 'runecraft:adamant_ingot', nuggetName: '%item.adamant_nuggets', ingotName: '%salvage.adamantIngot' },
        rune: { nuggetAmount: 0, nuggetId: 'runecraft:rune_nugget', ingotAmount: 0, ingotId: 'runecraft:rune_ingot', nuggetName: '%item.rune_nuggets', ingotName: '%salvage.runeIngot' }
    }
    const smithingLevel = getPlayerScore(player, 'smithing_level');
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    for (const item of items) {
        const info = item.itemInfo;
        const durabilityRatio = clamp(info.currentDurability / info.maxDurability, 0, 1);
        const levelRatio = clamp((smithingLevel - info.relativeLevel) / 20, 0, 1);

        //final determining factor in how durability vs level is combined
        const modifier = (durabilityRatio * 0.4 + Math.min(levelRatio, 1) * 0.6);

        const scaledValue = info.salvageRange[0] + (info.salvageRange[1] - info.salvageRange[0]) * modifier;
        const randomness = 1 + (Math.random() * 0.3 - 0.15)
        const finalValue = Math.floor(clamp(scaledValue * randomness, info.salvageRange[0], info.salvageRange[1]));
        const reward = info.salvageReward;
        switch (reward) {
            case 'minecraft:copper_nugget':
                nuggets.copper.nuggetAmount += finalValue;
                break;
            case 'runecraft:black_nugget':
                nuggets.black.nuggetAmount += finalValue;
                break;
            case 'minecraft:iron_nugget':
                nuggets.iron.nuggetAmount += finalValue;
                break;
            case 'minecraft:gold_nugget':
                nuggets.gold.nuggetAmount += finalValue;
                break;
            case 'runecraft:steel_nugget':
                nuggets.steel.nuggetAmount += finalValue;
                break;
            case 'runecraft:mithril_nugget':
                nuggets.mithril.nuggetAmount += finalValue;
                break;
            case 'runecraft:adamant_nugget':
                nuggets.adamant.nuggetAmount += finalValue;
                break;
            case 'runecraft:rune_nugget':
                nuggets.rune.nuggetAmount += finalValue;
                break;
        }
    }
    let filteredList = Object.values(nuggets).filter(entry => entry.nuggetAmount > 0);

    //now go through the list and find remainder of 9, set that to the ingot amount, and put the remainder to nuggets
    for (const entry of filteredList) {
        const originalValue = entry.nuggetAmount;
        entry.nuggetAmount = originalValue % 9;
        entry.ingotAmount = Math.floor(originalValue / 9);
    }
    return filteredList;
}
