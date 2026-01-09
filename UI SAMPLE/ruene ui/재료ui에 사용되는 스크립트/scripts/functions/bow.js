import { system, world, ItemStack, MolangVariableMap } from "@minecraft/server";

const bows = [
    {
        item: "runecraft:beginner_bow",
        ammunition: [
            "runecraft:flint_arrow",
            "runecraft:copper_arrow"
        ]
    },
    {
        item: "runecraft:dark_oak_bow",
        ammunition: [
            "runecraft:flint_arrow",
            "runecraft:copper_arrow",
            "runecraft:iron_arrow"
        ]
    },
    {
        item: "runecraft:cherry_bow",
        ammunition: [
            "runecraft:flint_arrow",
            "runecraft:copper_arrow",
            "runecraft:iron_arrow",
            "runecraft:steel_arrow"
        ]
    },
    {
        item: "runecraft:mangrove_bow",
        ammunition: [
            "runecraft:flint_arrow",
            "runecraft:copper_arrow",
            "runecraft:iron_arrow",
            "runecraft:steel_arrow",
            "runecraft:mithril_arrow"
        ]
    },
    {
        item: "runecraft:warped_bow",
        ammunition: [
            "runecraft:flint_arrow",
            "runecraft:copper_arrow",
            "runecraft:iron_arrow",
            "runecraft:steel_arrow",
            "runecraft:mithril_arrow",
            "runecraft:adamant_arrow"
        ]
    },
    {
        item: "runecraft:crimson_bow",
        ammunition: [
            "runecraft:flint_arrow",
            "runecraft:copper_arrow",
            "runecraft:iron_arrow",
            "runecraft:steel_arrow",
            "runecraft:mithril_arrow",
            "runecraft:adamant_arrow",
            "runecraft:rune_arrow"
        ]
    }
]

const crossbows = [
    {
        unloaded: "runecraft:copper_crossbow",
        loaded: "runecraft:copper_crossbow_loaded",
        unusable: "runecraft:copper_crossbow_unusable",
        ammunition: [
            "runecraft:flint_arrow",
            "runecraft:copper_arrow"
        ]
    },
]

export function pickUpArrows(triggerId, entity) {
    if (triggerId !== 'runecraft:give_arrow') return;

    const entityType = entity.typeId;
    const location = entity.location;
    const players = entity.dimension.getEntities({
        location: { x: location.x - 0.75, y: location.y, z: location.z - 0.75 },
        volume: { x: 1.5, y: 1.5, z: 1.5 },
        families: ["player"]
    });

    for (const player of players) {
        const equippable = player.getComponent('minecraft:equippable');
        const offhand = equippable.getEquipment('Offhand');

        const giveArrow = () => {
            player.playSound('random.pop', player.location);
            entity.triggerEvent('runecraft:despawn');
        };

        //offhand has arrow
        if (offhand?.typeId === entityType && offhand.amount < offhand.maxAmount) {
            offhand.amount++;
            equippable.setEquipment('Offhand', offhand);
            giveArrow();
            return;
        }

        const inventory = player.getComponent('minecraft:inventory').container;

        //inventory has arrow
        for (let i = 0; i < inventory.size; i++) {
            const item = inventory.getItem(i);
            if (item?.typeId === entityType && item.amount < 64) {
                item.amount++;
                inventory.setItem(i, item);
                giveArrow();
                return;
            }
        }
        //no existing item exists and there is no space in offhand
        if (!inventory.addItem(new ItemStack(entityType, 1))) {
            giveArrow();
            return;
        }

        //no existing item exists, check offhand
        if (!offhand) {
            equippable.setEquipment('Offhand', new ItemStack(entityType, 1));
            giveArrow();
            return;
        }


    }
}

