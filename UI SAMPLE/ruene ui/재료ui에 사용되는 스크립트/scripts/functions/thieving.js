import { system, ItemStack, EquipmentSlot, EnchantmentType } from "@minecraft/server"; //used to have Enchantment
import { thieving, checkForLevelUp } from './experience.js';
import { getPlayerScore, giveSkillExperience } from './scoreboardsAndProperties.js';
import { displayHud } from "./hud.js";

//Cooldown will do several things
//1. Tick down every second until it reaches 0, if a player tries to steal from an entity that does not have a cooldown property of 0, a message will be sent
//2. If a player tries to steal from an entity while they have a cooldown that is not 0, a message will be sent
//3. If a player tries to steal from an entity while neither of them have a cooldown of 0, the entity message takes priority
//4.If a player is in the process of stealing from an entity, cooldown will be set to an arbitrary value that can never be reached for both entities.
//another player who is attempting to steal from this entity will be told the other players name.

//set thieving properties for players when loading into the world

const thievingEntityList = [
    "minecraft:villager_v2",
    "minecraft:wandering_trader",
    "minecraft:witch",
    "minecraft:piglin",
    "minecraft:piglin_brute",
    "minecraft:pillager",
    "minecraft:vindicator",
    "minecraft:evocation_illager"
]

