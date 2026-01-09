
import { world, ItemStack, system } from '@minecraft/server';
import { getPlayerScore } from './scoreboardsAndProperties';
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { giveSkillExperience } from './scoreboardsAndProperties.js';
import { checkForLevelUp } from "./experience.js";
import { addItemStack, removeItemStack } from './inventoryHelperFunctions.js';

export async function craftMenu(player, menu, blockLocation, missingOrLocked = 0, text = false, previousSelection = false) {
    if (player.__isThieving || (player.__craftingId > 0 && player.dimension.getBlock(blockLocation).typeId != menu.block)) return player.sendMessage(`%general.busy`)
    if (player.__isCrafting && player.dimension.getBlock(blockLocation).typeId == menu.block && player.__craftingId == menu.craftingId) return (player.sendMessage(`§7§o%crafting.cancel.general`), timeoutCraftingHud(player))//player.__cancelCraft = true;
    //the players skill level, used to determine whether they meet the level requirements to craft an item
    const skillLevel = getPlayerScore(player, menu.skill);
    const craftableList = menu.craftArray;
    const relatedMenus = menu?.relatedMenus;
    const relatedMenusLength = relatedMenus?.length || 0;
    const inventory = player.getComponent('minecraft:inventory').container;
    //gets a list of the number of each item in the array parameter present in the players inventory
    const materialAmounts = await getMaterials(inventory, menu.materials);
    const form = new ActionFormData()
        .title(menu.title)
        .body(`${missingOrLocked == 1 ? (menu.bodyMissing1 + `§5 ` + previousSelection.name + `§r ` + menu.bodyMissing2 + `\n\n` + menu.bodyMissing3 + `\n` + text.map(e => {
            return e;
        }).join("\n") + `\n\n`) : missingOrLocked == 2 ? (menu.bodyLocked1 + `§6 ` + previousSelection.requiredLevel + `§r ` + menu.bodyLocked2 + `§5 ` + previousSelection.name + `\n\n`) : ''}§r${menu.bodyCraft}`)

    //check for additional menus related to this menu and display these first
    if (relatedMenus) {
        const relatedMenus = menu.relatedMenus;
        for (let i = 0; i < relatedMenusLength; i++) {
            const additionalMenu = relatedMenus[i];
            form.button(additionalMenu.id.title)
        }
    }
    //loop through the list of craftable items to determine whether a player meets the requirements to craft an item and display the button in the form
    for (const craftableItem of craftableList) {
        const mats = await getRequiredMaterials(materialAmounts, craftableItem.materials);
        const matsDisplay = await missingMaterials(craftableItem, mats);
        let craftable = true;
        for (const requiredItem of craftableItem.materials) {
            const entry = materialAmounts.find(material => material[0] === requiredItem[0]);
            if (entry[1] < requiredItem[1]) {
                craftable = false;
                break;
            }
        }
        if (skillLevel >= craftableItem.requiredLevel) {
            if (craftable) form.button(`${craftableItem.name} §7(%general.level ${craftableItem.requiredLevel}§7)§6\n§7${craftableItem?.description}\n\n§r%potion.ingredients\n${matsDisplay.map(e => { return e }).join(`\n`)}`, craftableItem.unlockedTexture);
            else form.button(`§5${craftableItem.name} §7(%general.level ${craftableItem.requiredLevel}§7)§6\n§7${craftableItem?.description}\n\n§r%potion.ingredients\n${matsDisplay.map(e => { return e }).join(`\n`)}`, craftableItem.notEnoughMaterialsTexture);
        }
        else {
            form.button(`§5${craftableItem.name} §7(%general.level ${craftableItem.requiredLevel}§7)§6\n§7${craftableItem?.description}\n\n§r%potion.ingredients\n${matsDisplay.map(e => { return e }).join(`\n`)}`, craftableItem.lockedTexture);
        }
    }
    const response = await form.show(player)
    if (!response.canceled) {
        if (player.dimension.getBlock(blockLocation).typeId != menu.block) return player.sendMessage(`§o§7%general.block_gone`);
        if (response.selection < relatedMenusLength) {
            return relatedMenus[response.selection].id.function(player, blockLocation, relatedMenus[response.selection].id)
        }
        else {
            const selectedCraft = craftableList[response.selection - relatedMenusLength];
            //player meets level requirements to craft item
            if (skillLevel >= selectedCraft.requiredLevel) {
                const specificMaterialAmounts = await getRequiredMaterials(materialAmounts, selectedCraft.materials);
                const lowestCraftableAmount = await getLowestCraftableAmount(specificMaterialAmounts, selectedCraft.materials);
                //player has the required materials to craft item
                if (await isCraftable(inventory, selectedCraft.materials, menu.materials)) amountSelection(player, menu, lowestCraftableAmount, specificMaterialAmounts, selectedCraft, skillLevel, blockLocation);

                //player does not have the required materials to craft item
                else {
                    const text = await missingMaterials(selectedCraft, specificMaterialAmounts);
                    craftMenu(player, menu, blockLocation, 1, text, selectedCraft)
                }
            }
            //player does not meet the level requirements to craft item
            else craftMenu(player, menu, blockLocation, 2, false, selectedCraft)
        }
    }
    return;
}