export function bowMechanicsCheck(player, usedItem) {
    const bow = bows.find(entry => entry.item == usedItem.typeId);
    if (!bow) return;

    //check for crit particles
    let holdDuration = 0;
    const holdDurationInterval = system.runInterval(() => {
        holdDuration++;
    }, 1);
    const critParticleStopUse = world.afterEvents.itemStopUse.subscribe((eventData) => {
        if (eventData.source.name == player.name) {
            system.clearRun(holdDurationInterval);
            holdDuration = 0;
            world.afterEvents.itemStopUse.unsubscribe(critParticleStopUse);
        }
    })

    const critParticleEntitySpawn = world.afterEvents.entitySpawn.subscribe((eventData) => {
        const entity = eventData.entity;
        //need to see if it's valid, but entity might be gone by the time this runs.
        try {
            if (entity.getComponent('minecraft:projectile')?.owner.name == player.name) {
                if (holdDuration >= 25) {
                    spawnCritParticle(entity);
                }
                world.afterEvents.entitySpawn.unsubscribe(critParticleEntitySpawn);
            }
        } catch (e) {
            world.afterEvents.entitySpawn.unsubscribe(critParticleEntitySpawn);
        }
    })

    //check for infinity on bow and arrow held in offhand
    if (!usedItem.getComponent('minecraft:enchantable').hasEnchantment('infinity')) return;
    const equippableComponent = player.getComponent('minecraft:equippable');
    const offhandItem = equippableComponent.getEquipment('Offhand');
    if (!offhandItem) return;
    const requiredAmmo = bow.ammunition.find(entry => entry == offhandItem.typeId);
    if (!requiredAmmo) return;
    const infinityStopUse = world.afterEvents.itemStopUse.subscribe((eventData) => {
        if (eventData.source.name == player.name) {
            equippableComponent.setEquipment('Offhand', offhandItem);
            world.afterEvents.itemStopUse.unsubscribe(infinityStopUse);
        }
    })
}

function replaceCrossbow(player, inventory, oldItem, newCrossbow) {
    const oldEnchantments = oldItem.getComponent('minecraft:enchantable').getEnchantments();
    const oldDurability = oldItem.getComponent('minecraft:durability').damage;

    const newItem = new ItemStack(newCrossbow, 1);
    newItem.getComponent('minecraft:enchantable').addEnchantments(oldEnchantments);
    newItem.getComponent('minecraft:durability').damage = oldDurability;
    newItem.nameTag = oldItem.nameTag;
    inventory.setItem(player.selectedSlotIndex, newItem);
}

export function enableCrossbowV2(player, usedItem) {
    const unusableCrossbow = crossbows.find(entry => entry.unusable == usedItem.typeId);
    if (!unusableCrossbow) return;

    const inventory = player.getComponent('minecraft:inventory').container;
    if(!checkForUsableArrows(inventory, unusableCrossbow.ammunition)) return;

    replaceCrossbow(player, inventory, usedItem, unusableCrossbow.unloaded);  
}


export function enableCrossbow(player, usedItem) {
    const unusableCrossbow = crossbows.find(entry => entry.unusable == usedItem.typeId);
    if (!unusableCrossbow) return;

    const inventory = player.getComponent('minecraft:inventory').container;
    if (!checkForUsableArrows(inventory, unusableCrossbow.ammunition)) return;
    if (usedItem.getDynamicProperty('useCounter') != 2) {
        usedItem.setDynamicProperty('useCounter', 2);
        inventory.setItem(player.selectedSlotIndex, usedItem);
    }
    else {
        const oldEnchantments = usedItem.getComponent('minecraft:enchantable').getEnchantments();
        const oldDurability = usedItem.getComponent('minecraft:durability').damage;

        const addedItem = new ItemStack(unusableCrossbow.unloaded);
        addedItem.getComponent('minecraft:enchantable').addEnchantments(oldEnchantments);
        addedItem.getComponent('minecraft:durability').damage = oldDurability;
        addedItem.setDynamicProperty('isCharged', false);
        inventory.setItem(player.selectedSlotIndex, addedItem)
    }

}

export function crossbowCharged(player, usedItem) {
    const loadedCrossbow = crossbows.find(entry => entry.loaded == usedItem.typeId)
    if (!loadedCrossbow) return;

    const inventory = player.getComponent('minecraft:inventory').container;
    usedItem.setDynamicProperty('isCharged', true);
    inventory.setItem(player.selectedSlotIndex, usedItem);
}
export function disableCrossbow(player, usedItem) {
    const unloadedCrossbow = crossbows.find(entry => entry.unloaded == usedItem.typeId);
    if (!unloadedCrossbow) return;

    const inventory = player.getComponent('minecraft:inventory').container;
    if(checkForUsableArrows(inventory, unloadedCrossbow.ammunition)) return;

    replaceCrossbow(player, inventory, usedItem, unloadedCrossbow.unusable);
    /*const inventory = player.getComponent('minecraft:inventory').container;

    const oldEnchantments = usedItem.getComponent('minecraft:enchantable').getEnchantments();
    const oldDurability = usedItem.getComponent('minecraft:durability').damage;
    if(checkForUsableArrows(inventory, unloadedCrossbow.ammunition)) return;

    const addedItem = new ItemStack(unloadedCrossbow.unusable);
    addedItem.getComponent('minecraft:enchantable').addEnchantments(oldEnchantments);
    addedItem.getComponent('minecraft:durability').damage = oldDurability;
    inventory.setItem(player.selectedSlotIndex, addedItem);*/


}