//tell them remaining time until they can steal when they are on cooldown
//redo giveloot
export function thievingSystem(player, entity) {
    if (!player.isSneaking || !thievingEntityList.includes(entity?.typeId)) return;
    const variant = entity.getComponent('minecraft:variant')?.value == undefined ? 0 : entity.getComponent('minecraft:variant').value;
    for (const entityInList of thievableEntitiesList) {
        if (entityInList.id != entity.typeId || entityInList.variant != variant) continue;
        const entityId = player.getDynamicProperty('entity_id');
        const name = entity.nameTag == "" ? entityInList.entityName : entity.nameTag;

        //player tries to steal from baby
        if (entity.getComponent('minecraft:is_baby')) return player.sendMessage(`§o%thieving.baby`);

        //player is crafting or they have just stolen from an entity 
        if (player.__isCrafting) return player.sendMessage(`§o%thieving.busy`);

        //player has stolen recently and is on cooldown
        if (player.getDynamicProperty('thieving_cooldown') > 0) return player.sendMessage(`§o%thieving.cooldownOne §b${player.getDynamicProperty('thieving_cooldown') / 20} %thieving.cooldownTwo`)

        //player tries to pickpocket an entity they are already in the process of stealing from          
        if (player.__isThieving && entityId == entity.id) return entity.nameTag == "" ? player.sendMessage(`§o%thieving.alreadyPickpocketingUnnamed ${name}§c.`) : player.sendMessage(`§o%thieving.alreadyPickpocketingNamed §e${name}§c.`);

        //player is already stealing and tries to steal from another entity
        if (player.__isThieving) return player.sendMessage(`§o%thieving.alreadyPickpocketing`);

        //player does not meet the level requirements to steal from an entity
        const thievingLevel = getPlayerScore(player, 'thieving_level');
        if (entityInList.levelRequirement > thievingLevel) { 
            player.playSound('random.pop', {pitch:0.1});
            return player.sendMessage(`${entityInList.warnMessage}`);
        }
        //player meets all requirements to steal from entity
        player.__isThieving = true;
        player.setDynamicProperty('entity_id', entity.id);
        player.setDynamicProperty(`ths1`, 0);
        player.setDynamicProperty(`ths2`, 0);
        player.setDynamicProperty(`ths3`, 0);
        displayHud(player);
        const successChance = 60 + (((thievingLevel > 99 ? 99 : thievingLevel) - entityInList.levelRequirement) * .66 + (player.getDynamicProperty('Head') == 'runecraft:thieving_skillcape' ? 10 : 0) + (player?.getEffect('invisibility') ? 5 : 0)) > (Math.random() * 100);
        let failureFromDistance = false;
        let withinDistance = true;
        let currentTick = 0;
        const healthcComponent = player.getComponent('minecraft:health');
        const thievingChecks = system.runInterval(() => {
            //player died
            if (healthcComponent.currentValue < 0) {
                player.__isThieving = false;
                player.setDynamicProperty(`ths1`, 4);
                player.setDynamicProperty(`ths2`, 4);
                player.setDynamicProperty(`ths3`, 4);
                return system.clearRun(thievingChecks);
            }
            const playerLocation = player.location;
            const entityLocation = entity.location;
            const distanceCheck = Math.hypot(playerLocation.x - entityLocation.x, playerLocation.y - entityLocation.y, playerLocation.z - entityLocation.z) <= 4;
            if (distanceCheck == false) withinDistance = false;
            currentTick++;
            if ((currentTick % 20) == 0) {
                const secondsPassed = currentTick / 20;
                //player too far from entity
                if (!withinDistance) {
                    failureFromDistance = true;
                    withinDistance = true;
                    player.setDynamicProperty(`ths${secondsPassed}`, 1);
                }
                else player.setDynamicProperty(`ths${secondsPassed}`, 2);
                displayHud(player);
                if (secondsPassed == 3) {
                    //failed from being too far from the entity
                    if (failureFromDistance) {
                        player.playSound("note.pling", { pitch: 0.8, volume: 0.5 });
                        entity.nameTag == "" ? player.sendMessage(`%levelCheck.thievingFailDistanceUnnamed ${name}§c.`) : player.sendMessage(`%levelCheck.thievingFailDistanceNamed §e${name}§c.`);
                    }
                    //failed from success chance
                    else if (!successChance) {
                        player.playSound("note.pling", { pitch: 0.8, volume: 0.5 });
                        player.playSound(`${entityInList.failSound}`, entity.location);
                        player.applyDamage(2, { cause: "entityAttack" });
                        entity.nameTag == "" ? player.sendMessage(`%levelCheck.thievingFailCaughtUnnamed ${name}§c!`) : player.sendMessage(`§e${name} %levelCheck.thievingFailCaughtNamed`);
                    }
                    //success
                    else {
                        player.playSound("note.pling", { pitch: 1.5, volume: 0.5 });
                        giveLoot(player, thievingLevel, entityInList);

                        if (player.getGameMode() == 'Creative') player.sendMessage(`%levelCheck.thievingLevel`);
                        else {
                            const experienceFilter = player.getDynamicProperty('experience_hud_filter');
                            if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${entityInList.xp} \uE111 §r%general.xp`);
                            giveSkillExperience(player, ['thieving_xp_c', 'tot_thieving_xp', 'total_xp'], entityInList.xp);
                            checkForLevelUp(player, [thieving]);
                        }
                    }
                    player.setDynamicProperty('thieving_cooldown', 60);
                    player.__isThieving = false;
                    system.clearRun(thievingChecks);
                }
                else player.playSound("random.pop", { volume: 0.5 });



            }
        }, 1)
    }
    return;
}

//THINGS TO DO

//Do bonus equipment roll first, if fails, then do weight roll. 
//1.redo loot tables to be objects
//2.store the max weight value somewhere
//3.run all of the "number of times" and store the item in a new object
//4.if number of times was greater than 2, check if the items in the drop object are teh same
//5.if they are the same, combine them so only one message and item is sent/dropped
function giveLoot(player, thievingLevel, entityInList) {
    let drops = [];
    let items = [];
    let bonusStealChance = 0;
    const equipmentInventory = player.getComponent('minecraft:equippable');
    if (equipmentInventory.getEquipment(EquipmentSlot.Head)?.hasTag('runecraft:rogue')) bonusStealChance += 20;
    if (equipmentInventory.getEquipment(EquipmentSlot.Chest)?.hasTag('runecraft:rogue')) bonusStealChance += 20;
    if (equipmentInventory.getEquipment(EquipmentSlot.Legs)?.hasTag('runecraft:rogue')) bonusStealChance += 20;
    if (equipmentInventory.getEquipment(EquipmentSlot.Feet)?.hasTag('runecraft:rogue')) bonusStealChance += 20;
    if (bonusStealChance == 80) bonusStealChance = 100;

    const numberOfTimes = (Math.random() * 100) < bonusStealChance ? 2 : 1;
    for (let i = 0; i < numberOfTimes; i++) {

        //party hat
        let entry = getItemToDrop(partyHat, 5000);

        //calculate the chance to get a piece of rogue equipment. returns empty if failed.
        if (!entry) entry = getItemToDrop(bonusEquipment, 600);

        //runs if the player is not getting a piece of rogue equipment.
        if (!entry) entry = getItemToDrop(entityInList.lootTable, entityInList.weight);

        //get number of items to drop
        let item;
        try {
            item = new ItemStack(entry?.id, entry.maxAmount == 1 ? 1 : (Math.round(Math.random() * (entry.maxAmount - 1)) + 1));
        }
        catch (err) {
            return player.sendMessage(`This item does not exist, please report it to the creator: ${entry.id}`)
        }
        

        //test if the item can be enchanted, and if so, enchant it
        if (entry.canEnchant) {
            const levelRequirement = entityInList.levelRequirement;
            const levelDifference = thievingLevel > 99 ? 99 : thievingLevel - levelRequirement;
            const enchantChance = 30 + (1.3 * levelDifference);
            const randomNumber = Math.random() * 100;
            if ((enchantChance > 80 ? 80 > randomNumber : enchantChance > randomNumber) || item.typeId == 'minecraft:enchanted_book') item = enchant(item, levelDifference);
        }

        //add the item to a new object array (this is in case the player was to get a bonus steal)
        drops.push(entry);
        items.push(item);
    }

    //if the player had a bonus steal, check if both items are the same and can stack, and combine them if they can
    if (items.length == 2) items = combineIfSameIdAndStackable(items, drops);

    //add items to player inventory
    const inventory = player.getComponent('minecraft:inventory').container;
    let dropsReference = 0;
    for (let currentItem of items) {
        //inventory.addItem(currentItem);
        player.sendMessage(`%thieving.pickpocket §a${currentItem.amount} ${currentItem.amount > 1 ? drops[dropsReference].plural : drops[dropsReference].singular}§c.`)
        //check if the player has the item stack already part of their inventory and add it to that stack. 
        for (let i = 0; i < inventory.size && currentItem; i++) {
            const inventoryItem = inventory.getItem(i);
            let maxAmount = inventoryItem?.maxAmount;
            let currentAmount = inventoryItem?.amount
            if (!inventoryItem) continue;
            if (inventoryItem.typeId != currentItem.typeId) continue;
            if (maxAmount == currentAmount) continue;
            inventoryItem.amount += currentItem.amount;
            if (currentAmount > maxAmount) {
                currentAmount == maxAmount;
                currentItem.amount -= maxAmount;
                inventory.setItem(i, inventoryItem);
            }
            else {
                currentItem = undefined;
                inventory.setItem(i, inventoryItem);
            }
        }
        if (currentItem) {
            currentItem = inventory.addItem(currentItem);
            if (currentItem) {
                player.dimension.spawnItem(currentItem, player.location);
                currentItem.amount > 1 ? player.sendMessage(`%thieving.inventoryFull §a${currentItem.amount} ${drops[dropsReference].plural}§c.`) : player.sendMessage(`%thieving.inventoryFull §a${currentItem.amount} ${drops[dropsReference].singular}§c.`)
            }
        }
        dropsReference++;
    }
    return;
}

//determines which item from a custom loot table is to be dropped. returns object entry.
function getItemToDrop(lootTable, weight) {
    const itemWeight = Math.round(Math.random() * weight);
    for (const entry of lootTable) {
        if (entry.weight < itemWeight) continue;
        return entry;
    }
    return;
}

function combineIfSameIdAndStackable(items, drops) {
    if (items[0].typeId == items[1].typeId && items[0].isStackable) {
        items[0].amount += items[1].amount;
        items.pop();
        drops.pop();
        return items;
    }
    return items;
}

const enchantList = [
    //Id, max enchantment level, Tier (effects weighting after objects have been filtered)

    {
        type: 'aqua_affinity',
        maxLevel: 1,
        tier: 1
    },
    {
        type: 'bane_of_arthropods', maxLevel: 5, tier: 1
    },
    {
        type: 'blast_protection', maxLevel: 4, tier: 1
    },
    {
        type: 'channeling', maxLevel: 1, tier: 1
    },
    {
        type: 'depth_strider', maxLevel: 3, tier: 1
    },
    {
        type: 'efficiency', maxLevel: 5, tier: 1
    },
    {
        type: 'feather_falling', maxLevel: 4, tier: 1
    },
    {
        type: 'fire_aspect', maxLevel: 2, tier: 1
    },
    {
        type: 'fire_protection', maxLevel: 4, tier: 1
    },
    {
        type: 'flame', maxLevel: 1, tier: 1
    },
    {
        type: 'fortune', maxLevel: 3, tier: 2
    },
    {
        type: 'frost_walker', maxLevel: 2, tier: 2
    },
    {
        type: 'impaling', maxLevel: 5, tier: 1
    },
    //includes mending
    {
        type: 'infinity', maxLevel: 1, tier: 1
    },
    {
        type: 'knockback', maxLevel: 2, tier: 1
    },
    {
        type: 'looting', maxLevel: 3, tier: 2
    },
    {
        type: 'loyalty', maxLevel: 3, tier: 1
    },
    {
        type: 'luck_of_the_sea', maxLevel: 3, tier: 1
    },
    {
        type: 'lure', maxLevel: 3, tier: 1
    },
    {
        type: 'multishot', maxLevel: 1, tier: 1
    },
    {
        type: 'piercing', maxLevel: 4, tier: 1
    },
    {
        type: 'power', maxLevel: 5, tier: 1
    },
    {
        type: 'projectile_protection', maxLevel: 4, tier: 1
    },
    {
        type: 'protection', maxLevel: 4, tier: 1
    },
    {
        type: 'punch', maxLevel: 2, tier: 1
    },
    {
        type: 'quick_charge', maxLevel: 3, tier: 1
    },
    {
        type: 'respiration', maxLevel: 3, tier: 1
    },
    {
        type: 'riptide', maxLevel: 3, tier: 1
    },
    {
        type: 'sharpness', maxLevel: 5, tier: 1
    },
    {
        type: 'silk_touch', maxLevel: 1, tier: 2
    },
    {
        type: 'smite', maxLevel: 5, tier: 1
    },
    {
        type: 'soul_speed', maxLevel: 3, tier: 2
    },
    {
        type: 'thorns', maxLevel: 3, tier: 1
    },
    {
        type: 'unbreaking', maxLevel: 3, tier: 1
    }
]

function enchant(item, levelDifference) {
    //maximum enchantments that can be put on an item determined by player level difference, capped at 7
    let remainingEnchantments = (levelDifference / 5) <= 7 ? Math.ceil(levelDifference / 5) : 7;

    //determines whether we can continue enchanting (randomly rolled at the end of the while loop)
    let continueEnchanting = true;

    const enchantmentComponent = item.getComponent("minecraft:enchantable");
    while (remainingEnchantments != 0 && continueEnchanting) {
        let possibleEnchantments = [];

        //determine if the item can have any enchantments from the list, and if so, add properties to the object array
        for (const enchantment of enchantList) {
            try {
                if (!enchantmentComponent.canAddEnchantment({ type: new EnchantmentType(enchantment.type), level: 1 })) continue;
                    possibleEnchantments.push(enchantment);
            }
            catch {}
        }

        //build out the weight value for each enchantment
        let totalWeight = 0;
        for (const enchantment of possibleEnchantments) {
            let weightToAdd = 0;

            //determine whether an enchantment is tier 1 or tier 2, and calculate it's weight value.
            if (enchantment.tier == 1) weightToAdd = 200 - levelDifference;
            else weightToAdd = 50 + levelDifference;
            enchantment.weight = totalWeight + weightToAdd;
            totalWeight += weightToAdd;
        }

        //determine what enchantment will be added, store it, and create an array of weight values for the level of the enchantment to add
        const weightValue = Math.random() * totalWeight;
        totalWeight = 0;
        let enchantmentToAdd;
        let levelWeights = [];
        for (const enchantment of possibleEnchantments) {
            if (enchantment.weight < weightValue) continue;
            enchantmentToAdd = enchantment.type;
            totalWeight = 0;
            for (let i = 0; i < enchantment.maxLevel; i++) {
                const value = (enchantment.maxLevel * 100) / (Math.pow(i, 2) + Math.pow(levelDifference / 10, 3))
                levelWeights.push(value + totalWeight);
                totalWeight += value;
            }
            break;
        }

        //apply enchantment
        const levelWeight = Math.random() * totalWeight;
        for (let i = 0; i < levelWeights.length; i++) {
            if (levelWeights[i] < levelWeight) continue;
            enchantmentComponent.addEnchantment({ type: new EnchantmentType(enchantmentToAdd), level: i + 1});
            break;
        }

        remainingEnchantments--;
        continueEnchanting = (Math.random() * 100) > (65 - (levelDifference * 0.5) >= 40 ? 65 - (levelDifference * 0.5) : 40);
    }
    

    //MENDING AND NEGATIVE ENCHANTMENTS CALCULATED SEPARATELY (Bow players take the L)
    if (Math.pow(0.2 * levelDifference, 1.1) > (Math.random() * 100)) {
        try {
            enchantmentComponent.addEnchantment({type:new EnchantmentType('mending'), level: 1});
        }
        catch {}
    }
    if (15 / Math.pow(0.2 * levelDifference, 1.1) > (Math.random() * 100)) {
        try {
            enchantmentComponent.addEnchantment({type:new EnchantmentType('vanishing'), level: 1});
        }
        catch {}
    }
    if (15 / Math.pow(0.2 * levelDifference, 1.1) > (Math.random() * 100)) {
        try {
            enchantmentComponent.addEnchantment({type:new EnchantmentType('binding'), level: 1});
        }
        catch {}
    }
    return item;
}

const villager = [
    {
        id: "minecraft:torch",
        maxAmount: 2,
        weight: 1,
        singular: "%item.torch.single",
        plural: "%item.torch.plural",
        canEnchant: false
    },
    {
        id: "minecraft:bread",
        maxAmount: 1,
        weight: 2,
        singular: "%item.bread.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:poppy",
        maxAmount: 2,
        weight: 3,
        singular: "%item.redFlower.single",
        plural: "%item.redFlower.plural",
        canEnchant: false
    },
    {
        id: "minecraft:dandelion",
        maxAmount: 2,
        weight: 4,
        singular: "%item.yellowFlower.single",
        plural: "%item.yellowFlower.plural",
        canEnchant: false
    },
    {
        id: "minecraft:double_plant",
        maxAmount: 2,
        weight: 5,
        singular: "%item.sunflower.single",
        plural: "%item.sunflower.plural",
        canEnchant: false
    },
    {
        id: "runecraft:opal_gem",
        maxAmount: 2,
        weight: 6,
        singular: "%item.opalGem.single",
        plural: "%item.opalGem.plural",
        canEnchant: false
    }
];

//loot table will have a massive change with farming/herblore implementation
const farmer = [
    {
        id: "runecraft:visadyme_seeds",
        maxAmount: 1,
        weight: 5,
        singular: "§5%item.visadyme_seeds",
        plural: undefined,
        canEnchant: false
    },

    {
        id: "runecraft:grimy_visadyme",
        maxAmount: 1,
        weight: 10,
        singular: "§5%item.grimy_visadyme",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:jumia_seeds",
        maxAmount: 1,
        weight: 15,
        singular: "§5%item.jumia_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_jumia",
        maxAmount: 1,
        weight: 20,
        singular: "§5%item.grimy_jumia",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:swiftine_seeds",
        maxAmount: 1,
        weight: 25,
        singular: "§5%item.swiftine_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_swiftine",
        maxAmount: 1,
        weight: 30,
        singular: "§5%item.grimy_swiftine",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_bubblo",
        maxAmount: 1,
        weight: 35,
        singular: "§5%item.grimy_bubblo",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:bubblo_seeds",
        maxAmount: 1,
        weight: 40,
        singular: "§5%item.bubblo_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:enhantoe_seeds",
        maxAmount: 1,
        weight: 44,
        singular: "§5%item.enhantoe_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_enhantoe",
        maxAmount: 1,
        weight: 48,
        singular: "§5%item.grimy_enhantoe",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:slowent_seeds",
        maxAmount: 1,
        weight: 52,
        singular: "§5%item.slowent_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_slowent",
        maxAmount: 1,
        weight: 56,
        singular: "§5%item.grimy_slowent",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:windrill_seeds",
        maxAmount: 1,
        weight: 60,
        singular: "§5%item.windrill_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_windrill",
        maxAmount: 1,
        weight: 64,
        singular: "§5%item.grimy_windrill",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:shapis_seeds",
        maxAmount: 1,
        weight: 67,
        singular: "§5%item.shapis_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_shapis",
        maxAmount: 1,
        weight: 70,
        singular: "§5%item.grimy_shapis",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_reveril",
        maxAmount: 1,
        weight: 73,
        singular: "§5%item.grimy_reveril",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:reveril_seeds",
        maxAmount: 1,
        weight: 76,
        singular: "§5%item.reveril_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:apple",
        maxAmount: 1,
        weight: 81,
        singular: "§5%item.apple.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:carrot",
        maxAmount: 1,
        weight: 84,
        singular: "%item.carrot.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:wheat",
        maxAmount: 2,
        weight: 87,
        singular: "%item.wheat.single",
        plural: "%item.wheat.single",
        canEnchant: false
    },
    {
        id: "minecraft:melon_slice",
        maxAmount: 1,
        weight: 90,
        singular: "%item.melonSlice.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:beetroot",
        maxAmount: 1,
        weight: 93,
        singular: "%item.beetroot.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:potato",
        maxAmount: 1,
        weight: 96,
        singular: "%item.potato.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:wheat_seeds",
        maxAmount: 2,
        weight: 99,
        singular: "%item.wheatSeeds.single",
        plural: "%item.wheatSeeds.plural",
        canEnchant: false
    },
    {
        id: "minecraft:melon_seeds",
        maxAmount: 2,
        weight: 102,
        singular: "%item.melonSeeds.single",
        plural: "%item.melonSeeds.plural",
        canEnchant: false
    },
    {
        id: "minecraft:pumpkin_seeds",
        maxAmount: 2,
        weight: 105,
        singular: "%item.pumpkinSeeds.single",
        plural: "%item.pumpkinSeeds.plural",
        canEnchant: false
    },
    {
        id: "minecraft:beetroot_seeds",
        maxAmount: 2,
        weight: 108,
        singular: "%item.beetrootSeeds.single",
        plural: "%item.beetrootSeeds.plural",
        canEnchant: false
    },
    {
        id: "minecraft:golden_apple",
        maxAmount: 1,
        weight: 111,
        singular: "%item.goldenApple.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:opal_gem",
        maxAmount: 2,
        weight: 113,
        singular: "%item.opalGem.single",
        plural: "%item.opalGem.plural",
        canEnchant: false
    }
];

const fisherman = [
    {
        id: "minecraft:string",
        maxAmount: 2,
        weight: 10,
        singular: "%item.string.single",
        plural: "%item.string.plural",
        canEnchant: false
    },
    {
        id: "runecraft:opal_gem",
        maxAmount: 2,
        weight: 16,
        singular: "%item.opalGem.single",
        plural: "%item.opalGem.plural",
        canEnchant: false
    },
    {
        id: "minecraft:coal",
        maxAmount: 2,
        weight: 22,
        singular: "%item.coal.single",
        plural: "%item.coal.single",
        canEnchant: false
    },
    {
        id: "minecraft:cod",
        maxAmount: 1,
        weight: 32,
        singular: "%item.cod.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:salmon",
        maxAmount: 1,
        weight: 42,
        singular: "%item.salmon.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:ink_sac",
        maxAmount: 2,
        weight: 48,
        singular: "%item.inkSac.single",
        plural: "%item.inkSac.plural",
        canEnchant: false
    },
    {
        id: "minecraft:bucket",
        maxAmount: 1,
        weight: 54,
        singular: "§5%item.bucket.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:oak_boat",
        maxAmount: 1,
        weight: 55,
        singular: "%item.oakBoat.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:birch_boat",
        maxAmount: 1,
        weight: 56,
        singular: "%item.birchBoat.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:spruce_boat",
        maxAmount: 1,
        weight: 57,
        singular: "%item.spruceBoat.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:jungle_boat",
        maxAmount: 1,
        weight: 58,
        singular: "%item.jungleBoat.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:acacia_boat",
        maxAmount: 1,
        weight: 59,
        singular: "%item.acaciaBoat.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:dark_oak_boat",
        maxAmount: 1,
        weight: 60,
        singular: "%item.darkOakBoat.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:bamboo_raft",
        maxAmount: 1,
        weight: 61,
        singular: "%item.bambooRaft.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:fishing_rod",
        maxAmount: 1,
        weight: 81,
        singular: "§5%item.fishing_rod.name",
        plural: undefined,
        canEnchant: true
    },
    {
        id: "runecraft:jade_gem",
        maxAmount: 2,
        weight: 83,
        singular: "%item.jadeGem.single",
        plural: "%item.jadeGem.plural",
        canEnchant: false
    }
];

const shepherd = [
    {
        id: "minecraft:white_wool",
        maxAmount: 2,
        weight: 1,
        singular: "§5%tile.wool.white.name",
        plural: "§5%tile.wool.white.name",
        canEnchant: false
    },
    {
        id: "minecraft:black_wool",
        maxAmount: 2,
        weight: 2,
        singular: "§5%tile.wool.black.name",
        plural: "§5%tile.wool.black.name",
        canEnchant: false
    },
    {
        id: "minecraft:blue_wool",
        maxAmount: 2,
        weight: 3,
        singular: "§5%tile.wool.blue.name",
        plural: "§5%tile.wool.blue.name",
        canEnchant: false
    },
    {
        id: "minecraft:brown_wool",
        maxAmount: 2,
        weight: 4,
        singular: "§5%tile.wool.brown.name",
        plural: "§5%tile.wool.brown.name",
        canEnchant: false
    },
    {
        id: "minecraft:cyan_wool",
        maxAmount: 2,
        weight: 5,
        singular: "§5%tile.wool.cyan.name",
        plural: "§5%tile.wool.cyan.name",
        canEnchant: false
    },
    {
        id: "minecraft:gray_wool",
        maxAmount: 2,
        weight: 6,
        singular: "§5%tile.wool.gray.name",
        plural: "§5%tile.wool.gray.name",
        canEnchant: false
    },
    {
        id: "minecraft:green_wool",
        maxAmount: 2,
        weight: 7,
        singular: "§5%tile.wool.green.name",
        plural: "§5%tile.wool.green.name",
        canEnchant: false
    },
    {
        id: "minecraft:light_blue_wool",
        maxAmount: 2,
        weight: 8,
        singular: "§5%tile.wool.lightBlue.name",
        plural: "§5%tile.wool.lightBlue.name",
        canEnchant: false
    },
    {
        id: "minecraft:light_gray_wool",
        maxAmount: 2,
        weight: 9,
        singular: "§5%tile.wool.silver.name",
        plural: "§5%tile.wool.silver.name",
        canEnchant: false
    },
    {
        id: "minecraft:lime_wool",
        maxAmount: 2,
        weight: 10,
        singular: "§5%tile.wool.lime.name",
        plural: "§5%tile.wool.lime.name",
        canEnchant: false
    },
    {
        id: "minecraft:magenta_wool",
        maxAmount: 2,
        weight: 11,
        singular: "§5%tile.wool.magenta.name",
        plural: "§5%tile.wool.magenta.name",
        canEnchant: false
    },
    {
        id: "minecraft:orange_wool",
        maxAmount: 2,
        weight: 12,
        singular: "§5%tile.wool.orange.name",
        plural: "§5%tile.wool.orange.name",
        canEnchant: false
    },
    {
        id: "minecraft:pink_wool",
        maxAmount: 2,
        weight: 13,
        singular: "§5%tile.wool.pink.name",
        plural: "§5%tile.wool.pink.name",
        canEnchant: false
    },
    {
        id: "minecraft:purple_wool",
        maxAmount: 2,
        weight: 14,
        singular: "§5%tile.wool.purple.name",
        plural: "§5%tile.wool.purple.name",
        canEnchant: false
    },
    {
        id: "minecraft:red_wool",
        maxAmount: 2,
        weight: 15,
        singular: "§5%tile.wool.red.name",
        plural: "§5%tile.wool.red.name",
        canEnchant: false
    },
    {
        id: "minecraft:yellow_wool",
        maxAmount: 2,
        weight: 16,
        singular: "§5%tile.wool.yellow.name",
        plural: "§5%tile.wool.yellow.name",
        canEnchant: false
    },
    {
        id: "minecraft:red_dye",
        maxAmount: 2,
        weight: 17,
        singular: "§5%item.dye.red.name",
        plural: "§5%item.dye.red.name",
        canEnchant: false
    },
    {
        id: "minecraft:black_dye",
        maxAmount: 2,
        weight: 18,
        singular: "§5%item.dye.black_new.name",
        plural: "§5%item.dye.black_new.name",
        canEnchant: false
    },
    {
        id: "minecraft:blue_dye",
        maxAmount: 2,
        weight: 19,
        singular: "§5%item.dye.blue.name",
        plural: "§5%item.dye.blue.name",
        canEnchant: false
    },
    {
        id: "minecraft:brown_dye",
        maxAmount: 2,
        weight: 20,
        singular: "§5%item.dye.brown_new.name",
        plural: "§5%item.dye.brown_new.name",
        canEnchant: false
    },
    {
        id: "minecraft:cyan_dye",
        maxAmount: 2,
        weight: 21,
        singular: "§5%item.dye.cyan.name",
        plural: "§5%item.dye.cyan.name",
        canEnchant: false
    },
    {
        id: "minecraft:gray_dye",
        maxAmount: 2,
        weight: 22,
        singular: "§5%item.dye.gray.name",
        plural: "§5%item.dye.gray.name",
        canEnchant: false
    },
    {
        id: "minecraft:green_dye",
        maxAmount: 2,
        weight: 23,
        singular: "§5%item.dye.green.name",
        plural: "§5%item.dye.green.name",
        canEnchant: false
    },
    {
        id: "minecraft:light_blue_dye",
        maxAmount: 2,
        weight: 24,
        singular: "§5%item.dye.lightBlue.name",
        plural: "§5%item.dye.lightBlue.name",
        canEnchant: false
    },
    {
        id: "minecraft:light_gray_dye",
        maxAmount: 2,
        weight: 25,
        singular: "§5%item.dye.silver.name",
        plural: "§5%item.dye.silver.name",
        canEnchant: false
    },
    {
        id: "minecraft:lime_dye",
        maxAmount: 2,
        weight: 26,
        singular: "§5%item.dye.lime.name",
        plural: "§5%item.dye.lime.name",
        canEnchant: false
    },
    {
        id: "minecraft:magenta_dye",
        maxAmount: 2,
        weight: 27,
        singular: "§5%item.dye.magenta.name",
        plural: "§5%item.dye.magenta.name",
        canEnchant: false
    },
    {
        id: "minecraft:orange_dye",
        maxAmount: 2,
        weight: 28,
        singular: "§5%item.dye.orange.name",
        plural: "§5%item.dye.orange.name",
        canEnchant: false
    },
    {
        id: "minecraft:pink_dye",
        maxAmount: 2,
        weight: 29,
        singular: "§5%item.dye.pink.name",
        plural: "§5%item.dye.pink.name",
        canEnchant: false
    },
    {
        id: "minecraft:purple_dye",
        maxAmount: 2,
        weight: 30,
        singular: "§5%item.dye.purple.name",
        plural: "§5%item.dye.purple.name",
        canEnchant: false
    },
    {
        id: "minecraft:red_dye",
        maxAmount: 2,
        weight: 31,
        singular: "§5%item.dye.red.name",
        plural: "§5%item.dye.red.name",
        canEnchant: false
    },
    {
        id: "minecraft:white_dye",
        maxAmount: 2,
        weight: 32,
        singular: "§5%item.dye.white.name",
        plural: "§5%item.dye.white.name",
        canEnchant: false
    },
    {
        id: "minecraft:yellow_dye",
        maxAmount: 2,
        weight: 33,
        singular: "§5%item.dye.yellow.name",
        plural: "§5%item.dye.yellow.name",
        canEnchant: false
    },
    {
        id: "runecraft:opal_gem",
        maxAmount: 2,
        weight: 39,
        singular: "%item.opalGem.single",
        plural: "%item.opalGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:jade_gem",
        maxAmount: 2,
        weight: 43,
        singular: "%item.jadeGem.single",
        plural: "%item.jadeGem.plural",
        canEnchant: false
    }
];

const fletcher = [
    {
        id: "minecraft:string",
        maxAmount: 2,
        weight: 5,
        singular: "%item.string.single",
        plural: "%item.string.plural",
        canEnchant: false
    },
    {
        id: "minecraft:feather",
        maxAmount: 2,
        weight: 10,
        singular: "%item.feather.single",
        plural: "%item.feather.plural",
        canEnchant: false
    },
    {
        id: "minecraft:flint",
        maxAmount: 2,
        weight: 15,
        singular: "%item.flint.single",
        plural: "%item.flint.single",
        canEnchant: false
    },
    {
        id: "minecraft:stick",
        maxAmount: 2,
        weight: 20,
        singular: "§5%item.stick.name",
        plural: "%item.stick.plural",
        canEnchant: false
    },
    {
        id: "minecraft:arrow",
        maxAmount: 5,
        weight: 28,
        singular: "%item.arrow.single",
        plural: "%item.arrow.plural",
        canEnchant: false
    },
    {
        id: "minecraft:bow",
        maxAmount: 1,
        weight: 32,
        singular: "%item.bow.single",
        plural: "%item.bow.single",
        canEnchant: true
    },
    {
        id: "runecraft:red_topaz_gem",
        maxAmount: 2,
        weight: 35,
        singular: "%item.redTopazGem.single",
        plural: "%item.redTopazGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:sapphire_gem",
        maxAmount: 2,
        weight: 37,
        singular: "%item.sapphireGem.single",
        plural: "%item.sapphireGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:emerald_gem",
        maxAmount: 2,
        weight: 38,
        singular: "%item.emeraldGem.single",
        plural: "%item.emeraldGem.plural",
        canEnchant: false
    }
];

//paper, writable book, bookshelf, chiseld bookshelf, string, leather
const librarian = [
    {
        id: "minecraft:paper",
        maxAmount: 2,
        weight: 12,
        singular: "%item.paper.single",
        plural: "%item.paper.single",
        canEnchant: false
    },
    {
        id: "minecraft:string",
        maxAmount: 2,
        weight: 24,
        singular: "%item.string.single",
        plural: "%item.string.plural",
        canEnchant: false
    },
    {
        id: "minecraft:leather",
        maxAmount: 2,
        weight: 36,
        singular: "§5%item.leather.name",
        plural: "§5%item.leather.name",
        canEnchant: false
    },
    {
        id: "minecraft:bookshelf",
        maxAmount: 1,
        weight: 41,
        singular: "%item.bookshelf.single",
        plural: "%item.bookshelf.single",
        canEnchant: false
    },
    {
        id: "minecraft:chiseled_bookshelf",
        maxAmount: 1,
        weight: 46,
        singular: "%item.chiseledBookshelf.single",
        plural: "%item.chiseledBookshelf.single",
        canEnchant: false
    },
    {
        id: "minecraft:enchanted_book",
        maxAmount: 1,
        weight: 51,
        singular: "%item.enchantedBook.single",
        plural: "%item.enchantedBook.single",
        canEnchant: true
    },
    {
        id: "runecraft:emerald_gem",
        maxAmount: 2,
        weight: 57,
        singular: "%item.emeraldGem.single",
        plural: "%item.emeraldGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:ruby_gem",
        maxAmount: 2,
        weight: 61,
        singular: "%item.rubyGem.single",
        plural: "%item.rubyGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:diamond_gem",
        maxAmount: 2,
        weight: 63,
        singular: "%item.diamondGem.single",
        plural: "%item.diamondGem.plural",
        canEnchant: false
    }
];

const cartographer = [
    {
        id: "minecraft:paper",
        maxAmount: 2,
        weight: 6,
        singular: "%item.paper.single",
        plural: "%item.paper.single",
        canEnchant: false
    },
    {
        id: "minecraft:empty_map",
        maxAmount: 1,
        weight: 7,
        singular: "%item.emptyMap.single",
        plural: "%item.emptyMap.single",
        canEnchant: false
    },
    {
        id: "minecraft:filled_map",
        maxAmount: 1,
        weight: 8,
        singular: "%item.filledMap.single",
        plural: "%item.filledMap.single",
        canEnchant: false
    },
    {
        id: "minecraft:banner",
        maxAmount: 1,
        weight: 12,
        singular: "%item.banner.single",
        plural: "%item.banner.single",
        canEnchant: false
    },
    {
        id: "minecraft:frame",
        maxAmount: 1,
        weight: 14,
        singular: "%item.frame.single",
        plural: "%item.frame.single",
        canEnchant: false
    },
    {
        id: "minecraft:painting",
        maxAmount: 1,
        weight: 15,
        singular: "%item.painting.single",
        plural: "%item.painting.single",
        canEnchant: false
    },
    {
        id: "minecraft:glow_ink_sac",
        maxAmount: 2,
        weight: 21,
        singular: "%item.glowInkSac.single",
        plural: "%item.glowInkSac.plural",
        canEnchant: false
    },
    {
        id: "minecraft:spyglass",
        maxAmount: 1,
        weight: 22,
        singular: "%item.spyglass.single",
        plural: "%item.spyglass.single",
        canEnchant: false
    },
    {
        id: "minecraft:compass",
        maxAmount: 1,
        weight: 23,
        singular: "%item.compass.single",
        plural: "%item.compass.single",
        canEnchant: false
    },
    {
        id: "minecraft:ink_sac",
        maxAmount: 2,
        weight: 29,
        singular: "%item.inkSac.single",
        plural: "%item.inkSac.plural",
        canEnchant: false
    },
    {
        id: "runecraft:jade_gem",
        maxAmount: 2,
        weight: 32,
        singular: "%item.jadeGem.single",
        plural: "%item.jadeGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:red_topaz_gem",
        maxAmount: 2,
        weight: 34,
        singular: "%item.redTopazGem.single",
        plural: "%item.redTopazGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:sapphire_gem",
        maxAmount: 2,
        weight: 35,
        singular: "%item.sapphireGem.single",
        plural: "%item.sapphireGem.plural",
        canEnchant: false
    }
];

//paper, prayer book, string, leather,gilded_altar, altar centerpiece, candles, all prayer items except for dragon/wither
const cleric = [
    {
        id: "minecraft:string",
        maxAmount: 2,
        weight: 10,
        singular: "%item.string.single",
        plural: "%item.string.plural",
        canEnchant: false
    },
    {
        id: "minecraft:leather",
        maxAmount: 2,
        weight: 20,
        singular: "§5%item.leather.name",
        plural: "§5%item.leather.name",
        canEnchant: false
    },
    {
        id: "runecraft:prayer_book",
        maxAmount: 1,
        weight: 23,
        singular: "%item.prayerBook.single",
        plural: "%item.prayerBook.single",
        canEnchant: false
    },
    {
        id: "runecraft:gilded_altar",
        maxAmount: 1,
        weight: 24,
        singular: "%item.gildedAltar.single",
        plural: "%item.gildedAltar.single",
        canEnchant: false
    },
    {
        id: "runecraft:gilded_altar_centerpiece",
        maxAmount: 1,
        weight: 25,
        singular: "%item.gildedAltarCenterpiece.single",
        plural: "%item.gildedAltarCenterpiece.single",
        canEnchant: false
    },
    {
        id: "minecraft:candle",
        maxAmount: 2,
        weight: 32,
        singular: "%item.candle.single",
        plural: "%item.candle.plural",
        canEnchant: false
    },
    {
        id: "runecraft:bones",
        maxAmount: 2,
        weight: 47,
        singular: "%item.bones.plural",
        plural: "%item.bones.plural",
        canEnchant: false
    },
    {
        id: "runecraft:big_bones",
        maxAmount: 2,
        weight: 60,
        singular: "%item.bigBones.plural",
        plural: "%item.bigBones.plural",
        canEnchant: false
    },
    {
        id: "runecraft:slime_remains",
        maxAmount: 2,
        weight: 71,
        singular: "%item.slimeRemains.plural",
        plural: "%item.slimeRemains.plural",
        canEnchant: false
    },
    {
        id: "runecraft:burnt_bones",
        maxAmount: 2,
        weight: 80,
        singular: "%item.burntBones.plural",
        plural: "%item.burntBones.plural",
        canEnchant: false
    },
    {
        id: "runecraft:magma_cube_remains",
        maxAmount: 2,
        weight: 87,
        singular: "%item.magmaCubeRemains.plural",
        plural: "%item.magmaCubeRemains.plural",
        canEnchant: false
    },
    {
        id: "runecraft:shade_remains",
        maxAmount: 2,
        weight: 92,
        singular: "%item.shadeRemains.plural",
        plural: "%item.shadeRemains.plural",
        canEnchant: false
    },
    {
        id: "runecraft:ghast_remains",
        maxAmount: 2,
        weight: 95,
        singular: "%item.ghastRemains.plural",
        plural: "%item.ghastRemains.plural",
        canEnchant: false
    },
    {
        id: "runecraft:emerald_gem",
        maxAmount: 2,
        weight: 101,
        singular: "%item.emeraldGem.single",
        plural: "%item.emeraldGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:ruby_gem",
        maxAmount: 2,
        weight: 105,
        singular: "%item.rubyGem.single",
        plural: "%item.rubyGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:diamond_gem",
        maxAmount: 2,
        weight: 107,
        singular: "%item.diamondGem.single",
        plural: "%item.diamondGem.plural",
        canEnchant: false
    }
];

const armorer = [
    {
        id: "minecraft:coal",
        maxAmount: 2,
        weight: 6,
        singular: "%item.coal.single",
        plural: "%item.coal.single",
        canEnchant: false
    },
    {
        id: "minecraft:flint",
        maxAmount: 2,
        weight: 12,
        singular: "%item.flint.single",
        plural: "%item.flint.single",
        canEnchant: false
    },
    {
        id: "runecraft:copper_ingot",
        maxAmount: 2,
        weight: 26,
        singular: "%item.copperIngot.single",
        plural: "%item.copperIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:copper_helm",
        maxAmount: 1,
        weight: 38,
        singular: "%item.copperHelm.single",
        plural: "%item.copperHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:copper_platebody",
        maxAmount: 1,
        weight: 50,
        singular: "%item.copperPlatebody.single",
        plural: "%item.copperPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:copper_platelegs",
        maxAmount: 1,
        weight: 62,
        singular: "%item.copperPlatelegs.single",
        plural: "%item.copperPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:copper_boots",
        maxAmount: 1,
        weight: 74,
        singular: "%item.copperBoots.single",
        plural: "%item.copperBoots.single",
        canEnchant: true
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 2,
        weight: 86,
        singular: "%item.ironIngot.single",
        plural: "%item.ironIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_helm",
        maxAmount: 1,
        weight: 96,
        singular: "%item.ironHelm.single",
        plural: "%item.ironHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platebody",
        maxAmount: 1,
        weight: 106,
        singular: "%item.ironPlatebody.single",
        plural: "%item.ironPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platelegs",
        maxAmount: 1,
        weight: 116,
        singular: "%item.ironPlatelegs.single",
        plural: "%item.ironPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_boots",
        maxAmount: 1,
        weight: 126,
        singular: "%item.ironBoots.single",
        plural: "%item.ironBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_ingot",
        maxAmount: 2,
        weight: 134,
        singular: "%item.steelIngot.single",
        plural: "%item.steelIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:steel_helm",
        maxAmount: 1,
        weight: 140,
        singular: "%item.steelHelm.single",
        plural: "%item.steelHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_platebody",
        maxAmount: 1,
        weight: 146,
        singular: "%item.steelPlatebody.single",
        plural: "%item.steelPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_platelegs",
        maxAmount: 1,
        weight: 152,
        singular: "%item.steelPlatelegs.single",
        plural: "%item.steelPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_boots",
        maxAmount: 1,
        weight: 158,
        singular: "%item.steelBoots.single",
        plural: "%item.steelBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_ingot",
        maxAmount: 2,
        weight: 162,
        singular: "%item.mithrilIngot.single",
        plural: "%item.mithrilIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:mithril_helm",
        maxAmount: 1,
        weight: 170,
        singular: "%item.mithrilHelm.single",
        plural: "%item.mithrilHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_platebody",
        maxAmount: 1,
        weight: 176,
        singular: "%item.mithrilPlatebody.single",
        plural: "%item.mithrilPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_platelegs",
        maxAmount: 1,
        weight: 180,
        singular: "%item.mithrilPlatelegs.single",
        plural: "%item.mithrilPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_boots",
        maxAmount: 1,
        weight: 184,
        singular: "%item.mithrilBoots.single",
        plural: "%item.mithrilBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_ingot",
        maxAmount: 2,
        weight: 188,
        singular: "%item.adamantIngot.single",
        plural: "%item.adamantIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:adamant_helm",
        maxAmount: 1,
        weight: 190,
        singular: "%item.adamantHelm.single",
        plural: "%item.adamantHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_platebody",
        maxAmount: 1,
        weight: 192,
        singular: "%item.adamantPlatebody.single",
        plural: "%item.adamantPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_platelegs",
        maxAmount: 1,
        weight: 194,
        singular: "%item.adamantPlatelegs.single",
        plural: "%item.adamantPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_boots",
        maxAmount: 1,
        weight: 196,
        singular: "%item.adamantBoots.single",
        plural: "%item.adamantBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:rune_ingot",
        maxAmount: 2,
        weight: 197,
        singular: "%item.runeIngot.single",
        plural: "%item.runeIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:sapphire_gem",
        maxAmount: 2,
        weight: 203,
        singular: "%item.sapphireGem.single",
        plural: "%item.sapphireGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:emerald_gem",
        maxAmount: 2,
        weight: 207,
        singular: "%item.emeraldGem.single",
        plural: "%item.emeraldGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:ruby_gem",
        maxAmount: 2,
        weight: 209,
        singular: "%item.rubyGem.single",
        plural: "%item.rubyGem.plural",
        canEnchant: false
    },
    {
        id: "minecraft:gold_ingot",
        maxAmount: 2,
        weight: 217,
        singular: "%item.goldIngot.single",
        plural: "%item.goldIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:gold_helm",
        maxAmount: 1,
        weight: 223,
        singular: "%item.goldHelm.single",
        plural: "%item.goldHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:gold_platebody",
        maxAmount: 1,
        weight: 229,
        singular: "%item.goldPlatebody.single",
        plural: "%item.goldPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:gold_platelegs",
        maxAmount: 1,
        weight: 235,
        singular: "%item.goldPlatelegs.single",
        plural: "%item.goldPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:gold_boots",
        maxAmount: 1,
        weight: 241,
        singular: "%item.goldBoots.single",
        plural: "%item.goldBoots.single",
        canEnchant: true
    }
];

const weaponsmith = [
    {
        id: "minecraft:coal",
        maxAmount: 2,
        weight: 8,
        singular: "%item.coal.single",
        plural: "%item.coal.single",
        canEnchant: false
    },
    {
        id: "minecraft:flint",
        maxAmount: 2,
        weight: 16,
        singular: "%item.flint.single",
        plural: "%item.flint.single",
        canEnchant: false
    },
    {
        id: "minecraft:stick",
        maxAmount: 2,
        weight: 24,
        singular: "§5%item.stick.name",
        plural: "%item.stick.plural",
        canEnchant: false
    },
    {
        id: "runecraft:copper_ingot",
        maxAmount: 2,
        weight: 38,
        singular: "%item.copperIngot.single",
        plural: "%item.copperIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:copper_sword",
        maxAmount: 1,
        weight: 50,
        singular: "%item.copperSword.single",
        plural: "%item.copperSword.single",
        canEnchant: true
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 2,
        weight: 62,
        singular: "%item.ironIngot.single",
        plural: "%item.ironIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_sword",
        maxAmount: 1,
        weight: 72,
        singular: "%item.ironSword.single",
        plural: "%item.ironSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_ingot",
        maxAmount: 2,
        weight: 82,
        singular: "%item.steelIngot.single",
        plural: "%item.steelIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:steel_sword",
        maxAmount: 1,
        weight: 90,
        singular: "%item.steelSword.single",
        plural: "%item.steelSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_ingot",
        maxAmount: 2,
        weight: 98,
        singular: "%item.mithrilIngot.single",
        plural: "%item.mithrilIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:mithril_sword",
        maxAmount: 1,
        weight: 104,
        singular: "%item.mithrilSword.single",
        plural: "%item.mithrilSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_ingot",
        maxAmount: 2,
        weight: 110,
        singular: "%item.adamantIngot.single",
        plural: "%item.adamantIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:adamant_sword",
        maxAmount: 1,
        weight: 114,
        singular: "%item.adamantSword.single",
        plural: "%item.adamantSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:rune_ingot",
        maxAmount: 2,
        weight: 115,
        singular: "%item.runeIngot.single",
        plural: "%item.runeIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:sapphire_gem",
        maxAmount: 2,
        weight: 121,
        singular: "%item.sapphireGem.single",
        plural: "%item.sapphireGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:emerald_gem",
        maxAmount: 2,
        weight: 125,
        singular: "%item.emeraldGem.single",
        plural: "%item.emeraldGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:ruby_gem",
        maxAmount: 2,
        weight: 127,
        singular: "%item.rubyGem.single",
        plural: "%item.rubyGem.plural",
        canEnchant: false
    },
    {
        id: "minecraft:gold_ingot",
        maxAmount: 2,
        weight: 137,
        singular: "%item.goldIngot.single",
        plural: "%item.goldIngot.single",
        canEnchant: false
    },
    {
        id: "runecraft:gold_sword",
        maxAmount: 1,
        weight: 145,
        singular: "%item.goldSword.single",
        plural: "%item.goldSword.plural",
        canEnchant: true
    },
    {
        id: "runecraft:copper_spear",
        maxAmount: 1,
        weight: 153,
        singular: "%item.copperSpear.single",
        plural: "%item.copperSpear.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_spear",
        maxAmount: 1,
        weight: 165,
        singular: "%item.ironSpear.single",
        plural: "%item.ironSpear.single",
        canEnchant: true
    },
    {
        id: "runecraft:gold_spear",
        maxAmount: 1,
        weight: 175,
        singular: "%item.goldSpear.single",
        plural: "%item.goldSpear.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_spear",
        maxAmount: 1,
        weight: 183,
        singular: "%item.mithrilSpear.single",
        plural: "%item.mithrilSpear.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_spear",
        maxAmount: 1,
        weight: 189,
        singular: "%item.adamantSpear.single",
        plural: "%item.adamantSpear.single",
        canEnchant: true
    },
];

const toolsmith = [
    {
        id: "minecraft:coal",
        maxAmount: 2,
        weight: 6,
        singular: "%item.coal.single",
        plural: "%item.coal.single",
        canEnchant: false
    },
    {
        id: "minecraft:flint",
        maxAmount: 2,
        weight: 12,
        singular: "%item.flint.single",
        plural: "%item.flint.single",
        canEnchant: false
    },
    {
        id: "minecraft:stick",
        maxAmount: 2,
        weight: 18,
        singular: "§5%item.stick.name",
        plural: "%item.stick.plural",
        canEnchant: false
    },
    {
        id: "runecraft:copper_ingot",
        maxAmount: 2,
        weight: 32,
        singular: "%item.copperIngot.single",
        plural: "%item.copperIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:copper_shovel",
        maxAmount: 1,
        weight: 44,
        singular: "%item.copperShovel.single",
        plural: "%item.copperShovel.single",
        canEnchant: true
    },
    {
        id: "runecraft:copper_axe",
        maxAmount: 1,
        weight: 56,
        singular: "%item.copperAxe.single",
        plural: "%item.copperAxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:copper_pickaxe",
        maxAmount: 1,
        weight: 68,
        singular: "%item.copperPickaxe.single",
        plural: "%item.copperPickaxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:copper_hoe",
        maxAmount: 1,
        weight: 80,
        singular: "%item.copperHoe.single",
        plural: "%item.copperHoe.single",
        canEnchant: true
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 2,
        weight: 92,
        singular: "%item.ironIngot.single",
        plural: "%item.ironIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_shovel",
        maxAmount: 1,
        weight: 102,
        singular: "%item.ironShovel.single",
        plural: "%item.ironShovel.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_axe",
        maxAmount: 1,
        weight: 112,
        singular: "%item.ironAxe.single",
        plural: "%item.ironAxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_pickaxe",
        maxAmount: 1,
        weight: 122,
        singular: "%item.ironPickaxe.single",
        plural: "%item.ironPickaxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_hoe",
        maxAmount: 1,
        weight: 132,
        singular: "%item.ironHoe.single",
        plural: "%item.ironHoe.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_ingot",
        maxAmount: 2,
        weight: 140,
        singular: "%item.steelIngot.single",
        plural: "%item.steelIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:steel_shovel",
        maxAmount: 1,
        weight: 146,
        singular: "%item.steelShovel.single",
        plural: "%item.steelShovel.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_axe",
        maxAmount: 1,
        weight: 152,
        singular: "%item.steelAxe.single",
        plural: "%item.steelAxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_pickaxe",
        maxAmount: 1,
        weight: 158,
        singular: "%item.steelPickaxe.single",
        plural: "%item.steelPickaxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:steel_hoe",
        maxAmount: 1,
        weight: 164,
        singular: "%item.steelHoe.single",
        plural: "%item.steelHoe.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_ingot",
        maxAmount: 2,
        weight: 170,
        singular: "%item.mithrilIngot.single",
        plural: "%item.mithrilIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:mithril_shovel",
        maxAmount: 1,
        weight: 176,
        singular: "%item.mithrilShovel.single",
        plural: "%item.mithrilShovel.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_axe",
        maxAmount: 1,
        weight: 182,
        singular: "%item.mithrilAxe.single",
        plural: "%item.mithrilAxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_pickaxe",
        maxAmount: 1,
        weight: 186,
        singular: "%item.mithrilPickaxe.single",
        plural: "%item.mithrilPickaxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:mithril_hoe",
        maxAmount: 1,
        weight: 190,
        singular: "%item.mithrilHoe.single",
        plural: "%item.mithrilHoe.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_ingot",
        maxAmount: 2,
        weight: 194,
        singular: "%item.adamantIngot.single",
        plural: "%item.adamantIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:adamant_shovel",
        maxAmount: 1,
        weight: 196,
        singular: "%item.adamantShovel.single",
        plural: "%item.adamantShovel.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_axe",
        maxAmount: 1,
        weight: 198,
        singular: "%item.adamantAxe.single",
        plural: "%item.adamantAxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_pickaxe",
        maxAmount: 1,
        weight: 200,
        singular: "%item.adamantPickaxe.single",
        plural: "%item.adamantPickaxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:adamant_hoe",
        maxAmount: 1,
        weight: 202,
        singular: "%item.adamantHoe.single",
        plural: "%item.adamantHoe.single",
        canEnchant: true
    },
    {
        id: "runecraft:rune_ingot",
        maxAmount: 2,
        weight: 203,
        singular: "%item.runeIngot.single",
        plural: "%item.runeIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:red_topaz_gem",
        maxAmount: 2,
        weight: 209,
        singular: "%item.redTopazGem.single",
        plural: "%item.redTopazGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:sapphire_gem",
        maxAmount: 2,
        weight: 213,
        singular: "%item.sapphireGem.single",
        plural: "%item.sapphireGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:emerald_gem",
        maxAmount: 2,
        weight: 215,
        singular: "%item.emeraldGem.single",
        plural: "%item.emeraldGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:gold_ingot",
        maxAmount: 2,
        weight: 223,
        singular: "%item.goldIngot.single",
        plural: "%item.goldIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:gold_shovel",
        maxAmount: 1,
        weight: 229,
        singular: "%item.goldShovel.single",
        plural: "%item.goldShovel.single",
        canEnchant: true
    },
    {
        id: "runecraft:gold_axe",
        maxAmount: 1,
        weight: 235,
        singular: "%item.goldAxe.single",
        plural: "%item.goldAxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:gold_pickaxe",
        maxAmount: 1,
        weight: 241,
        singular: "%item.goldPickaxe.single",
        plural: "%item.goldPickaxe.single",
        canEnchant: true
    },
    {
        id: "runecraft:gold_hoe",
        maxAmount: 1,
        weight: 247,
        singular: "%item.goldHoe.single",
        plural: "%item.goldHoe.single",
        canEnchant: true
    }
];

const butcher = [
    {
        id: "minecraft:chicken",
        maxAmount: 1,
        weight: 2,
        singular: "§5%item.chicken.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:rabbit",
        maxAmount: 1,
        weight: 4,
        singular: "§5%item.rabbit.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:porkchop",
        maxAmount: 1,
        weight: 6,
        singular: "§5%item.porkchop.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:beef",
        maxAmount: 1,
        weight: 8,
        singular: "§5%item.beef.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:mutton",
        maxAmount: 1,
        weight: 10,
        singular: "%item.mutton.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:sweet_berries",
        maxAmount: 1,
        weight: 11,
        singular: "§5%item.sweet_berries.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:glow_berries",
        maxAmount: 1,
        weight: 12,
        singular: "§5%item.glow_berries.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:bones",
        maxAmount: 2,
        weight: 15,
        singular: "%item.bones.plural",
        plural: "%item.bones.plural",
        canEnchant: false
    },
    {
        id: "runecraft:opal_gem",
        maxAmount: 2,
        weight: 17,
        singular: "%item.opalGem.single",
        plural: "%item.opalGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:jade_gem",
        maxAmount: 2,
        weight: 18,
        singular: "%item.jadeGem.single",
        plural: "%item.jadeGem.plural",
        canEnchant: false
    }
];

const leatherworker = [
    {
        id: "minecraft:leather",
        maxAmount: 2,
        weight: 2,
        singular: "§5%item.leather.name",
        plural: "§5%item.leather.name",
        canEnchant: false
    },
    {
        id: "minecraft:flint",
        maxAmount: 2,
        weight: 4,
        singular: "§5%item.flint.name",
        plural: "§5%item.flint.name",
        canEnchant: false
    },
    {
        id: "minecraft:saddle",
        maxAmount: 1,
        weight: 5,
        singular: "§5%item.saddle.name",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:leather_leggings",
        maxAmount: 1,
        weight: 8,
        singular: "§5%item.leather_leggings",
        plural: undefined,
        canEnchant: true
    },
    {
        id: "runecraft:leather_body",
        maxAmount: 1,
        weight: 11,
        singular: "§5%item.leather_body",
        plural: undefined,
        canEnchant: true
    },
    {
        id: "runecraft:leather_cap",
        maxAmount: 1,
        weight: 14,
        singular: "§5%item.leather_cap",
        plural: undefined,
        canEnchant: true
    },
    {
        id: "runecraft:leather_boots",
        maxAmount: 1,
        weight: 17,
        singular: "§5%item.leather_boots",
        plural: undefined,
        canEnchant: true
    },
    {
        id: "runecraft:opal_gem",
        maxAmount: 2,
        weight: 20,
        singular: "%item.opalGem.single",
        plural: "%item.opalGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:jade_gem",
        maxAmount: 2,
        weight: 22,
        singular: "%item.jadeGem.single",
        plural: "%item.jadeGem.plural",
        canEnchant: false
    },
    {
        id: "minecraft:leather_horse_armor",
        maxAmount: 1,
        weight: 23,
        singular: "item.leatherHorseArmor.single",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:red_topaz_gem",
        maxAmount: 2,
        weight: 24,
        singular: "%item.redTopazGem.single",
        plural: "%item.redTopazGem.plural",
        canEnchant: false
    }
];

const mason = [
    {
        id: "minecraft:clay_ball",
        maxAmount: 4,
        weight: 6,
        singular: "%item.clayBall.single",
        plural: "%item.clayBall.plural",
        canEnchant: false
    },
    {
        id: "minecraft:stone",
        maxAmount: 2,
        weight: 10,
        singular: "%item.stone.single",
        plural: "%item.stone.single",
        canEnchant: false
    },
    {
        id: "minecraft:brick",
        maxAmount: 4,
        weight: 16,
        singular: "%item.brick.single",
        plural: "%item.brick.plural",
        canEnchant: false
    },
    {
        id: "minecraft:quartz",
        maxAmount: 4,
        weight: 22,
        singular: "%item.quartz.single",
        plural: "%item.quartz.single",
        canEnchant: false
    },
    {
        id: "minecraft:stonebrick",
        maxAmount: 2,
        weight: 26,
        singular: "%item.stoneBrick.single",
        plural: "%item.stoneBrick.single",
        canEnchant: false
    },
    {
        id: "minecraft:dripstone_block",
        maxAmount: 2,
        weight: 30,
        singular: "%item.dripstoneBlock.single",
        plural: "%item.dripstoneBlock.plural",
        canEnchant: false
    },
    {
        id: "minecraft:quartz_block",
        maxAmount: 2,
        weight: 34,
        singular: "%item.quartzBlock.single",
        plural: "%item.quartzBlock.plural",
        canEnchant: false
    },
    {
        id: "minecraft:hardened_clay",
        maxAmount: 2,
        weight: 38,
        singular: "%item.hardenedClay.single",
        plural: "%item.hardenedClay.single",
        canEnchant: false
    },
    {
        id: "runecraft:jade_gem",
        maxAmount: 2,
        weight: 41,
        singular: "%item.jadeGem.single",
        plural: "%item.jadeGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:red_topaz_gem",
        maxAmount: 2,
        weight: 43,
        singular: "%item.redTopazGem.single",
        plural: "%item.redTopazGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:sapphire_gem",
        maxAmount: 2,
        weight: 44,
        singular: "%item.sapphireGem.single",
        plural: "%item.sapphireGem.plural",
        canEnchant: false
    }
];

const wanderingTrader = [
    {
        id: "minecraft:sand",
        maxAmount: 2,
        weight: 4,
        singular: "%item.sand.single",
        plural: "%item.sand.single",
        canEnchant: false
    },
    {
        id: "minecraft:dirt_with_roots",
        maxAmount: 2,
        weight: 8,
        singular: "%item.dirtWithRoots.single",
        plural: "%item.dirtWithRoots.single",
        canEnchant: false
    },
    {
        id: "minecraft:waterlily",
        maxAmount: 2,
        weight: 12,
        singular: "%item.waterlily.single",
        plural: "%item.waterlily.plural",
        canEnchant: false
    },
    {
        id: "minecraft:cactus",
        maxAmount: 2,
        weight: 16,
        singular: "%item.cactus.single",
        plural: "%item.cactus.plural",
        canEnchant: false
    },
    {
        id: "minecraft:slime_ball",
        maxAmount: 2,
        weight: 18,
        singular: "%item.slimeBall.single",
        plural: "%item.slimeBall.plural",
        canEnchant: false
    },
    {
        id: "minecraft:packed_ice",
        maxAmount: 2,
        weight: 22,
        singular: "%item.packedIce.single",
        plural: "%item.packedIce.single",
        canEnchant: false
    },
    {
        id: "minecraft:podzol",
        maxAmount: 2,
        weight: 26,
        singular: "%item.podzol.single",
        plural: "%item.podzol.single",
        canEnchant: false
    },
    {
        id: "minecraft:blue_ice",
        maxAmount: 2,
        weight: 28,
        singular: "%item.blueIce.single",
        plural: "%item.blueIce.single",
        canEnchant: false
    },
    {
        id: "minecraft:glowstone",
        maxAmount: 2,
        weight: 30,
        singular: "%item.glowstone.single",
        plural: "%item.glowstone.single",
        canEnchant: false
    },
    {
        id: "minecraft:moss_block",
        maxAmount: 2,
        weight: 34,
        singular: "%item.mossBlock.single",
        plural: "%item.mossBlock.single",
        canEnchant: false
    },
    {
        id: "runecraft:opal_gem",
        maxAmount: 2,
        weight: 37,
        singular: "%item.opalGem.single",
        plural: "%item.opalGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:jade_gem",
        maxAmount: 2,
        weight: 39,
        singular: "%item.jadeGem.single",
        plural: "%item.jadeGem.plural",
        canEnchant: false
    },
    {
        id: "runecraft:red_topaz_gem",
        maxAmount: 2,
        weight: 40,
        singular: "%item.redTopazGem.single",
        plural: "%item.redTopazGem.plural",
        canEnchant: false
    }
];

const piglinRanged = [
    {
        id: "minecraft:iron_nugget",
        maxAmount: 5,
        weight: 25,
        singular: "%item.ironNugget.single",
        plural: "%item.ironNugget.plural",
        canEnchant: false
    },
    {
        id: "minecraft:fire_charge",
        maxAmount: 2,
        weight: 50,
        singular: "%item.fireCharge.single",
        plural: "%item.fireCharge.plural",
        canEnchant: false
    },
    {
        id: "minecraft:string",
        maxAmount: 2,
        weight: 75,
        singular: "%item.string.single",
        plural: "%item.string.plural",
        canEnchant: false
    },
    {
        id: "minecraft:ender_pearl",
        maxAmount: 2,
        weight: 100,
        singular: "%item.enderPearl.single",
        plural: "%item.enderPearl.plural",
        canEnchant: false
    },
    {
        id: "minecraft:obsidian",
        maxAmount: 2,
        weight: 125,
        singular: "%item.obsidian.single",
        plural: "%item.obsidian.single",
        canEnchant: false
    },
    {
        id: "minecraft:quartz",
        maxAmount: 2,
        weight: 150,
        singular: "%item.quartz.single",
        plural: "%item.quartz.single",
        canEnchant: false
    },
    {
        id: "minecraft:gravel",
        maxAmount: 2,
        weight: 175,
        singular: "%item.gravel.single",
        plural: "%item.gravel.single",
        canEnchant: false
    },
    {
        id: "minecraft:blackstone",
        maxAmount: 2,
        weight: 200,
        singular: "%item.blackstone.single",
        plural: "%item.blackstone.single",
        canEnchant: false
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 2,
        weight: 225,
        singular: "%item.ironIngot.single",
        plural: "%item.ironIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_helm",
        maxAmount: 1,
        weight: 250,
        singular: "%item.ironHelm.single",
        plural: "%item.ironHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platebody",
        maxAmount: 1,
        weight: 275,
        singular: "%item.ironPlatebody.single",
        plural: "%item.ironPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platelegs",
        maxAmount: 1,
        weight: 300,
        singular: "%item.ironPlatelegs.single",
        plural: "%item.ironPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_boots",
        maxAmount: 1,
        weight: 325,
        singular: "%item.ironBoots.single",
        plural: "%item.ironBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_boots",
        maxAmount: 1,
        weight: 326,
        singular: "%item.blackBoots.single",
        plural: "%item.blackBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_helm",
        maxAmount: 1,
        weight: 327,
        singular: "%item.blackHelm.single",
        plural: "%item.blackHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_platebody",
        maxAmount: 1,
        weight: 328,
        singular: "%item.blackPlatebody.single",
        plural: "%item.blackPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_platelegs",
        maxAmount: 1,
        weight: 329,
        singular: "%item.blackPlatelegs.single",
        plural: "%item.blackPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:bag_full_of_gems",
        maxAmount: 2,
        weight: 354,
        singular: "%item.gemBag.single",
        plural: "%item.gemBag.plural",
        canEnchant: false
    },
    {
        id: "minecraft:arrow",
        maxAmount: 5,
        weight: 379,
        singular: "%item.arrow.single",
        plural: "%item.arrow.plural",
        canEnchant: false
    },
    {
        id: "minecraft:crossbow",
        maxAmount: 1,
        weight: 394,
        singular: "%item.crossbow.single",
        plural: "%item.crossbow.single",
        canEnchant: true
    },
    {
        id: "runecraft:strontar_seeds",
        maxAmount: 2,
        weight: 414,
        singular: "§5%item.strontar_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_strontar",
        maxAmount: 3,
        weight: 434,
        singular: "§5%item.grimy_strontar",
        plural: undefined,
        canEnchant: false
    }
];

const piglinMelee = [
    {
        id: "minecraft:iron_nugget",
        maxAmount: 5,
        weight: 25,
        singular: "%item.ironNugget.single",
        plural: "%item.ironNugget.plural",
        canEnchant: false
    },
    {
        id: "minecraft:fire_charge",
        maxAmount: 2,
        weight: 50,
        singular: "%item.fireCharge.single",
        plural: "%item.fireCharge.plural",
        canEnchant: false
    },
    {
        id: "minecraft:string",
        maxAmount: 2,
        weight: 75,
        singular: "%item.string.single",
        plural: "%item.string.plural",
        canEnchant: false
    },
    {
        id: "minecraft:ender_pearl",
        maxAmount: 2,
        weight: 100,
        singular: "%item.enderPearl.single",
        plural: "%item.enderPearl.plural",
        canEnchant: false
    },
    {
        id: "minecraft:obsidian",
        maxAmount: 2,
        weight: 125,
        singular: "%item.obsidian.single",
        plural: "%item.obsidian.single",
        canEnchant: false
    },
    {
        id: "minecraft:quartz",
        maxAmount: 2,
        weight: 150,
        singular: "%item.quartz.single",
        plural: "%item.quartz.single",
        canEnchant: false
    },
    {
        id: "minecraft:gravel",
        maxAmount: 2,
        weight: 175,
        singular: "%item.gravel.single",
        plural: "%item.gravel.single",
        canEnchant: false
    },
    {
        id: "minecraft:blackstone",
        maxAmount: 2,
        weight: 200,
        singular: "%item.blackstone.single",
        plural: "%item.blackstone.single",
        canEnchant: false
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 2,
        weight: 225,
        singular: "%item.ironIngot.single",
        plural: "%item.ironIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_helm",
        maxAmount: 1,
        weight: 250,
        singular: "%item.ironHelm.single",
        plural: "%item.ironHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platebody",
        maxAmount: 1,
        weight: 275,
        singular: "%item.ironPlatebody.single",
        plural: "%item.ironPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platelegs",
        maxAmount: 1,
        weight: 300,
        singular: "%item.ironPlatelegs.single",
        plural: "%item.ironPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_boots",
        maxAmount: 1,
        weight: 325,
        singular: "%item.ironBoots.single",
        plural: "%item.ironBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_boots",
        maxAmount: 1,
        weight: 326,
        singular: "%item.blackBoots.single",
        plural: "%item.blackBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_helm",
        maxAmount: 1,
        weight: 327,
        singular: "%item.blackHelm.single",
        plural: "%item.blackHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_platebody",
        maxAmount: 1,
        weight: 328,
        singular: "%item.blackPlatebody.single",
        plural: "%item.blackPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_platelegs",
        maxAmount: 1,
        weight: 329,
        singular: "%item.blackPlatelegs.single",
        plural: "%item.blackPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:bag_full_of_gems",
        maxAmount: 2,
        weight: 354,
        singular: "%item.gemBag.single",
        plural: "%item.gemBag.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_sword",
        maxAmount: 1,
        weight: 379,
        singular: "%item.ironSword.single",
        plural: "%item.ironSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_sword",
        maxAmount: 1,
        weight: 380,
        singular: "%item.ironSword.single",
        plural: "%item.ironSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:strontar_seeds",
        maxAmount: 2,
        weight: 400,
        singular: "§5%item.strontar_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_strontar",
        maxAmount: 3,
        weight: 420,
        singular: "§5%item.grimy_strontar",
        plural: undefined,
        canEnchant: false
    }
];

const piglinBrute = [
    {
        id: "minecraft:iron_nugget",
        maxAmount: 10,
        weight: 25,
        singular: "%item.ironNugget.single",
        plural: "%item.ironNugget.plural",
        canEnchant: false
    },
    {
        id: "minecraft:fire_charge",
        maxAmount: 4,
        weight: 50,
        singular: "%item.fireCharge.single",
        plural: "%item.fireCharge.plural",
        canEnchant: false
    },
    {
        id: "minecraft:string",
        maxAmount: 4,
        weight: 75,
        singular: "%item.string.single",
        plural: "%item.string.plural",
        canEnchant: false
    },
    {
        id: "minecraft:ender_pearl",
        maxAmount: 4,
        weight: 100,
        singular: "%item.enderPearl.single",
        plural: "%item.enderPearl.plural",
        canEnchant: false
    },
    {
        id: "minecraft:obsidian",
        maxAmount: 4,
        weight: 125,
        singular: "%item.obsidian.single",
        plural: "%item.obsidian.single",
        canEnchant: false
    },
    {
        id: "minecraft:quartz",
        maxAmount: 4,
        weight: 150,
        singular: "%item.quartz.single",
        plural: "%item.quartz.single",
        canEnchant: false
    },
    {
        id: "minecraft:gravel",
        maxAmount: 4,
        weight: 175,
        singular: "%item.gravel.single",
        plural: "%item.gravel.single",
        canEnchant: false
    },
    {
        id: "minecraft:blackstone",
        maxAmount: 4,
        weight: 200,
        singular: "%item.blackstone.single",
        plural: "%item.blackstone.single",
        canEnchant: false
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 4,
        weight: 225,
        singular: "%item.ironIngot.single",
        plural: "%item.ironIngot.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_helm",
        maxAmount: 1,
        weight: 250,
        singular: "%item.ironHelm.single",
        plural: "%item.ironHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platebody",
        maxAmount: 1,
        weight: 275,
        singular: "%item.ironPlatebody.single",
        plural: "%item.ironPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_platelegs",
        maxAmount: 1,
        weight: 300,
        singular: "%item.ironPlatelegs.single",
        plural: "%item.ironPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:iron_boots",
        maxAmount: 1,
        weight: 325,
        singular: "%item.ironBoots.single",
        plural: "%item.ironBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_boots",
        maxAmount: 1,
        weight: 335,
        singular: "%item.blackBoots.single",
        plural: "%item.blackBoots.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_helm",
        maxAmount: 1,
        weight: 345,
        singular: "%item.blackHelm.single",
        plural: "%item.blackHelm.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_platebody",
        maxAmount: 1,
        weight: 355,
        singular: "%item.blackPlatebody.single",
        plural: "%item.blackPlatebody.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_platelegs",
        maxAmount: 1,
        weight: 365,
        singular: "%item.blackPlatelegs.single",
        plural: "%item.blackPlatelegs.single",
        canEnchant: true
    },
    {
        id: "runecraft:bag_full_of_gems",
        maxAmount: 4,
        weight: 385,
        singular: "%item.gemBag.single",
        plural: "%item.gemBag.plural",
        canEnchant: false
    },
    {
        id: "runecraft:iron_sword",
        maxAmount: 1,
        weight: 415,
        singular: "%item.ironSword.single",
        plural: "%item.ironSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:black_sword",
        maxAmount: 1,
        weight: 425,
        singular: "%item.ironSword.single",
        plural: "%item.ironSword.single",
        canEnchant: true
    },
    {
        id: "runecraft:strontar_seeds",
        maxAmount: 2,
        weight: 445,
        singular: "§5%item.strontar_seeds",
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grimy_strontar",
        maxAmount: 3,
        weight: 465,
        singular: "§5%item.grimy_strontar",
        plural: undefined,
        canEnchant: false
    }
];

//gives potions ingredients for healing and harmful potions

//Need to redo with herblore to give different kinds of negative potions as well as some herbs that are used for negative potions
const witch = [
    {
        id: "minecraft:glass_bottle",
        maxAmount: 2,
        weight: 15,
        singular: '%item.glassBottle.single',
        plural: '%item.glassBottle.plural',
        canEnchant: false
    },
    {
        id: "runecraft:night_vision_potion_1",
        maxAmount: 1,
        weight: 16,
        singular: '%item.night_vision_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:night_vision_potion_2",
        maxAmount: 1,
        weight: 17,
        singular: '%item.night_vision_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:darkness_potion_1",
        maxAmount: 1,
        weight: 18,
        singular: '%item.darkness_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:darkness_potion_2",
        maxAmount: 1,
        weight: 19,
        singular: '%item.darkness_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:blindness_potion_1",
        maxAmount: 1,
        weight: 20,
        singular: '%item.blindness_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:blindness_potion_2",
        maxAmount: 1,
        weight: 21,
        singular: '%item.blindness_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:jump_boost_potion_1",
        maxAmount: 1,
        weight: 22,
        singular: '%item.jump_boost_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:jump_boost_potion_2",
        maxAmount: 1,
        weight: 23,
        singular: '%item.jump_boost_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:swiftness_potion_1",
        maxAmount: 1,
        weight: 24,
        singular: '%item.swiftness_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:swiftness_potion_2",
        maxAmount: 1,
        weight: 25,
        singular: '%item.swiftness_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:water_breathing_potion_1",
        maxAmount: 1,
        weight: 26,
        singular: '%item.water_breathing_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:water_breathing_potion_2",
        maxAmount: 1,
        weight: 27,
        singular: '%item.water_breathing_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:slowness_potion_1",
        maxAmount: 1,
        weight: 28,
        singular: '%item.slowness_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:slowness_potion_2",
        maxAmount: 1,
        weight: 29,
        singular: '%item.slowness_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:weakness_potion_1",
        maxAmount: 1,
        weight: 30,
        singular: '%item.weakness_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:weakness_potion_2",
        maxAmount: 1,
        weight: 31,
        singular: '%item.weakness_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:weaving_potion_1",
        maxAmount: 1,
        weight: 32,
        singular: '%item.weaving_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:weaving_potion_2",
        maxAmount: 1,
        weight: 33,
        singular: '%item.weaving_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:wind_charge_potion_1",
        maxAmount: 1,
        weight: 34,
        singular: '%item.wind_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:wind_charge_potion_2",
        maxAmount: 1,
        weight: 35,
        singular: '%item.wind_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:oozing_potion_1",
        maxAmount: 1,
        weight: 36,
        singular: '%item.oozing_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:oozing_potion_2",
        maxAmount: 1,
        weight: 37,
        singular: '%item.oozing_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:poison_potion_1",
        maxAmount: 1,
        weight: 38,
        singular: '%item.poison_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:poison_potion_2",
        maxAmount: 1,
        weight: 39,
        singular: '%item.poison_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:roar_potion_1",
        maxAmount: 1,
        weight: 40,
        singular: '%item.roar_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:roar_potion_2",
        maxAmount: 1,
        weight: 41,
        singular: '%item.roar_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:leap_potion_1",
        maxAmount: 1,
        weight: 42,
        singular: '%item.leap_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:leap_potion_2",
        maxAmount: 1,
        weight: 43,
        singular: '%item.leap_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grow_potion_1",
        maxAmount: 1,
        weight: 44,
        singular: '%item.grow_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:grow_potion_2",
        maxAmount: 1,
        weight: 45,
        singular: '%item.grow_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:shrink_potion_1",
        maxAmount: 1,
        weight: 46,
        singular: '%item.shrink_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:shrink_potion_2",
        maxAmount: 1,
        weight: 47,
        singular: '%item.shrink_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:slow_falling_potion_1",
        maxAmount: 1,
        weight: 48,
        singular: '%item.slow_falling_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:slow_falling_potion_2",
        maxAmount: 1,
        weight: 49,
        singular: '%item.slow_falling_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:infested_potion_1",
        maxAmount: 1,
        weight: 50,
        singular: '%item.infested_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:infested_potion_2",
        maxAmount: 1,
        weight: 51,
        singular: '%item.infested_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:prayer_potion_1",
        maxAmount: 1,
        weight: 52,
        singular: '%item.prayer_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:prayer_potion_2",
        maxAmount: 1,
        weight: 53,
        singular: '%item.prayer_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:cure_potion_1",
        maxAmount: 1,
        weight: 54,
        singular: '%item.cure_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:cure_potion_2",
        maxAmount: 1,
        weight: 55,
        singular: '%item.cure_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:invisibility_potion_1",
        maxAmount: 1,
        weight: 56,
        singular: '%item.invisibility_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:invisibility_potion_2",
        maxAmount: 1,
        weight: 57,
        singular: '%item.invisibility_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:cow_transformation_potion_1",
        maxAmount: 1,
        weight: 58,
        singular: '%item.cow_transformation_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:cow_transformation_potion_2",
        maxAmount: 1,
        weight: 59,
        singular: '%item.cow_transformation_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:pig_transformation_potion_1",
        maxAmount: 1,
        weight: 60,
        singular: '%item.pig_transformation_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:pig_transformation_potion_2",
        maxAmount: 1,
        weight: 61,
        singular: '%item.pig_transformation_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:creeper_transformation_potion_1",
        maxAmount: 1,
        weight: 62,
        singular: '%item.creeper_transformation_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:creeper_transformation_potion_2",
        maxAmount: 1,
        weight: 63,
        singular: '%item.creeper_transformation_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:chicken_transformation_potion_1",
        maxAmount: 1,
        weight: 64,
        singular: '%item.chicken_transformation_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:chicken_transformation_potion_2",
        maxAmount: 1,
        weight: 65,
        singular: '%item.chicken_transformation_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:salmon_transformation_potion_1",
        maxAmount: 1,
        weight: 66,
        singular: '%item.salmon_transformation_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:salmon_transformation_potion_2",
        maxAmount: 1,
        weight: 67,
        singular: '%item.salmon_transformation_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:self_destruct_potion_1",
        maxAmount: 1,
        weight: 68,
        singular: '%item.self_destruct_potion_1',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "runecraft:self_destruct_potion_2",
        maxAmount: 1,
        weight: 69,
        singular: '%item.self_destruct_potion_2',
        plural: undefined,
        canEnchant: false
    },
    {
        id: "minecraft:spider_eye",
        maxAmount: 2,
        weight: 70,
        singular: '%item.spiderEye.single',
        plural: '%item.spiderEye.plural',
        canEnchant: false
    },
    {
        id: "minecraft:sugar",
        maxAmount: 2,
        weight: 71,
        singular: '%item.sugar.single',
        plural: '%item.sugar.plural',
        canEnchant: false
    },
    {
        id: "minecraft:glowstone_dust",
        maxAmount: 2,
        weight: 72,
        singular: '%item.glowstoneDust.single',
        plural: '%item.glowstoneDust.plural',
        canEnchant: false
    },
    {
        id: "minecraft:redstone",
        maxAmount: 2,
        weight: 73,
        singular: '%item.redstoneDust.single',
        plural: '%item.redstoneDust.plural',
        canEnchant: false
    },
    {
        id: "minecraft:gunpowder",
        maxAmount: 2,
        weight: 74,
        singular: '%item.gunpowder.single',
        plural: '%item.gunpowder.plural',
        canEnchant: false
    }
]

//totems of undying, 
const evocationIllager = [
    {
        id: "minecraft:stick",
        maxAmount: 4,
        weight: 10,
        singular: '%item.stick.single',
        plural: '%item.stick.plural',
        canEnchant: false
    },
    {
        id: "minecraft:string",
        maxAmount: 4,
        weight: 20,
        singular: '%item.string.single',
        plural: '%item.string.plural',
        canEnchant: false
    },
    {
        id: "minecraft:tripwire_hook",
        maxAmount: 2,
        weight: 30,
        singular: '%item.tripwireHook.single',
        plural: '%item.tripwireHook.plural',
        canEnchant: false
    },
    {
        id: "minecraft:ender_pearl",
        maxAmount: 2,
        weight: 33,
        singular: '%item.enderPearl.single',
        plural: '%item.enderPearl.plural',
        canEnchant: false
    },
    {
        id: "minecraft:experience_bottle",
        maxAmount: 2,
        weight: 36,
        singular: '%item.experienceBottle.single',
        plural: '%item.experienceBottle.plural',
        canEnchant: false
    },
    {
        id: "runecraft:bag_full_of_gems",
        maxAmount: 2,
        weight: 39,
        singular: '%item.gemBag.single',
        plural: '%item.gemBag.plural',
        canEnchant: false
    },
    {
        id: "minecraft:totem_of_undying",
        maxAmount: 1,
        weight: 42,
        singular: '%item.totemOfUndying.single',
        plural: '%item.gemBag.plural',
        canEnchant: false
    }
]

//crossbow, bag full of gems, arrows, bones,
const pillager = [
    {
        id: "minecraft:stick",
        maxAmount: 2,
        weight: 5,
        singular: '%item.stick.single',
        plural: '%item.stick.plural',
        canEnchant: false
    },
    {
        id: "minecraft:feather",
        maxAmount: 2,
        weight: 10,
        singular: '%item.feather.single',
        plural: '%item.feather.plural',
        canEnchant: false
    },
    {
        id: "minecraft:flint",
        maxAmount: 2,
        weight: 15,
        singular: '%item.flint.single',
        plural: '%item.flint.plural',
        canEnchant: false
    },
    {
        id: "minecraft:arrow",
        maxAmount: 5,
        weight: 20,
        singular: '%item.arrow.single',
        plural: '%item.arrow.plural',
        canEnchant: false
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 2,
        weight: 25,
        singular: '%item.ironIngot.single',
        plural: '%item.ironIngot.plural',
        canEnchant: false
    },
    {
        id: "minecraft:crossbow",
        maxAmount: 1,
        weight: 30,
        singular: '%item.crossbow.single',
        plural: '%item.crossbow.plural',
        canEnchant: true
    },
    {
        id: "runecraft:bag_full_of_gems",
        maxAmount: 2,
        weight: 34,
        singular: '%item.gemBag.single',
        plural: '%item.gemBag.plural',
        canEnchant: false
    }
]

const vindicator = [
    {
        id: "minecraft:stick",
        maxAmount: 4,
        weight: 5,
        singular: '%item.stick.single',
        plural: '%item.stick.plural',
        canEnchant: false
    },
    {
        id: "minecraft:flint",
        maxAmount: 4,
        weight: 10,
        singular: '%item.flint.single',
        plural: '%item.flint.plural',
        canEnchant: false
    },
    {
        id: "minecraft:iron_ingot",
        maxAmount: 4,
        weight: 15,
        singular: '%item.ironIngot.single',
        plural: '%item.ironIngot.plural',
        canEnchant: false
    },
    {
        id: "runecraft:iron_sword",
        maxAmount: 1,
        weight: 20,
        singular: '%item.ironSword.single',
        canEnchant: true
    },
    {
        id: "runecraft:bag_full_of_gems",
        maxAmount: 4,
        weight: 25,
        singular: '%item.gemBag.single',
        plural: '%item.gemBag.plural',
        canEnchant: false
    }
]

const nitwit = [
    {
        id: "minecraft:apple",
        maxAmount: 1,
        weight: 3,
        singular: '%item.apple.single',
        canEnchant: false
    },
    {
        id: "minecraft:stick",
        maxAmount: 2,
        weight: 6,
        singular: '%item.stick.single',
        plural: '%item.stick.plural',
        canEnchant: false
    },
    {
        id: "minecraft:string",
        maxAmount: 2,
        weight: 9,
        singular: '%item.string.single',
        plural: '%item.string.plural',
        canEnchant: false
    },
    {
        id: "minecraft:oak_sapling",
        maxAmount: 1,
        weight: 10,
        singular: '%item.string.single',
        plural: '%item.string.plural',
        canEnchant: false
    }
]

const partyHat = [
    {
        id: "runecraft:purple_party_hat",
        maxAmount: 1,
        weight: 1,
        singular: '%item.purple_party_hat',
        plural: undefined,
        canEnchant: false
    }
]

const bonusEquipment = [
    {
        id: "runecraft:rogue_mask",
        maxAmount: 1,
        weight: 1,
        singular: '%item.rogue_mask',
        canEnchant: false
    },
    {
        id: "runecraft:rogue_top",
        maxAmount: 1,
        weight: 2,
        singular: '%item.rogue_top',
        canEnchant: false
    },
    {
        id: "runecraft:rogue_trousers",
        maxAmount: 1,
        weight: 3,
        singular: '%item.rogue_trousers',
        canEnchant: false
    },
    {
        id: "runecraft:rogue_boots",
        maxAmount: 1,
        weight: 4,
        singular: '%item.rogue_boots',
        canEnchant: false
    }
]

const thievableEntitiesList = [
    {
        id: "minecraft:villager_v2",
        variant: 14,
        levelRequirement: 1,
        lootTable: nitwit,
        xp: 120,
        weight: 10,
        entityName: '%thieving.nitwit',
        failSound: 'mob.villager.no'
    },
    {
        id: "minecraft:villager_v2",
        variant: 0,
        levelRequirement: 1,
        lootTable: villager,
        xp: 120,
        weight: 6,
        entityName: '%thieving.villager',
        failSound: 'mob.villager.no'
    },
    {
        id: "minecraft:villager_v2",
        variant: 11,
        levelRequirement: 8,
        lootTable: butcher,
        xp: 128,
        weight: 18,
        entityName: '%thieving.butcher',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingButcher`
    },
    {
        id: "minecraft:villager_v2",
        variant: 2,
        levelRequirement: 8,
        lootTable: fisherman,
        xp: 128,
        weight: 83,
        entityName: '%thieving.fisherman',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingFishermen`
    },
    {
        id: "minecraft:villager_v2",
        variant: 1,
        levelRequirement: 15,
        lootTable: farmer,
        xp: 136,
        weight: 61,
        entityName: '%thieving.farmer',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingFarmer`
    },
    {
        id: "minecraft:villager_v2",
        variant: 3,
        levelRequirement: 15,
        lootTable: shepherd,
        xp: 136,
        weight: 43,
        entityName: '%thieving.shepherd',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingShepherd`
    },
    {
        id: "minecraft:villager_v2",
        variant: 12,
        levelRequirement: 22,
        lootTable: leatherworker,
        xp: 144,
        weight: 24,
        entityName: '%thieving.leatherworker',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingLeatherworker`
    },
    {
        id: "minecraft:wandering_trader",
        variant: 0,
        levelRequirement: 22,
        lootTable: wanderingTrader,
        xp: 144,
        weight: 40,
        entityName: '%thieving.wandering',
        failSound: 'mob.wanderingtrader.no',
        warnMessage: `%levelCheck.thievingWanderingTrader`
    },
    {
        id: "minecraft:villager_v2",
        variant: 6,
        levelRequirement: 29,
        lootTable: cartographer,
        xp: 152,
        weight: 35,
        entityName: '%thieving.cartographer',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingCartographer`
    },
    {
        id: "minecraft:villager_v2",
        variant: 13,
        levelRequirement: 29,
        lootTable: mason,
        xp: 152,
        weight: 40,
        entityName: '%thieving.mason',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingMason`
    },
    {
        id: "minecraft:villager_v2",
        variant: 4,
        levelRequirement: 36,
        lootTable: fletcher,
        xp: 160,
        weight: 38,
        entityName: '%thieving.fletcher',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingFletcher`
    },
    {
        id: "minecraft:villager_v2",
        variant: 10,
        levelRequirement: 36,
        lootTable: toolsmith,
        xp: 160,
        weight: 253,
        entityName: '%thieving.toolsmith',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingToolsmith`
    },
    {
        id: "minecraft:villager_v2",
        variant: 8,
        levelRequirement: 43,
        lootTable: armorer,
        xp: 168,
        weight: 247,
        entityName: '%thieving.armorer',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingArmorer`
    },
    {
        id: "minecraft:villager_v2",
        variant: 9,
        levelRequirement: 43,
        lootTable: weaponsmith,
        xp: 160,
        weight: 193,
        entityName: '%thieving.weaponsmith',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingWeaponsmith`
    },
    {
        id: "minecraft:villager_v2",
        variant: 5,
        levelRequirement: 50,
        lootTable: librarian,
        xp: 176,
        weight: 63,
        entityName: '%thieving.librarian',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingLibrarian`
    },
    {
        id: "minecraft:villager_v2",
        variant: 7,
        levelRequirement: 50,
        lootTable: cleric,
        xp: 176,
        weight: 107,
        entityName: '%thieving.cleric',
        failSound: 'mob.villager.no',
        warnMessage: `%levelCheck.thievingCleric`
    },
    {
        id: "minecraft:piglin",
        variant: 0,
        levelRequirement: 57,
        lootTable: piglinRanged,
        xp: 184,
        weight: 394,
        entityName: '%thieving.pligin',
        failSound: 'mob.piglin.angry',
        warnMessage: `%levelCheck.thievingPiglin`
    },
    {
        id: "minecraft:piglin",
        variant: 1,
        levelRequirement: 57,
        lootTable: piglinMelee,
        xp: 184,
        weight: 380,
        entityName: '%thieving.pligin',
        failSound: 'mob.piglin.angry',
        warnMessage: `%levelCheck.thievingPiglin`
    },
    {
        id: "minecraft:pillager",
        variant: 0,
        levelRequirement: 57,
        lootTable: pillager,
        xp: 184,
        weight: 34,
        entityName: '%thieving.pillager',
        failSound: 'mob.pillager.idle',
        warnMessage: `%levelCheck.thievingPillager`
    },
    {
        id: "minecraft:pillager",
        variant: 1,
        levelRequirement: 57,
        lootTable: pillager,
        xp: 184,
        weight: 34,
        entityName: '%thieving.pillager',
        failSound: 'mob.pillager.idle',
        warnMessage: `%levelCheck.thievingPillager`
    },
    {
        id: "minecraft:vindicator",
        variant: 0,
        levelRequirement: 64,
        lootTable: vindicator,
        xp: 192,
        weight: 25,
        entityName: '%thieving.vindicator',
        failSound: 'mob.vindicator.idle',
        warnMessage: `%levelCheck.thievingVindicator`
    },
    {
        id: "minecraft:vindicator",
        variant: 1,
        levelRequirement: 64,
        lootTable: vindicator,
        xp: 192,
        weight: 25,
        entityName: '%thieving.vindicator',
        failSound: 'mob.vindicator.idle',
        warnMessage: `%levelCheck.thievingVindicator`
    },
    {
        id: "minecraft:witch",
        variant: 0,
        levelRequirement: 64,
        lootTable: witch,
        xp: 192,
        weight: 24,
        entityName: '%thieving.witch',
        failSound: 'mob.witch.ambient',
        warnMessage: `%levelCheck.thievingWitch`
    },
    {
        id: "minecraft:piglin_brute",
        variant: 1,
        levelRequirement: 71,
        lootTable: piglinBrute,
        xp: 200,
        weight: 384,
        entityName: '%thieving.piglinBrute',
        failSound: 'mob.piglin_brute.angry',
        warnMessage: `%levelCheck.thievingPiglinBrute`
    },
    {
        id: "minecraft:evocation_illager",
        variant: 0,
        levelRequirement: 71,
        lootTable: evocationIllager,
        xp: 200,
        weight: 42,
        entityName: '%thieving.vindicator',
        failSound: 'mob.evocation_illager.ambient',
        warnMessage: `%levelCheck.thievingEvocationIllager`
    }
]