import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { world, ItemStack, system } from '@minecraft/server';
import { smithing } from "../experience.js";
import { getMaterials, getLowestAmount, getRequiredMaterials, missingMaterials, timeoutCraftingHud, isCraftable } from "../crafting.js";
import { getPlayerScore } from '../scoreboardsAndProperties';
import { addPadding } from "../hud.js";
import { fuelSelect, getFuelAmount } from "./fuel.js";
import { forgeAmountSelection} from './forge_crafting';
import { salvage } from "./salvage.js";

const smeltList = [
    {
        id: "minecraft:copper_ingot",
        requiredLevel: 1,
        xp: 36,
        name: '%item.copperIngot',
        unlockedTexture: 'textures/ui/smithing/smelting/copper_ingot',
        notEnoughMaterialsTexture: 'textures/ui/smithing/smelting/copper_ingot_nem',
        lockedTexture: 'textures/ui/smithing/smelting/smelting_locked',
        materials: [
            ['minecraft:raw_copper', 1, `%item.copperOre`]
        ],
        fuelCost: 1
    },
    {
        id: "minecraft:iron_ingot",
        requiredLevel: 10,
        xp: 41,
        name: '%item.ironIngot',
        unlockedTexture: 'textures/ui/smithing/smelting/iron_ingot',
        notEnoughMaterialsTexture: 'textures/ui/smithing/smelting/iron_ingot_nem',
        lockedTexture: 'textures/ui/smithing/smelting/smelting_locked',
        materials: [
            ['minecraft:raw_iron', 1, `%item.ironOre`]
        ],
        fuelCost: 1
    },
    {
        id: "minecraft:gold_ingot",
        requiredLevel: 15,
        xp: 43,
        name: '%item.goldIngot',
        unlockedTexture: 'textures/ui/smithing/smelting/gold_ingot',
        notEnoughMaterialsTexture: 'textures/ui/smithing/smelting/gold_ingot_nem',
        lockedTexture: 'textures/ui/smithing/smelting/smelting_locked',
        materials: [
            ['minecraft:raw_gold', 1, `%item.goldOre`]
        ],
        fuelCost: 2
    },
    {
        id: "runecraft:steel_ingot",
        requiredLevel: 20,
        xp: 46,
        name: '%item.steelIngot',
        unlockedTexture: 'textures/ui/smithing/smelting/steel_ingot',
        notEnoughMaterialsTexture: 'textures/ui/smithing/smelting/steel_ingot_nem',
        lockedTexture: 'textures/ui/smithing/smelting/smelting_locked',
        materials: [
            ['minecraft:raw_iron', 1, `%item.ironOre`]
        ],
        fuelCost: 2
    },
    {
        id: "runecraft:mithril_ingot",
        requiredLevel: 30,
        xp: 51,
        name: '%item.mithrilIngot',
        unlockedTexture: 'textures/ui/smithing/smelting/mithril_ingot',
        notEnoughMaterialsTexture: 'textures/ui/smithing/smelting/mithril_ingot_nem',
        lockedTexture: 'textures/ui/smithing/smelting/smelting_locked',
        materials: [
            ['runecraft:mithril_ore', 1, `%item.mithrilOre`]
        ],
        fuelCost: 2
    },
    {
        id: "runecraft:adamant_ingot",
        requiredLevel: 40,
        xp: 56,
        name: '%item.adamantIngot',
        unlockedTexture: 'textures/ui/smithing/smelting/adamant_ingot',
        notEnoughMaterialsTexture: 'textures/ui/smithing/smelting/adamant_ingot_nem',
        lockedTexture: 'textures/ui/smithing/smelting/smelting_locked',
        materials: [
            ['runecraft:adamant_ore', 1, `%item.adamantOre`]
        ],
        fuelCost: 3
    },
    {
        id: "runecraft:rune_ingot",
        requiredLevel: 50,
        xp: 61,
        name: '%item.runeIngot',
        unlockedTexture: 'textures/ui/smithing/smelting/rune_ingot',
        notEnoughMaterialsTexture: 'textures/ui/smithing/smelting/rune_ingot_nem',
        lockedTexture: 'textures/ui/smithing/smelting/smelting_locked',
        materials: [
            ['runecraft:rune_ore', 1, `%item.runeOre`]
        ],
        fuelCost: 4
    }
]

const smeltMaterialList = [
    ['minecraft:raw_copper', 0],
    ['minecraft:raw_iron', 0],
    ['minecraft:raw_gold', 0],
    ['runecraft:mithril_ore', 0],
    ['runecraft:adamant_ore', 0],
    ['runecraft:rune_ore', 0]
]

const smeltMenu = {
    title: `%smelting.title`,
    bodyCraft: `%smelting.body`,
    bodyLocked1: `%smelting.lockedCraft1`,
    bodyLocked2: `%smelting.lockedCraft2`,
    bodyMissing1: `%smelting.notEnoughMaterials1`,
    bodyMissing2: `%smelting.notEnoughMaterials2`,
    bodyMissing3: `%smelting.notEnoughMaterials3`,
    slider: `%smelting.slider`,
    craftSignifier: `%smelting.crafting`,
    craftSound: 'fire.fire',
    block: `runecraft:furnace`,
    skillName: `%smithing.name`,
    skill: `smithing_level`,
    skillsToGiveExperience: [`smithing_xp_c`, `tot_smithing_xp`, `total_xp`],
    icon: '\uE130',
    craftingId: 2,
    unlocks: smithing,
    craftArray: smeltList,
    materials: smeltMaterialList
}

