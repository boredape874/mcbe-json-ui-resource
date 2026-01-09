import { ModalFormData } from "@minecraft/server-ui";
import { system } from '@minecraft/server';
import { getMaterials, getRequiredMaterials, getLowestCraftableAmount, removeMaterials, timeoutCraftingHud } from "../crafting.js";
import { getFuelAmount, removeFuel } from "./fuel.js";
import { addItemStack } from "../inventoryHelperFunctions.js";
import { giveSkillExperience } from "../scoreboardsAndProperties";
import { checkForLevelUp } from "../experience.js";

//menu to select how many of an item the player wants to craft
export async function forgeAmountSelection(player, menu, inventory, lowestMaterial, requiredMaterials, selectedCraft, skillLevel, blockLocation, fuel) {
    let textArray = [];
    const materials = selectedCraft.materials;
    for (let i = 0; i < requiredMaterials.length; i++) {
        textArray.push(`§a${materials[i][2]} x${materials[i][1]} (${requiredMaterials[i][1]})§r`);
        
    }
    textArray.push(`§aFuel x${selectedCraft.fuelCost} (${fuel})`);
    const form = new ModalFormData()
        .title(`${menu.title}`)
        .textField(`${menu.craftSignifier} §5${selectedCraft.name}§r.\n\n${menu.bodyMissing3}\n${textArray.map(e => {
            return e;
        }).join("\n")}`, '', { defaultValue: '' })
        .slider(`${menu.slider}`, 1, lowestMaterial, { defaultValue: 1, valueStep: 1 })
    const response = await form.show(player)

    if (!response.canceled) {
        if (player.dimension.getBlock(blockLocation).typeId != `runecraft:furnace`) return player.sendMessage(`§o§7%general.block_gone`);
        else {
            forgeItems(player, menu, inventory, selectedCraft, response.formValues[1], skillLevel, blockLocation, fuel);
        }
    }
    return;
}

//craft the number of potions the player selected
export function forgeItems(player, menu, inventory, craft, amount, skillLevel, blockLocation) {
    const requiredMaterials = menu.materials;
    const craftSound = menu.craftSound;
    const craftMaterials = craft.materials;
    const fuelCost = craft?.fuelCost;

    const levelDifference = skillLevel > 99 ? 99 : skillLevel - craft.requiredLevel;
    const selectedFuel = player.getDynamicProperty('fuel_selected');
    player.__craftingProgress = 0;
    player.__craftedAmount = 0;
    player.__craftingId = 2;
    player.__isCrafting = true;
    const craftItems = system.runInterval(async () => {
        if (player.__isCrafting) player.__craftingProgress++;
        else system.clearRun(craftItems);


        if (player.__craftingProgress >= 40 && player.__isCrafting) {

            if (player.dimension.getBlock(blockLocation).typeId != 'runecraft:furnace') return player.sendMessage(`§o§7%general.block_gone`);

            const materialAmounts = await getMaterials(inventory, requiredMaterials);
            const specificMaterialAmounts = await getRequiredMaterials(materialAmounts, craftMaterials);
            const fuel = await getFuelAmount(player, selectedFuel);
            const filteredFuel = fuel[1];
            const selectedFuelAmount = fuel[2];
            const currentFuel = player.getDynamicProperty('current_fuel');
            const totalFuel = currentFuel + selectedFuelAmount;
            const lowestAmount = await getLowestCraftableAmount(specificMaterialAmounts, craft.materials);
            const playerLocation = player.location;
            if (lowestAmount == 0 || totalFuel < fuelCost) {
                timeoutCraftingHud(player);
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
                timeoutCraftingHud(player);
            }
            else {
                
                removeMaterials(inventory, craft.materials, menu.skill, player.getDynamicProperty('Head'));
                removeFuel(player, inventory, filteredFuel, fuelCost);
                player.playSound(craftSound, playerLocation);
                giveSkillExperience(player, menu.skillsToGiveExperience, craft.xp);
                const experienceFilter = player.getDynamicProperty('experience_hud_filter');
                if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${craft.xp} ${menu.icon} §r%general.xp`);
                checkForLevelUp(player, [menu.unlocks]);
                addItemStack(inventory, craft.id, 1, player, false);

                amount--;
                player.__craftedAmount++;
            }
            if (amount == 0) {
                timeoutCraftingHud(player);
                player.sendMessage(`§o§7%crafting.complete`);
                return system.clearRun(craftItems);
            }
            if (player.__isCrafting) player.__craftingProgress = 0;
        }
    }, 1)
}