export function loadCrossbowV2(player, usedItem) {
    const unloadedCrossbow = crossbows.find(entry => entry.unloaded == usedItem.typeId);
    if (!unloadedCrossbow) return;
    const checkForUnequip = world.afterEvents.itemStopUse.subscribe((eventData) => {
        if (eventData.itemStack.typeId === unloadedCrossbow.unloaded) {
            system.clearRun(loadTimeout);
            world.afterEvents.itemStopUse.unsubscribe(checkForUnequip);
        }

    })

    const loadTimeout = system.runTimeout(() => {
        world.afterEvents.itemStopUse.unsubscribe(checkForUnequip);
        loadCrossbow(player, usedItem);
    }, 25)
}
export function loadCrossbow(player, usedItem) {
    const unloadedCrossbow = crossbows.find(entry => entry.unloaded == usedItem.typeId);
    if (!unloadedCrossbow) return;
    const inventory = player.getComponent('minecraft:inventory').container;

    const oldEnchantments = usedItem.getComponent('minecraft:enchantable').getEnchantments();
    const oldDurability = usedItem.getComponent('minecraft:durability').damage;
    if (!checkForUsableArrows(inventory, unloadedCrossbow.ammunition)) return;

    const addedItem = new ItemStack(unloadedCrossbow.loaded);
    addedItem.getComponent('minecraft:enchantable').addEnchantments(oldEnchantments);
    addedItem.getComponent('minecraft:durability').damage = oldDurability;
    addedItem.setDynamicProperty('useCount', 1);
    addedItem.getComponent('minecraft:cooldown').startCooldown(player);
    inventory.setItem(player.selectedSlotIndex, addedItem);
}

export function unloadCrossbow(player, usedItem) {
    const loadedCrossbow = crossbows.find(entry => entry.loaded == usedItem.typeId)
    if (!loadedCrossbow) return;
    const inventory = player.getComponent('minecraft:inventory').container;
    usedItem.setDynamicProperty('useCount', usedItem.getDynamicProperty('useCount') + 1);
    inventory.setItem(player.selectedSlotIndex, usedItem);
    if (usedItem.getDynamicProperty('useCount') < 3) return;

    const oldEnchantments = usedItem.getComponent('minecraft:enchantable').getEnchantments();
    const oldDurability = usedItem.getComponent('minecraft:durability').damage;
    const addedUnloadedCrossbow = new ItemStack(loadedCrossbow.unloaded);
    addedUnloadedCrossbow.getComponent('minecraft:enchantable').addEnchantments(oldEnchantments);
    addedUnloadedCrossbow.getComponent('minecraft:durability').damage = oldDurability;
    inventory.setItem(player.selectedSlotIndex, addedUnloadedCrossbow);
}

function spawnCritParticle(entity) {
    const molang = new MolangVariableMap();
    molang.setVector3('direction', { x: 0, y: 0, z: 0 })
    const critParticle = system.runInterval(() => {
        try {
            if (entity.isOnGround) system.clearRun(critParticle);
            const location = entity.location;
            system.runTimeout(() => {
                try {
                    entity.dimension.spawnParticle('minecraft:basic_crit_particle', location, molang);
                } catch (e) { system.clearRun(critParticle) }

            }, 5)
        } catch (e) { system.clearRun(critParticle) }

    }, 0)
}

function checkForUsableArrows(inventory, ammunition) {
    for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);
        if (!item) continue;

        const hasUsableArrow = ammunition.some(entry => entry === item.typeId);
        if (hasUsableArrow) return true;
    }
    return false;
}