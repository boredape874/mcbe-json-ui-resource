import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { ItemStack, world, EquipmentSlot } from '@minecraft/server';
import { getPlayerScore } from '../scoreboardsAndProperties';
import { addItemStack } from '../inventoryHelperFunctions.js';
import { salvageSmithList, smith } from "./smith.js";
import { addPadding } from "../hud.js";
const slots = [
    'Mainhand',
    'Head',
    'Chest',
    'Legs',
    'Feet',
    'Offhand'
]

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

function formatEnchantments(enchantments) {
    const formatEnchantmentName = id =>
        id.split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');

    const enchantmentText = (enchantments?.length > 0
        ? `§e` + enchantments.map(entry => {
            const name = formatEnchantmentName(entry.type.id);
            const level = romanMap[entry.level] || entry.level;
            return `${name} ${level}`;
        }).join(`\n`)
        : ``);
    return enchantmentText;
};

function buildItemDetailText(notEnoughMaterials, repairableArrayLength, attemptedRepairItem, material) {
    let message = '';
    if (notEnoughMaterials) message += `%repair.body.not_enough_materials §r(${attemptedRepairItem.itemName}§r).\n\n§r%repair.body.type ${material.name}\n\n§5${itemDetails(attemptedRepairItem)}§r\n\n`;
    if (repairableArrayLength) message += `%repair.body.items`;
    else message += `%repair.body.no_items`;
    return message;
}

function itemDetails(repairItem) {
    const maxDurability = repairItem.durabilityMax;
    const damageDurability = repairItem.durabilityDamage;
    const currentDurability = maxDurability - damageDurability;
    const itemName = repairItem.itemName;
    const durabilityText = (currentDurability != maxDurability ? `§c` : `§a`) + currentDurability + `§r/§a` + maxDurability;
    const enchantmentText = formatEnchantments(repairItem.enchantments);
    const itemIdentifierText = repairItem.itemIdentifier;
    return (`§5${itemName}\n§f%salvage.id§h ${itemIdentifierText}\n§f%salvage.durability ${durabilityText}${enchantmentText ? `\n§f%salvage.enchants\n§e` + enchantmentText : ``}`)
}

const capitalizeFirst = str => str.charAt(0).toUpperCase() + str.slice(1);

export async function repairMenu(player, blockLocation, notEnoughMaterials = false, selectedItem = false, requiredMaterial = false) {
    if (player.__isThieving || (player.__craftingId > 0 && player.dimension.getBlock(blockLocation).typeId != `runecraft:anvil`)) return player.sendMessage(`%general.busy`);

    const inventory = player.getComponent('minecraft:inventory').container;
    const repairMaterials = getRepairMaterials(inventory);
    let repairableArray = [];
    repairableArray.push(...findRepairItem(player, slots, 0), ...findRepairItem(player, inventory, 1));
    const form = new ActionFormData()
        //.title('%repair.title')
        .title('%repair.title')
        .body(`${buildItemDetailText(notEnoughMaterials, repairableArray.length, selectedItem, requiredMaterial)}`)

    //make buttons
    for (const entry of repairableArray) {
        const requiredMaterial = repairMaterials.find(material => material.type === entry.repairDetails.type);

        //durability display for button
        const maxDurability = entry.durabilityMax;
        const damageDurability = entry.durabilityDamage;
        const durabilityPercent = addPadding(Math.trunc(((maxDurability - damageDurability) / maxDurability) * 100), 3);

        //enchantments display
        const isEnchanted = entry.enchantments.length;
        //Repair Material: Black (Need: 6 Have:
        //button
        if (requiredMaterial.value) form.button(';;' + durabilityPercent + `;` + isEnchanted + ';' + entry.equipped + ';' + itemDetails(entry) + `\n§b%repair.body.type§d ` + requiredMaterial.name, entry.repairDetails.unlockedTexture);
        else form.button(';;' + durabilityPercent + `;` + isEnchanted + ';' + entry.equipped + ';' + itemDetails(entry) + `\n§r%repair.body.type§5 ` + requiredMaterial.name, entry.repairDetails.notEnoughMaterialsTexture);
    }
    form.button(`%repair.title`);
    const response = await form.show(player)
    if (!response.canceled) {
        if (player.dimension.getBlock(blockLocation).typeId != 'runecraft:anvil') return player.sendMessage(`§o§7%general.block_gone`); // Crafting block interacted with is gone

        if (response.selection == repairableArray.length) return smith(player, blockLocation);
        const selectedItem = repairableArray[response.selection];
        const requiredMaterial = repairMaterials.find(material => material.type === selectedItem.repairDetails.type);
        if (!requiredMaterial.value) repairMenu(player, blockLocation, true, selectedItem, requiredMaterial);
        else repairAmountSelection(player, inventory, blockLocation, selectedItem, requiredMaterial);
    }
    return;
}

