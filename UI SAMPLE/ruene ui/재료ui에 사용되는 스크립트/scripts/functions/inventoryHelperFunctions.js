import { ItemStack, world } from '@minecraft/server';

//need to loop through the inventory twice
export function addItemStack(inventory, itemToAddIdentifier, amountToAdd, player, crafted = false) {
    const temporaryItemStack = new ItemStack(itemToAddIdentifier, 1);
    const temporaryItemStackMaxAmount = temporaryItemStack.maxAmount;

    //search through the inventory, adding the item to any existing stacks that contain room
    for (let i = 0; i < inventory.size && amountToAdd > 0; i++) {
        const currentInventoryItem = inventory.getItem(i);
        if(!currentInventoryItem) continue;
        //if item is the same
        if (currentInventoryItem?.isStackableWith(temporaryItemStack)) {
            const currentInventoryItemAmount = currentInventoryItem.amount;
            const currentInventoryItemMaxAmount = currentInventoryItem.maxAmount;

            if (currentInventoryItemAmount == currentInventoryItemMaxAmount) continue; //inventory slot with same item is already full

            //if itemStack being added would be more than the max stack size of the item, set item in slot to it's max stack size, reduce amount of itemStack by difference between max stack size and current amount
            //else add the item normally as there is still space left in the compatible items stack
            if (currentInventoryItemAmount + amountToAdd > currentInventoryItemMaxAmount) currentInventoryItem.amount = currentInventoryItemMaxAmount;
            else currentInventoryItem.amount += amountToAdd;

            //set item to inventory and reduce the remaining amount to amount added               
            inventory.setItem(i, currentInventoryItem);
            amountToAdd -= (currentInventoryItemMaxAmount - currentInventoryItemAmount);
            if (amountToAdd <= 0) return;
        }
    }
    //while there are amounts of an item remaining to be added, we will add the item to the next empty slot
    let itemsDroppedOnGround = false;
    while (amountToAdd > 0) {
        let item = new ItemStack(itemToAddIdentifier, Math.min(amountToAdd, temporaryItemStackMaxAmount));
        if(crafted) item.setLore([`§r§eCrafted by ${player.name}`]);
        
        let remainingItems = inventory.addItem(item);
        if (remainingItems) {
            player.dimension.spawnItem(remainingItems, player.location);
            itemsDroppedOnGround = true;
        }
        amountToAdd -= temporaryItemStackMaxAmount;
    }
    if (itemsDroppedOnGround) player.sendMessage(`%general.inventoryFull`);
    return;
}

export function removeItemStack(inventory, itemToRemoveIdentifierArray, amountToRemove) {

    for (let i = 0; i < inventory.size && amountToRemove > 0; i++) {

        const currentInventoryItem = inventory.getItem(i);
        if (!itemToRemoveIdentifierArray.includes(currentInventoryItem?.typeId)) continue;
        //if item is the same
        const currentInventoryItemAmount = currentInventoryItem.amount;

        //more of an item in inventory slot than what needs to be removed
        if (currentInventoryItemAmount > amountToRemove) {
            currentInventoryItem.amount -= amountToRemove;
            inventory.setItem(i, currentInventoryItem);
            amountToRemove -= (currentInventoryItemAmount - currentInventoryItem.amount);
        }
        else {
            inventory.setItem(i, undefined);
            amountToRemove -= currentInventoryItemAmount;
        }

    }
    return;
}

//basic function that returns the number of an item in the players inventory, does not perform any special filters based on item durability/name/enchantments
export function getItemCount(inventory, itemToSearchFor) {
    let itemAmount = 0;
    for(let i = 0; i < inventory.size; i++) {
        const currentInventoryItem = inventory.getItem(i);
        if(currentInventoryItem?.typeId === itemToSearchFor) itemAmount += currentInventoryItem?.amount;
    }
    return itemAmount;
}

export function transferLore(player, inventory, newItemStack, lore) {
    if(!newItemStack) return;
    newItemStack.setLore(lore);
    inventory.setItem(player.selectedSlotIndex, newItemStack);
    return;
}