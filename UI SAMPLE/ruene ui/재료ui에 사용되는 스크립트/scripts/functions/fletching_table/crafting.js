import { world, system } from '@minecraft/server';
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { getPlayerScore } from '../scoreboardsAndProperties';
import { fletchingTableInfo } from './fletching_list';
import { addPadding } from '../hud';



//CURRENTLY THIS DOES NOT ACCOUNT FOR FUEL, DO THIS AFTER
// WE ALSO NEED TO REDUCE THE AMOUNT OF MATERIALS THE PLAYER HAS BY WHAT THEY HAVE ALREADY CRAFTED, NEED NEW FUNCTION TO ADD UP MATERIAL COSTS
export async function craftMenu(player, block, tableInfo, currentlySelectedCrafts = [], lastCraft = false, bodyText = '') {
    const dimension = player.dimension;
    const blockLocation = block.location;
    const playerCraftingId = player.__craftingId;
    const playerSkillLevel = getPlayerScore(player, tableInfo.skill);
    const blockAtInteractLocation = dimension.getBlock(blockLocation);
    const blockAtInteractLocationId = blockAtInteractLocation.typeId;
    const menuCraftingBlockId = tableInfo.craftingBlockId;
    const menuCraftingId = tableInfo.craftingId;
    let menuCraftingItems = JSON.parse(JSON.stringify(tableInfo.craftItems))
    const menuMaterialList = tableInfo.materialList;
    const inventory = player.getComponent('minecraft:inventory').container;

    //the player is busy and cannot interact with the block at this time (thieving, crafting another item, etc.)
    if (player.__isThieving || (playerCraftingId > 0 && blockAtInteractLocationId != menuCraftingBlockId)) {
        return player.sendMessage(`%general.busy`);
    }

    //the player is currently crafting and wants to cancel their remaining crafts
    if (playerCraftingId == menuCraftingId && blockAtInteractLocationId == menuCraftingBlockId) {
        player.sendMessage(`§7§o%crafting.cancel.general`);
        return timeoutCraftingHud(player);
    }

    //get total materials 
    let materials = await getMaterials(inventory, menuMaterialList);
    if(currentlySelectedCrafts.length > 0) materials = await adjustMaterialsBasedOnSelectedCrafts(player, currentlySelectedCrafts, materials);
    
    //update the crafting items list to add available amounts and update isCraftable tag
    menuCraftingItems = await addCraftingListDetails(menuCraftingItems, materials);


    //establishes applied filters
    if (!player[tableInfo.filterProperty]) player[tableInfo.filterProperty] = "0".repeat(tableInfo.filters.length);
    const playerCraftingFilters = player[tableInfo.filterProperty];
    const filterList = tableInfo.filters;
    const appliedFilters = filterList.filter((_, i) => playerCraftingFilters[i] === '1');

    //check if filters are applied and filter the crafting list to those specified
    if (appliedFilters.length > 0) menuCraftingItems = filterCraftingItems(appliedFilters, menuCraftingItems, playerSkillLevel);
    
    
    //crafting items
    for (const item of menuCraftingItems) {
        item.itemDetails = await getItemDetails(item, currentlySelectedCrafts, playerSkillLevel);
    }
    const ids = new Set(currentlySelectedCrafts.map(entry => entry.id));
    const selectedInfo = menuCraftingItems.filter(entry => ids.has(entry.id));

    const form = new ActionFormData()
    form.title(tableInfo.title)
    form.body(addPadding(filterList.length, 2) + `;` + tableInfo.body + bodyText + `;` + ((currentlySelectedCrafts.length > 0) ? '\n\n' + selectedInfo.map(entry => entry.itemDetails[0]).join("\n") : ''))

    //crafting items
    for (const item of menuCraftingItems) {
        form.button(item.itemDetails[0], item.itemDetails[1]);
    }
    if (currentlySelectedCrafts.length > 0) form.button(`CRAFT CRAFT CRAFT CRAFT`);

    //filters
    for (let i = 0; i < filterList.length; i++) {
        form.button(player[tableInfo.filterProperty][i] + `;` + filterList[i])
    }

    const response = await form.show(player)
    if (response.canceled) return;

    const selection = response.selection;
    //selected a filter
    if (selection >= menuCraftingItems.length) {
        const tableFilterProperty = player[tableInfo.filterProperty];
        const filterSelected = selection - menuCraftingItems.length;
        const newCharInsert = tableFilterProperty[filterSelected] == '1' ? '0' : '1';

        player[tableInfo.filterProperty] = tableFilterProperty.slice(0, filterSelected) + newCharInsert + tableFilterProperty.slice(filterSelected + 1);
        craftMenu(player, block, tableInfo, currentlySelectedCrafts);
    }
    else {
        //selected an item to craft
        const selectedCraft = menuCraftingItems[selection];
        const maxCraftableAmount = selectedCraft.craftableAmount;
        const isAlreadySelected = currentlySelectedCrafts.some(entry => entry.id == selectedCraft.id);

        //locked
        if (selectedCraft.requiredLevel > playerSkillLevel) craftMenu(player, block, tableInfo, currentlySelectedCrafts, selectedCraft, 'HARLOW - LOCKED PLACEHOLDER');
        //not craftable
        else if (selectedCraft.craftableAmount == 0 && !isAlreadySelected) craftMenu(player, block, tableInfo, currentlySelectedCrafts, selectedCraft, 'HARLOW - NOT ENOUGH MATERIALS PLACEHOLDER');

        else if (selectedCraft.craftableAmount >= 0) {
            
            //craftable - unselected (add to list)
            if (!isAlreadySelected) {
                const amountSelectionInfo = await amountSelection(player, block, tableInfo, selectedCraft, maxCraftableAmount);
                if (amountSelectionInfo.amount > 0) {
                    selectedCraft.amountSelectedToCraft = amountSelectionInfo.amount;
                    selectedCraft.addSignature = amountSelectionInfo.addSignature;
                    currentlySelectedCrafts.push(selectedCraft);
                }
            }
            else {
                //find the selection
                const currentSelection = currentlySelectedCrafts.filter(entry => entry.id == selectedCraft.id)[0];
                
                const amountSelectionInfo = await amountSelection(player, block, tableInfo, currentSelection, maxCraftableAmount);
                const index = currentlySelectedCrafts.findIndex(entry => entry.id === currentSelection.id);
                if(amountSelectionInfo.amount > 0) { 
                    currentSelection.amountSelectedToCraft = amountSelectionInfo.amount;
                    currentSelection.addSignature = amountSelectionInfo.addSignature;
                    currentlySelectedCrafts.splice(index, 1, currentSelection);
                    
                }
                else currentlySelectedCrafts.splice(index, 1); //remove the item from the list, an amount of 0 was selected
            }
            await craftMenu(player, block, tableInfo, currentlySelectedCrafts, selectedCraft);
        }
    }
}