//search through equipment and inventory for any items that can be repaired
function findRepairItem(player, array, slotType) {
    const equippable = player.getComponent('minecraft:equippable');
    const arraySize = slotType === 0 ? array.length : array.size;

    const result = [];
    for (let i = 0; i < arraySize; i++) {
        const item = slotType ? array.getItem(i) : equippable.getEquipment?.(slots[i]);
        if (!item) continue;

        if (slotType === 1 && i === player.selectedSlotIndex) continue;

        const repairEntry = salvageSmithList.find(entry => entry.id === item.typeId);
        if (!repairEntry) continue;

        const durability = item.getComponent('minecraft:durability');
        if (!durability.damage) continue;
        const repairItem = {
            slot: i,
            equipped: slotType,
            item: item,
            itemName: item?.nameTag ?? repairEntry.name,
            itemIdentifier: item.typeId,
            enchantments: item.getComponent('minecraft:enchantable')?.getEnchantments(),
            durabilityMax: durability.maxDurability,
            durabilityDamage: durability.damage,
            repairDetails: repairEntry
        };

        result.push(repairItem);
    }

    return result;
}

//repair cost is decreased by a maximum of 100% base
async function repairAmountSelection(player, inventory, blockLocation, selectedItem, requiredMaterial) {

    //level difference
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const smithingLevelDifference = getPlayerScore(player, 'smithing_level') - selectedItem.repairDetails.requiredLevel;
    const baseCostReduction = clamp((smithingLevelDifference - 1) / 19, 0, 1);

    //material cost discount
    const maxReduction = 0.5; // max 50% reduction
    const effectiveReduction = baseCostReduction * maxReduction;

    //durability percent
    const maxDurability = selectedItem.durabilityMax;
    const damageDurability = selectedItem.durabilityDamage;
    const durabilityPercent = (maxDurability - damageDurability) / maxDurability;

    //max cost with no reductions applied
    const maxRepairCost = selectedItem.repairDetails.range[0] * 9;

    //material cost
    const baseMaterialCost = (maxRepairCost - (maxRepairCost * durabilityPercent));
    const maxMaterialCost = Math.ceil(baseMaterialCost * (1 - effectiveReduction));

    //final material cost and checking whether the player has the materials to do a full repair and adjusting the slider based on this info. (IF they do not have enough materials for a full repair, we force the slider max to the max materials the player has)
    const realMaterialCost = maxMaterialCost > requiredMaterial.value ? requiredMaterial.value : maxMaterialCost;

    const form = new ModalFormData()
        .title('%repair_amount.title')
        .textField(`%repair_amount.body\n\n${itemDetails(selectedItem)}\n\n§r%repair.body.type§5 ${requiredMaterial.name}\n§r(%repair_amount.body_max §3${realMaterialCost} §r%repair_amount.body_required §3${maxMaterialCost}§r)`, '')
        .slider(`%smithing.slider`, 1, realMaterialCost, { defaultValue: 1, valueStep: 1 })
    const response = await form.show(player)

    if (!response.canceled) {
        if (player.dimension.getBlock(blockLocation).typeId != 'runecraft:anvil') return player.sendMessage(`§o§7%general.block_gone`); // Crafting block interacted with is gone

        removeRepairMaterials(player, inventory, selectedItem.repairDetails.type, response.formValues[1]);
        repairItem(player, inventory, selectedItem, response.formValues[1], maxMaterialCost);
        repairMenu(player, blockLocation);
    }
    return;
    //get % range from value

    //lock minimum to 1,  shovel 0.02
}

function repairItem(player, inventory, selectedItem, repairAmount, maxRepairAmount) {
    const maxDurability = selectedItem.durabilityMax;
    const damageDurability = selectedItem.durabilityDamage;
    const item = selectedItem.item;

    const durabilityRepaired = (damageDurability / maxRepairAmount) * repairAmount;

    item.getComponent('minecraft:durability').damage = damageDurability - durabilityRepaired;

    player.playSound('random.anvil_use'); //sound
    player.sendMessage(`§o${selectedItem.itemName}§7 %repair.repaired`)
    //set new repaired item
    if (selectedItem.equipped === 1) inventory.setItem(selectedItem.slot, item);
    else player.getComponent('minecraft:equippable').setEquipment(slots[selectedItem.slot], item);

    return;
}