//menu to select how many of an item the player wants to craft
export async function amountSelection(player, menu, lowestMaterial, requiredMaterials, selectedCraft, skillLevel, blockLocation, coalCount = false) {
    let textArray = [];
    const materials = selectedCraft.materials;
    for (let i = 0; i < requiredMaterials.length; i++) {
        textArray.push(`§a${materials[i][2]} x${materials[i][1]} (${requiredMaterials[i][1]})§r`);
    }
    if (coalCount) textArray.push(`§aCoal x${selectedCraft.fuelCost} (${coalCount})`);
    const form = new ModalFormData()
        .title(`${menu.title}`)
        .textField(`${menu.craftSignifier} §5${selectedCraft.name}§r.\n\n${menu.bodyMissing3}\n${textArray.map(e => {
            return e;
        }).join("\n")}`, '', { defaultValue: '' })
        .toggle('Add Signature', {defaultValue: true})
        .slider(`${menu.slider}`, 1, lowestMaterial, { defaultValue: 1, valueStep: 1 })
    const response = await form.show(player)

    if (!response.canceled) {
        if (player.dimension.getBlock(blockLocation).typeId != menu.block) return player.sendMessage(`§o§7%general.block_gone`);
        else {
            player.__craftingId = menu.craftingId;
            craftItems(player, player.getComponent('minecraft:inventory').container, menu, selectedCraft, response.formValues[2], skillLevel, blockLocation, coalCount, response.formValues[1]);
        }
    }
    return;
}