export async function smelt(player, blockLocation, menu = smeltMenu, missingOrLocked = 0, text = false, previousSelection = false) {
    if (player.__isThieving || (player.__craftingId > 0 && player.dimension.getBlock(blockLocation).typeId != 'runecraft:furnace')) return player.sendMessage(`%general.busy`)
    if (player.__isCrafting && player.dimension.getBlock(blockLocation).typeId == menu.block && player.__craftingId == menu.craftingId) return (player.sendMessage(`§7§o%crafting.cancel.general`), timeoutCraftingHud(player))//player.__cancelCraft = true;

    const fuel = await getFuelAmount(player, player.getDynamicProperty('fuel_selected'));
    const selectedFuelAmount = fuel[2];
    const currentFuel = player.getDynamicProperty('current_fuel');
    const totalUsableFuel = selectedFuelAmount + currentFuel;
    //fuelSelect(player, blockLocation)
    //the players skill level, used to determine whether they meet the level requirements to craft an item
    const skillLevel = getPlayerScore(player, menu.skill);
    const craftableList = menu.craftArray;
    const inventory = player.getComponent('minecraft:inventory').container;

    //gets a list of the number of each item in the array parameter present in the players inventory
    const materialAmounts = await getMaterials(inventory, menu.materials);
    const form = new ActionFormData()
        .title(`;${addPadding(totalUsableFuel, 5)};%smelting.title`)
        .body(`${missingOrLocked == 1 ? (menu.bodyMissing1 + `§r (§5` + previousSelection.name + `§r)` + menu.bodyMissing2 + `\n\n` + menu.bodyMissing3 + `\n` + text.map(e => {
            return e;
        }).join("\n") + `\n\n`) : missingOrLocked == 2 ? (menu.bodyLocked1 + `§6 \uE130 ` + previousSelection.requiredLevel + `§r ` + menu.bodyLocked2 + ` (§5` + previousSelection.name + `§r).` + `\n\n`) : ''}§r${menu.bodyCraft}`)
    //loop through the list of craftable items to determine whether a player meets the requirements to craft an item and display the button in the form
    for (const craftableItem of craftableList) {
        let craftable = true;
        if(!await isCraftable(inventory, craftableItem.materials, materialAmounts)) craftable = false;
        const requiredMaterials = await getRequiredMaterials(materialAmounts, craftableItem.materials);
        let matDisplay = await missingMaterials(craftableItem, requiredMaterials);
        matDisplay = `\n` + matDisplay.join("\n");
        if (totalUsableFuel < craftableItem.fuelCost) {
                matDisplay += `\n§c%fuel.fuel x${craftableItem.fuelCost} (${totalUsableFuel})`;
                craftable = false;
            }
            else matDisplay += `\n§a%fuel.fuel x${craftableItem.fuelCost} (${totalUsableFuel})`;
        if (skillLevel >= craftableItem.requiredLevel) {
            if (craftable) form.button(`§5${craftableItem.name} §7(%general.level ${craftableItem.requiredLevel}§7)\n\n§r%smithing.required_materials ${matDisplay}`, craftableItem.unlockedTexture);
            else form.button(`§5${craftableItem.name} §7(%general.level ${craftableItem.requiredLevel}§7)\n\n§r%smithing.required_materials ${matDisplay}`, craftableItem.notEnoughMaterialsTexture);
        }
        else {
            form.button(`§5${craftableItem.name} §7(%general.level ${craftableItem.requiredLevel}§7)\n\n§r%smithing.required_materials ${matDisplay}`, craftableItem.lockedTexture);
        }
    }
    form.button(`%salvage.title`);
    form.button(`%fuel.title`);
    const response = await form.show(player)
    if (!response.canceled) {
        if (player.dimension.getBlock(blockLocation).typeId != `runecraft:furnace`) return player.sendMessage(`§o§7%general.block_gone`);
        else if (response.selection == smeltList.length) {
            salvage(player, blockLocation);
        }
        else if(response.selection == (smeltList.length + 1)) {
            fuelSelect(player, blockLocation);
        }
        else {
            const selectedCraft = craftableList[response.selection];
            //player meets level requirements to craft item
            if (skillLevel >= selectedCraft.requiredLevel) {
                const specificMaterialAmounts = await getRequiredMaterials(materialAmounts, selectedCraft.materials);
                const totalCraftableWithFuel = Math.floor(totalUsableFuel / selectedCraft.fuelCost); 
                const lowestAmount = Math.min(await getLowestAmount(specificMaterialAmounts), totalCraftableWithFuel);

                //player has the required materials to craft item
                if (lowestAmount > 0 && totalCraftableWithFuel > 0) forgeAmountSelection(player, menu, inventory, lowestAmount, specificMaterialAmounts, selectedCraft, skillLevel, blockLocation, totalUsableFuel);

                //player does not have the required materials to craft item
                else {
                    let text = await missingMaterials(selectedCraft, specificMaterialAmounts);
                    if (selectedCraft.fuelCost < totalUsableFuel) text.push(`§a%fuel.fuel x${selectedCraft.fuelCost} (${totalUsableFuel})`);
                    else text.push(`§c%fuel.fuel x${selectedCraft.fuelCost} (${totalUsableFuel})`);
                    smelt(player, blockLocation, smeltMenu, 1, text, selectedCraft);
                }
            }
            //player does not meet the level requirements to craft item
            else smelt(player, blockLocation, smeltMenu, 2, false, selectedCraft);
        }
    }
}