async function getItemDetails(item, currentlySelectedCrafts, playerSkillLevel) {
        const isSelected = currentlySelectedCrafts.find(entry => entry.id == item.id);
        const isUnlocked = item.requiredLevel > playerSkillLevel;
        const isCraftable = item.craftableAmount > 0;
        const requiredMaterials = item.requiredMaterials;
        let materialText = '';
        for(const material of requiredMaterials) {
            let materialTextures = ';';
            const possibleMaterials = material.possibleMaterials;
            for(const possibleMaterial of possibleMaterials) {
                materialTextures = materialTextures + possibleMaterial.texture + ';';
            }
            materialText = '§d' + materialText + (material.altName ? material.altName : '§d' + possibleMaterials[0].id) + ' ' + materialTextures + '§e\nNeeded §r(' + (isSelected ? material.amountNeeded * isSelected?.amountSelectedToCraft : material.amountNeeded) + ') §eAvailable §r(' + material.amountAvailable + ')\n';
        }
        return [item.name + ` §r(%general.level ${item.requiredLevel}§r)` + (isSelected ? ' (' + isSelected?.amountSelectedToCraft + ')' : '') + item.description + '\n\n' + materialText + '\n', isUnlocked ? item.lockedTexture : isSelected ? item.selectedTexture : isCraftable ? item.unlockedTexture : item.notEnoughMaterialsTexture];
}

//Get all materials from the players inventory, referenced by the tables materialList
async function getMaterials(inventory, materialList) {
    //creates a clone of the object
    const newMaterialList = materialList.map(m => ({ ...m }));

    //creates a lookup table for the new material object
    const materialMap = Object.fromEntries(
        newMaterialList.map((m, index) => [m.id, index])
    );

    for (let x = 0; x < inventory.size; x++) {
        const item = inventory.getItem(x);
        if (!item) continue;

        const index = materialMap[item.typeId];
        if (index !== undefined) newMaterialList[index].amount += item.amount;
    }
    return newMaterialList;
}