//checks whether an item is craftable
export async function isCraftable(inventory, requiredMaterials, matList) {
    const materialAmounts = await getMaterials(inventory, matList);
    const mats = await getRequiredMaterials(materialAmounts, requiredMaterials);

    for (const requiredItem of requiredMaterials) {
        const entry = mats.find(material => material[0] === requiredItem[0]);

        if (entry[1] < requiredItem[1]) {
            return false;
        }
    }
    return true;
}
//craft the number of potions the player selected
export function craftItems(player, inventory, menu, craft, amount, skillLevel, blockLocation, coalCount = false, addSignature) {
    const allMaterials = menu.materials;
    const craftMaterials = craft.materials;
    const fuelCost = craft?.fuelCost;
    const sourceBlock = menu.block;
    const craftSound = menu.craftSound;
    const experienceFilter = player.getDynamicProperty('experience_hud_filter');
    const levelDifference = skillLevel > 99 ? 99 : skillLevel - craft.requiredLevel;
    player.__craftingProgress = 0;
    player.__craftedAmount = 0;
    player.__isCrafting = true;
    const craftItems = system.runInterval(async () => {
        if (player.__isCrafting) player.__craftingProgress++;
        else system.clearRun(craftItems);


        if (player.__craftingProgress >= 40 && player.__isCrafting) {

            if (player.dimension.getBlock(blockLocation).typeId != sourceBlock) {
                return player.sendMessage(`§o§7%general.block_gone`);
            }

            //do one check to verify the player has the materials in their inventory
            const materialAmounts = await getMaterials(inventory, allMaterials);
            const specificMaterialAmounts = await getRequiredMaterials(materialAmounts, craftMaterials);
            let coal = 0;
            if (coalCount) {
                for (let i = 0; i < inventory.size; i++) {
                    const item = inventory.getItem(i);
                    if (!item) continue;
                    if (item.typeId == 'minecraft:coal' || item.typeId == "minecraft:charcoal") coal += item.amount;
                }
            }
            let lowestAmount;
            if (fuelCost) lowestAmount = Math.min(await getLowestCraftableAmount(specificMaterialAmounts, craft.materials), coal);
            else lowestAmount = await getLowestCraftableAmount(specificMaterialAmounts, craft.materials);

            const playerLocation = player.location;
            if (lowestAmount == 0) {
                timeoutCraftingHud(player)
                return player.sendMessage(`§o§7%crafting.notEnoughMaterials`);
            }
            else if (amount == 0) {
                timeoutCraftingHud(player);
                player.sendMessage(`§o§7%crafting.complete`);
            }
            else if (player.__craftingId == 0) {
                timeoutCraftingHud(player);
                player.sendMessage(`§o§7%crafting.cancel.general`);
            }
            else if (Math.hypot(playerLocation.x - blockLocation.x, playerLocation.y - blockLocation.y, playerLocation.z - blockLocation.z) > 10) {
                player.sendMessage(`§o§7%crafting.cancel.distance`);
                timeoutCraftingHud(player)
            }
            else {
                //need to create special case instance for crafting potions to rnandomly role a value of 1-4 on end identifier based on levelDifference
                removeMaterials(inventory, craft.materials, menu.skill, player.getDynamicProperty('Head'));
                if (coalCount) removeItemStack(inventory, [`minecraft:coal`, "minecraft:charcoal"], fuelCost);
                player.playSound(craftSound, playerLocation);
                giveSkillExperience(player, menu.skillsToGiveExperience, craft.xp);
                if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${craft.xp} ${menu.icon} §r%general.xp`);
                checkForLevelUp(player, [menu.unlocks]);
                if (menu.skill == 'herblore_level') givePotion(inventory, levelDifference, craft.id, craft.lore, player.getDynamicProperty('Head'), player, addSignature);
                else addItemStack(inventory, craft.id, 1, player, addSignature);
                if(menu.block == 'runecraft:anvil' && Math.round(Math.random() * 5000) == 1) {
                    addItemStack(inventory, 'runecraft:smithing_party_hat', 1, player, false);
                }
                amount--;
                player.__craftedAmount++;
            }
            if (amount == 0) {
                timeoutCraftingHud(player)
                player.sendMessage(`§o§7%crafting.complete`);
                return system.clearRun(craftItems);
            }
            if (player.__isCrafting) player.__craftingProgress = 0;
        }
    }, 1)
}

export function timeoutCraftingHud(player) {
    player.__isCrafting = false;
    system.runTimeout(() => {
        if (player.__isCrafting == false) return player.__craftingId = 0;
    }, 60)
    return;
}

function givePotion(inventory, difference, id, lore, headSlot, player, addSignature) {
    const d = Math.max(0, Math.min(difference, 20));
    const t = d / 20; // goes from 0 to 1 as difference increases

    // Start with high weight on 1 and 2, shift toward 3 and 4
    const w1 = (1 - t) * 4 + 1;  // From 5 → 1
    const w2 = (1 - t) * 3 + 1;  // From 4 → 1
    const w3 = t * 3 + 1;        // From 1 → 4
    const w4 = t * 5 + 1;        // From 1 → 6

    const totalWeight = w1 + w2 + w3 + w4;
    const rand = Math.random() * totalWeight;

    let value;
    if (headSlot == 'runecraft:herblore_skillcape') value = 4;
    else if (rand < w1) value = 1;
    else if (rand < w1 + w2) value = 2;
    else if (rand < w1 + w2 + w3) value = 3;
    else value = 4;
    const item = new ItemStack(id + value, 1);
    const randomValue = (Math.random() * 18) + difference;
    item.setLore([`§r§7${lore} (4:00) ${addSignature ? `\n§eBrewed by ${player.name}` : ''}`]);
    inventory.addItem(item);
    return;
}

export function instantCancelCraftingHud(player) {
    return player.__craftingId = 0;

}

//the player does not have the required materials to craft the item
export async function missingMaterials(selectedCraft, requiredMaterials) {
    let textArray = [];
    const materials = selectedCraft.materials;
    for (let i = 0; i < requiredMaterials.length; i++) {
        if (requiredMaterials[i][1] < materials[i][1]) textArray.push(`§c${materials[i][2]} x${materials[i][1]} (§c${requiredMaterials[i][1]})`);
        else textArray.push(`§a${materials[i][2]} x${materials[i][1]} (§a${requiredMaterials[i][1]})`);
    }
    return textArray;
}

/*

Purpose: Remove specified number of each material that is part of materialArray.

This is used in duration crafts, where a player will craft 1 item every _ seconds

*/
export async function removeMaterials(inventory, materialArray, skill, headSlot) {
    for (let i = 0; i < materialArray.length; i++) {
        let numberToRemove = materialArray[i][1];
        for (let x = 0; x < inventory.size; x++) {
            const item = inventory?.getItem(x);
            if (item?.typeId == materialArray[i][0]) {
                const itemId = item?.typeId;
                let removeChance;
                removeChance = Math.random();
                if ((skill == 'herblore_level' && headSlot == 'runecraft:herblore_skillcape' && itemId != 'minecraft:potion')) {
                    if (removeChance <= 0.10) {
                        numberToRemove--;
                    }
                }
                else item.amount > numberToRemove ? (inventory.setItem(x, new ItemStack(itemId, item.amount - numberToRemove)), numberToRemove = 0) : (inventory.setItem(x, undefined), numberToRemove -= item.amount)
                if (numberToRemove == 0) break;
            }
        }
    }
    return;
}

/*

Purpose: gets the lowest material that is part of materialArray.

This is used to determine the maximum amount of an item that can still be crafted.

*/
export async function getLowestAmount(materialArray) {
    let smallestNumber = materialArray[0][1];
    for (let i = 1; i < materialArray.length; i++) {
        if (materialArray[i][1] < smallestNumber) {
            smallestNumber = materialArray[i][1]
        }
    }
    return smallestNumber;
}

/*

Purpose: get a list of materials and their amounts based on an array of ingredients

This is used to store and verify that the player has the required materials.

*/
export async function getMaterials(inventory, materialList) {
    let newMaterialList = JSON.parse(JSON.stringify(materialList));
    for (let x = 0; x < inventory.size; x++) {
        const item = inventory.getItem(x);
        if (!item) continue;
        for (let i = 0; i < newMaterialList.length; i++) {
            if (item.typeId == newMaterialList[i][0]) newMaterialList[i][1] += item.amount;
        }
    }
    return newMaterialList;
}

export async function getRequiredMaterials(materialAmounts, requiredMaterials) {
    let newMaterials = [];
    for (const currentMaterial of requiredMaterials) {
        newMaterials.push(materialAmounts.find(test => test[0] === currentMaterial[0]));
    }
    return newMaterials;
}

export async function getLowestCraftableAmount(availableAmounts, requiredPerCraft) {
    let minCrafts = Infinity;

    for (const [materialId, requiredAmount] of requiredPerCraft) {
        const availableEntry = availableAmounts.find(entry => entry[0] === materialId);
        const available = availableEntry ? availableEntry[1] : 0;

        const possibleCrafts = Math.floor(available / requiredAmount);
        if (possibleCrafts < minCrafts) {
            minCrafts = possibleCrafts;
        }
    }
    return minCrafts;
}