const repairMaterialList = {
    'minecraft:copper_nugget': { type: 'copper', value: 1 },
    'minecraft:copper_ingot': { type: 'copper', value: 9 },
    'minecraft:iron_nugget': { type: 'iron', value: 1 },
    'minecraft:iron_ingot': { type: 'iron', value: 9 },
    'minecraft:gold_nugget': { type: 'gold', value: 1 },
    'minecraft:gold_ingot': { type: 'gold', value: 9 },
    'runecraft:steel_nugget': { type: 'steel', value: 1 },
    'runecraft:steel_ingot': { type: 'steel', value: 9 },
    'runecraft:black_nugget': { type: 'black', value: 1 },
    'runecraft:black_ingot': { type: 'black', value: 9 },
    'runecraft:mithril_nugget': { type: 'mithril', value: 1 },
    'runecraft:mithril_ingot': { type: 'mithril', value: 9 },
    'runecraft:adamant_nugget': { type: 'adamant', value: 1 },
    'runecraft:adamant_ingot': { type: 'adamant', value: 9 },
    'runecraft:rune_nugget': { type: 'rune', value: 1 },
    'runecraft:rune_ingot': { type: 'rune', value: 9 },
    'minecraft:breeze_rod': { type: 'breeze', value : 1}
}

function getRepairMaterials(inventory) {
    let repairMaterials = [
        { type: 'copper', value: 0, name: '%repair.copper' },
        { type: 'iron', value: 0, name: '%repair.iron' },
        { type: 'gold', value: 0, name: '%repair.gold' },
        { type: 'steel', value: 0, name: '%repair.steel' },
        { type: 'black', value: 0, name: '%repair.black' },
        { type: 'mithril', value: 0, name: '%repair.mithril' },
        { type: 'adamant', value: 0, name: '%repair.adamant' },
        { type: 'rune', value: 0, name: '%repair.rune' },
        { type: 'breeze', value: 0, name: '%repair.breeze'}
    ];

    for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);
        if (!item) continue;

        const itemIdentifier = item.typeId;
        const material = repairMaterialList[itemIdentifier];
        if (!material) continue;

        const materialIndex = repairMaterials.findIndex(entry => entry.type === material.type);
        if (materialIndex === -1) continue;

        repairMaterials[materialIndex].value += material.value * item.amount;
    }

    return repairMaterials;
}

export function removeRepairMaterials(player, inventory, typeToRemove, amountToRemove) {
if(player.getComponent('minecraft:equippable').getEquipment(EquipmentSlot.Head)?.typeId === 'runecraft:smithing_skillcape' && getPlayerScore(player, 'smithing_level') >= 99) {
        amountToRemove = Math.ceil(amountToRemove * 0.60);
    }
    const materialsToSearchFor = Object.entries(repairMaterialList).filter(([id, entry]) => entry.type === typeToRemove);
    for (let i = 0; i < inventory.size && amountToRemove > 0; i++) {


        const currentInventoryItem = inventory.getItem(i);
        if (!currentInventoryItem) continue;

        const match = materialsToSearchFor.find(([id, _]) => id === currentInventoryItem.typeId);
        if (!match) continue;

        const itemAmount = currentInventoryItem.amount;
        let totalValueInStack = itemAmount * match[1].value;

        //player has more of the item than what needs to be removed
        if (totalValueInStack > amountToRemove) {
            totalValueInStack -= amountToRemove;
            amountToRemove = 0;

            //if the stack was nuggets, do not convert into ingots
            if (currentInventoryItem.typeId === materialsToSearchFor[0][0]) {
                const nuggetsToReturn = totalValueInStack;
                inventory.setItem(i, new ItemStack(materialsToSearchFor[0][0], nuggetsToReturn));
            }
            else {
                const nuggetsToReturn = totalValueInStack % 9;
                const ingotsToReturn = Math.floor(totalValueInStack / 9);
                if(ingotsToReturn) inventory.setItem(i, new ItemStack(materialsToSearchFor[1][0], ingotsToReturn)) 
                else inventory.setItem(i, undefined);
                if (nuggetsToReturn) addItemStack(inventory, materialsToSearchFor[0][0], nuggetsToReturn, player, false);
            }
        }
        else {
            inventory.setItem(i, undefined);
            amountToRemove -= totalValueInStack;
        }
    }
    return;
}