async function adjustMaterialsBasedOnSelectedCrafts(player, currentCrafts, materials) {

    //loop through current crafts, grab amount selected to be crafted
    for(const craft of currentCrafts) {
        const craftAmountSelected = craft.amountSelectedToCraft;
        const requiredMaterials = craft.requiredMaterials;
        for(let i = 0; i < requiredMaterials.length; i++) {
            let amountNeeded = requiredMaterials[i].amountNeeded * craftAmountSelected;
            const possibleMaterials = requiredMaterials[i].possibleMaterials;
            for(let x = 0; x < possibleMaterials.length && amountNeeded > 0; x++) {
                const material = possibleMaterials[x];
                const index = materials.findIndex(entry => entry.id === material.id);
                world.sendMessage(`${index}`)
                if(index === -1) return player.sendMessage(`This is an error and this material does not exist, please report it to the creator: ${material.id}`);
                const foundMaterial = materials.find(entry => entry.id === material.id);
                const amount = foundMaterial.amount;
                if(amount < 0) continue;
                if(amountNeeded - amount <= 0) {
                    materials[index].amount -= amountNeeded;
                    amountNeeded = 0;
                }
                else {
                    amountNeeded -= materials[index].amount;
                    materials[index].amount = 0;   
                }
            }
        }
    }
    return materials;
}

//current problem is that it is doubling the value every time I interact with the table
//craftable amount is also not being changed still
async function addCraftingListDetails(itemList, materials) {
    const newMaterialList = materials.map(m => ({ ...m }));

    const materialListMap = Object.fromEntries(
        newMaterialList.map((m, index) => [m.id, index])
    )

    for (let i = 0; i < itemList.length; i++) {
        let requiredMaterials = itemList[i].requiredMaterials;

        let craftableAmount = 0; //will be added to the crafting items craftableAmount after finishing the x loop
        for (let x = 0; x < requiredMaterials.length; x++) {
            const possibleMaterials = requiredMaterials[x].possibleMaterials;

            //get and fill amountAvaialble
            for (let y = 0; y < possibleMaterials.length; y++) {
                const index = materialListMap[possibleMaterials[y].id];

                if (index !== undefined) {
                    requiredMaterials[x].amountAvailable += newMaterialList[index].amount;
                }
            }
            itemList[i].craftableAmount = Math.min(Math.floor(requiredMaterials[x].amountAvailable / requiredMaterials[x].amountNeeded), itemList[i].craftableAmount); //get lowest craftable amount based on materials at each requiredMaterials loop completion
        }
    }
    return itemList;
}

//completely broken??
//filter the list of items that will be shown in the menu based on the filters the player has applied
export function filterCraftingItems(filters, list, level) {
    const isUnlockFilter = filters.some(entry => entry === 'unlocked');
    const isCraftableFilter = filters.some(entry => entry === 'craftable');
    filters = filters.filter(f => f !== "unlocked" && f !== "craftable");
    world.sendMessage(`${isUnlockFilter} ${isCraftableFilter} ${filters}`)
    const newList = list.filter((entry) => {
        if (isUnlockFilter && entry.requiredLevel >= level) return false;
        if (isCraftableFilter && entry.craftableAmount == 0) return false;
        if (filters.length > 0 && !entry.tags.some(tag => filters.includes(tag))) return false;
        return true;
    })
    return newList;
}

async function amountSelection(player, block, table, craft, maxCraftableAmount) {
    maxCraftableAmount += craft.amountSelectedToCraft ?? 0
    //for someone reason craftableAmount isn't saving
    const form = new ModalFormData()
    .title('PLACEHOLDER')
    .textField('PLACEHOLDER', '', {defaultValue: ''})
    .toggle('SIGNATURE PLACEHOLDER', {defaultValue: craft?.addSignature ? craft.addSignature : false})
    .slider('PLACEHOLDER', 0, maxCraftableAmount, {defaultValue: craft?.amountSelectedToCraft ? craft?.amountSelectedToCraft : 0, valueStep: 1})
    const response = await form.show(player)
    if(!response.canceled) {
        const formValues = response.formValues;
        return {amount: formValues[2], addSignature: formValues[1]};
    }
}

//timer for removing crafting hud elements from the screen
export function timeoutCraftingHud(player) {
    system.runTimeout(() => { if (player.__isCrafting == false) return player.__craftingId = 0; }, 60)
}