import { EquipmentSlot, ItemStack, world } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { smelt } from "./smelt.js";
import { timeoutCraftingHud } from "../crafting.js";
import { addItemStack, removeItemStack } from "../inventoryHelperFunctions.js";
import { salvage } from "./salvage.js";
import { getPlayerScore } from "../scoreboardsAndProperties.js";
import { addPadding } from "../hud.js";

export const fuelMenuInformation = {
    title: `%fuel.title`,
    currentFuel: `%fuel.current`,
    selectedFuel: `%fuel.selected`,
    totalFuel: `%fuel.total`,
    fuelHelp: `%fuel.help`,
    submit: `%fuel.submit`
}

export async function getFuelAmount(player, selectedFuel) {
    /*const fuelLength = 13;
    if (selectedFuel.length < fuelLength) {
        while (selectedFuel.length < fuelLength) {
            selectedFuel += '0';
        }
        player.setDynamicProperty('fuel_selected', selectedFuel);
    }*/
    const inventory = player.getComponent('minecraft:inventory').container;
    let fuelAmount = 0;
    let fuelList = [
        { id: 'minecraft:lava_bucket', name: '%item.bucketLava.name', fuelValue: 25, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/lava_bucket_selected', unselectedImage: 'textures/ui/smithing/fuel/lava_bucket_unselected' },
        { id: 'minecraft:coal_block', name: '%tile.coal_block.name', fuelValue: 9, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/coal_block_selected', unselectedImage: 'textures/ui/smithing/fuel/coal_block_unselected' },
        { id: 'minecraft:dried_kelp_block', name: '%tile.dried_kelp_block.name', fuelValue: 1, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/dried_kelp_block_selected', unselectedImage: 'textures/ui/smithing/fuel/dried_kelp_block_unselected' },
        { id: 'minecraft:blaze_rod', name: '%item.blaze_rod.name', fuelValue: 2, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/blaze_rod_selected', unselectedImage: 'textures/ui/smithing/fuel/blaze_rod_unselected' },
        { id: 'minecraft:coal', name: '%item.coal.name', fuelValue: 1, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/coal_selected', unselectedImage: 'textures/ui/smithing/fuel/coal_unselected' },
        { id: 'minecraft:charcoal', name: '%item.charcoal.name', fuelValue: 1, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/charcoal_selected', unselectedImage: 'textures/ui/smithing/fuel/charcoal_unselected' },
        { id: 'minecraft:stick', name: '%item.stick.name', fuelValue: 0.1, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/stick_selected', unselectedImage: 'textures/ui/smithing/fuel/stick_unselected' },
        { id: 'minecraft:bamboo', name: '%tile.bamboo.name', fuelValue: 0.1, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/bamboo_selected', unselectedImage: 'textures/ui/smithing/fuel/bamboo_unselected' },
        { id: 'minecraft:scaffolding', name: '%tile.scaffolding.name', fuelValue: 0.6, tag: false, amount: 0, selectedImage: 'textures/ui/smithing/fuel/scaffolding_selected', unselectedImage: 'textures/ui/smithing/fuel/scaffolding_unselected' },
        { id: 'minecraft:logs_that_burn', name: '%fuel.logs_that_burn', fuelValue: 0.8, tag: true, amount: 0, selectedImage: 'textures/ui/smithing/fuel/logs_that_burn_selected', unselectedImage: 'textures/ui/smithing/fuel/logs_that_burn_unselected' },
        { id: 'minecraft:planks', name: '%fuel.planks', fuelValue: 0.2, tag: true, amount: 0, selectedImage: 'textures/ui/smithing/fuel/planks_selected', unselectedImage: 'textures/ui/smithing/fuel/planks_unselected' }
    ];
    for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);

        if (!item) continue;
        const foundFuel = fuelList.find(entry => {
            return entry.tag ? item.hasTag(entry.id) : entry.id === item.typeId;
        });

        if (foundFuel === undefined || item.typeId === 'minecraft:crimson_planks' || item.typeId === 'minecraft:warped_planks') continue;
        //add fuel amounts for all fuel types
        foundFuel.amount += item.amount;
        const fuelListIndex = fuelList.findIndex(entry => foundFuel.id === entry.id);
        //filter by total selected fuel
        if (selectedFuel[fuelListIndex] === '1') {
            fuelAmount += (foundFuel.fuelValue * item.amount);
        }
    }
    const filteredList = fuelList.filter((_, index) => selectedFuel[index] === '1');
    fuelAmount = Math.round(fuelAmount * 100) / 100;
    return [fuelList, filteredList, fuelAmount];
}

export async function fuelSelect(player, blockLocation) {
    if (player.__isThieving || (player.__craftingId > 0 && player.dimension.getBlock(blockLocation).typeId != 'runecraft:furnace')) return player.sendMessage(`%general.busy`);
    if (player.__isCrafting && player.dimension.getBlock(blockLocation).typeId == 'runecraft:furnace' && player.__craftingId == 2) return (player.sendMessage(`§7§o%crafting.cancel.general`), timeoutCraftingHud(player))//player.__cancelCraft = true;

    let selectedFuelInfo = player.getDynamicProperty('fuel_selected');
    const currentFuel = player.getDynamicProperty('current_fuel');


    const fuel = await getFuelAmount(player, selectedFuelInfo);
    const fuelData = fuel[0];
    const selectedFuelAmount = fuel[2];
    const totalUsableFuel = selectedFuelAmount + currentFuel;

    const form = new ActionFormData()
        .title(`;${addPadding(totalUsableFuel, 5)};%fuel.title`)
    for (let i = 0; i < fuelData.length; i++) {
        const currentFuel = fuelData[i];

        //selected fuel (green checkmark)
        if (selectedFuelInfo[i] === '1') {
            form.button(`§5` + currentFuel.name + `\n§r%fuel.value§3 ` + currentFuel.fuelValue + `\n§r%fuel.amount§a ` + currentFuel.amount + ` §7(§3` + (currentFuel.fuelValue * currentFuel.amount).toFixed(1) + `§7)`, currentFuel.selectedImage)
        }
        else {
            form.button(`§5` + currentFuel.name + `\n§r%fuel.value§3 ` + currentFuel.fuelValue + `\n§r%fuel.amount§a ` + currentFuel.amount + ` §7(§3` + (currentFuel.fuelValue * currentFuel.amount).toFixed(1) + `§7)`, currentFuel.unselectedImage)
        }
    }
    form.button(`%smelting.title`)
    form.button(`%salvage.title`)
    const response = await form.show(player)
    if (!response.canceled) {
        if (player.dimension.getBlock(blockLocation).typeId != 'runecraft:furnace') return player.sendMessage(`§o§7%general.block_gone`);
        else if (response.selection == fuelData.length) {
            smelt(player, blockLocation);
        }
        else if (response.selection == (fuelData.length + 1)) {
            salvage(player, blockLocation);
        }
        else {
            const selectedFuel = selectedFuelInfo[response.selection];
            const newFuelString = selectedFuelInfo.slice(0, response.selection) + (selectedFuel == '1' ? '0' : '1') + selectedFuelInfo.slice(response.selection + 1);
            player.setDynamicProperty(`fuel_selected`, newFuelString);
            fuelSelect(player, blockLocation);
        }
    }
}

export async function removeFuel(player, inventory, filteredFuelList, fuelCost) {
    if (player.getComponent('minecraft:equippable').getEquipment(EquipmentSlot.Head?.typeId === 'runecraft:smithing_skillcape' && getPlayerScore(player, 'smithing_level') >= 99)) {
        if ((Math.random()) <= 0.15) {
            fuelCost--;
        }
    }
    const currentFuel = player.getDynamicProperty('current_fuel');

    //check for existing saved fuel that was saved to the player first
    if (currentFuel > 0) {
        if (fuelCost < currentFuel) {
            player.setDynamicProperty('current_fuel', currentFuel - fuelCost);
        }
        else {
            fuelCost -= currentFuel;
            player.setDynamicProperty('current_fuel', 0);
        }
    }

    if (fuelCost === 0) return;

    //existing saved fuel has been used and we need to remove additional fuel from the players inventory
    for (let i = 0; i < inventory.size && fuelCost > 0; i++) {
        const item = inventory.getItem(i);

        if (!item) continue;
        const itemId = item.typeId;
        const foundFuel = filteredFuelList.find(entry => {
            return entry.tag ? item.hasTag(entry.id) : entry.id === itemId;
        });
        if (foundFuel === undefined || itemId === 'minecraft:crimson_planks' || itemId === 'minecraft:warped_planks') continue;

        let fuelInSlot = item.amount * foundFuel.fuelValue;

        if (fuelInSlot < fuelCost) {
            inventory.setItem(i, undefined);
            fuelCost -= fuelInSlot;
        }
        else {
            fuelInSlot -= fuelCost;
            let returnAmount = fuelInSlot / foundFuel.fuelValue;
            if (returnAmount >= 1) {
                inventory.setItem(i, new ItemStack(itemId, returnAmount))
                //addItemStack(inventory, itemId, returnAmount, player, false);
            }
            else {
                inventory.setItem(i, undefined);
                player.setDynamicProperty('current_fuel', fuelInSlot);
                if (itemId == 'minecraft:lava_bucket') addItemStack(inventory, 'minecraft:bucket', 1, player, false);
            }
            return;
        }
    }
}