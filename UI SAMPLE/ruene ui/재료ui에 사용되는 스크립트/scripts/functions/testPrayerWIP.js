import { ItemStack, world, MolangVariableMap } from "@minecraft/server";
import { ActionFormData } from "@minecraft/server-ui";
import { setPlayerNameTag } from '../main.js';
import { checkForLevelUp, prayer } from './experience';
import { getPlayerScore, giveSkillExperience } from './scoreboardsAndProperties.js';

//CURRNET ISSUES:
//Swapping a related prayer does not reset info
//Cost section is throwing off the isSpaceAvailable function and the last prayer slotted is not being counted by the cost

export function prayerActivation(player, prayerBook) {
    const active = player.getDynamicProperty('prayers_active');
    let prayerFromLore = prayerBook.getLore();
    if(prayerFromLore.length == 0) {
        prayerFromLore = [
            "§7Empty Prayer Slot",
            "§7Empty Prayer Slot",
            "§7Empty Prayer Slot"
        ]
        prayerBook.setLore(prayerFromLore);
        player.getComponent('minecraft:inventory').container.setItem(player.selectedSlotIndex, prayerBook);
    }
    const prayerLevel = getPlayerScore(player, 'prayer_level');
    const filteredPrayers = prayerFromLore.map(slot => {
        const cutOffPortion = slot.includes(`(`) ? slot.slice(0, slot.indexOf(`(`) - 3) : slot;
        return prayers.find(prayer => prayer.loreName === cutOffPortion) || {id:0};
    })
    const extraFilteredPrayers = filteredPrayers.filter(prayer => prayer.id !== 0);
    const prayerCost = getTotalPrayerCost(filteredPrayers);
    const samePrayers = isSamePrayers(player, filteredPrayers);
    if (player.getDynamicProperty('prayer') < prayerCost) {
        player.sendMessage(`%prayer.notEnoughPoints`);
        equipPrayers(player, filteredPrayers);
        return player.playSound('random.pop', {pitch:0.1});
    }
    if (prayerCost == 0) {
        equipPrayers(player, filteredPrayers);
        player.sendMessage(`%prayer.noEquip`);
        player.playSound('random.pop', {pitch:0.1});
    }
    else if (active && samePrayers) {
        player.setDynamicProperty('prayers_active', false);
        player.playSound(`beacon.deactivate`);
        deactivatePrayers(player, true);
        setPlayerNameTag(player);
    }
    else {
        equipPrayers(player, filteredPrayers);
        if(extraFilteredPrayers.some(prayer => prayer.levelRequirement > prayerLevel)) return player.sendMessage(`%prayer.notUsable`)
        player.playSound(`beacon.activate`);
        if(!active) {
            player.setDynamicProperty('prayers_active', true);
        }
        setPlayerNameTag(player);
    }
}
//can't do this, the onUse and onInteract clash with each other
export function prayerBlockInteract(player, block) {
    const inventory = player.getComponent("minecraft:inventory").container;
    const currentItem = inventory?.getItem(player.selectedSlotIndex);

    //restore prayer
    if (player.getDynamicProperty('prayer') != player.getDynamicProperty('max_prayer')) {
        player.setDynamicProperty('prayer', player.getDynamicProperty('max_prayer'));
        player.sendMessage(`%prayer.restore`);
    }
    else {
        if(currentItem?.typeId != 'runecraft:prayer_book' && !currentItem?.hasTag('runecraft:bones')) player.sendMessage(`%prayer.altar_invalid_interact`);
    }
    //bury bones
    if (currentItem?.hasTag('runecraft:bones')) buryBones(player, block, currentItem);
    //holding prayer book and opening prayer menu
    if (currentItem?.typeId == 'runecraft:prayer_book' && !player.__blockInteractCooldown < Date.now()) {
        if (player.getDynamicProperty('prayers_active')) return player.sendMessage(`%prayer.active`);
        prayerSelection(player, block.location, currentItem);
        player.__blockInteractCooldown = Date.now() + 500;
    }
    return;
}

export function buryBones(player, block, item) {
    const blockId = block.typeId;
    const itemId = item.typeId;
    const inventory = player.getComponent("minecraft:inventory").container;
    const selectedSlotIndex = player.selectedSlotIndex;
    if(inventory.getItem(selectedSlotIndex)?.typeId != itemId) return;
    const xpMultiplier = blockId == "runecraft:gilded_altar" ? 1.5 : blockId == "runecraft:chaos_altar" ? 2 : 1;
    for (const bone of bones) {
        if (bone.id != itemId) continue;
        const xpObtained = Math.round(bone.xp * xpMultiplier)
        if (player.getDynamicProperty('experience')) player.sendMessage(`§o§7+§a${xpObtained} §r\uE110 §o%general.xp`);
        giveSkillExperience(player, ['prayer_xp_c', 'tot_prayer_xp', 'total_xp'], xpObtained);
        checkForLevelUp(player, [prayer]);
        player.playSound(`break.dirt_with_roots`, { location: block.location });
        player.getComponent("minecraft:inventory").container.setItem(selectedSlotIndex, item.amount != 1 ? new ItemStack(itemId, item.amount - 1) : undefined);
        if (xpMultiplier == 2) if ((Math.random() * 100 + 1) <= 15) player.addEffect("wither", 80, { amplifier: 1, showParticles: true });
        return;
    }
    return;
}

const bones = [
    {
        id: "runecraft:bones",
        xp: 17
    },
    {
        id: "runecraft:rotten_flesh",
        xp: 17
    },
    {
        id: "runecraft:big_bones",
        xp: 34
    },
    {
        id: "runecraft:slime_remains",
        xp: 42
    },
    {
        id: "runecraft:burnt_bones",
        xp: 51
    },
    {
        id: "runecraft:magma_cube_remains",
        xp: 62
    },
    {
        id: "runecraft:shade_remains",
        xp: 77
    },
    {
        id: "runecraft:ghast_remains",
        xp: 87
    },
    {
        id: "runecraft:warden_core",
        xp: 250
    },
    {
        id: "runecraft:dragon_bones",
        xp: 1000
    },
    {
        id: "runecraft:wither_spine",
        xp: 1000
    }
]

/*
    NEW PRAYER LIST
    Protect from Magic (only 1 equipped)
    Protect from Ranged (only 1 equipped)
    Protect from Melee (only 1 equipped 40% damage reudction from melee)
    Retribution (Upon death deals 25% of the players prayer level to enemies in a 3x3 radius not sure if possible)
    Redemption (Heals player for 25% of their Prayer level if they fall below 15% health draining Prayer Points completely )
    Smite (Reduces opponents prayer points by 15% of damage dealt)
    Rapid Cure (Reduces timers on negative effects by an additional secoond each second)

    1 - jump boost 1
    4 - speed 1
    7 - rapid recover 1
    10 - water breathing
    13 - quick cure
    16 - rapid heal 1
    19  - strength 1
    22 - levitation
    25 - haste 1
    28 - slow falling
    31 - smite
    34 - Protect from Magic
    37 - Protect from Ranged
    40 - Protect from Melee
    43 - jump boost 2
    46 - speed 2
    49 - rapid recover 2
    52 - invisibility
    55 - fire reistance
    58 - rapid heal 2
    61 - strength 2
    64 - Retribution
    67 - Redemption
    70 - Haste 2
    white/teal/blue/purple/orange
    */
const prayers = [
    {
        id: 1,
        levelRequirement: 1,
        cost: 4,
        loreName: '§eJump Boost',
        name: '%prayer.jump_boost',
        description: '%prayer.jump_boost.description',
        texture: 'textures/ui/prayers/jump_boost_1_',
        relatedPrayerIds: [15],
        effect: 'jump_boost',
        amplifier: 0
    },
    {
        id: 2,
        levelRequirement: 4,
        cost: 4,
        loreName: '§eSpeed',
        name: '%prayer.speed',
        description: '%prayer.speed.description',
        texture: 'textures/ui/prayers/speed_1_',
        relatedPrayerIds: [16],
        effect: 'speed',
        amplifier: 0
    },
    {
        id: 3,
        levelRequirement: 7,
        cost: 4,
        loreName: '§eRapid Recover',
        name: '%prayer.rapid_recover',
        description: '%prayer.rapid_recover.description',
        texture: 'textures/ui/prayers/rapid_recover_1_',
        relatedPrayerIds: [17],
        effect: rapidRecover,
        amplifier: 1,
        particleColor: { r: 0.34, g: 0.98, b: 0.45 }
    },
    {
        id: 4,
        levelRequirement: 10,
        cost: 4,
        loreName: '§eWater Breathing',
        name: '%prayer.water_breathing',
        description: '%prayer.water_breathing.description',
        texture: 'textures/ui/prayers/water_breathing_1_',
        relatedPrayerIds: [],
        effect: 'water_breathing',
        amplifier: 0
    },
    {
        id: 5,
        levelRequirement: 13,
        cost: 4,
        loreName: '§eQuick Cure',
        name: '%prayer.quick_cure',
        description: '%prayer.quick_cure.description',
        texture: 'textures/ui/prayers/quick_cure_1_',
        relatedPrayerIds: [],
        effect: quickCure,
        amplifier: 1,
        particleColor: { r: 0.96, g: 0.79, b: 0.59 }
    },
    {
        id: 6,
        levelRequirement: 16,
        cost: 8,
        loreName: '§eRapid Heal',
        name: '%prayer.rapid_heal',
        description: '%prayer.rapid_heal.description',
        texture: 'textures/ui/prayers/rapid_heal_1_',
        relatedPrayerIds: [20],
        effect: rapidHeal,
        amplifier: 1,
        particleColor: { r: 0.52, g: 0.46, b: 0.31 }
    },
    {
        id: 7,
        levelRequirement: 19,
        cost: 8,
        loreName: '§eStrength',
        name: '%prayer.strength',
        description: '%prayer.strength.description',
        texture: 'textures/ui/prayers/strength_1_',
        relatedPrayerIds: [21],
        effect: 'strength',
        amplifier: 0
    },
    {
        id: 8,
        levelRequirement: 22,
        cost: 8,
        loreName: '§eLevitation',
        name: '%prayer.levitation',
        description: '%prayer.levitation.description',
        texture: 'textures/ui/prayers/levitation_1_',
        relatedPrayerIds: [],
        effect: 'levitation',
        amplifier: 0
    },
    {
        id: 9,
        levelRequirement: 25,
        cost: 8,
        loreName: '§eHaste',
        name: '%prayer.haste',
        description: '%prayer.haste.description',
        texture: 'textures/ui/prayers/haste_1_',
        relatedPrayerIds: [24],
        effect: 'haste',
        amplifier: 0
    },
    {
        id: 10,
        levelRequirement: 28,
        cost: 8,
        loreName: '§eSlow Falling',
        name: '%prayer.slow_falling',
        description: '%prayer.slow_falling.description',
        texture: 'textures/ui/prayers/slow_falling_1_',
        relatedPrayerIds: [],
        effect: 'slow_falling',
        amplifier: 0
    },
    {
        id: 11,
        levelRequirement: 31,
        cost: 24,
        loreName: '§eSmite',
        name: '%prayer.smite',
        description: '%prayer.smite.description',
        texture: 'textures/ui/prayers/smite_1_',
        relatedPrayerIds: [],
        //effect: smite, ran through entityHurt event
        amplifier: 0,
        particleColor: { r: 0.38, g: 0.61, b: 0.78 }
    },
    {
        id: 12,
        levelRequirement: 34,
        cost: 24,
        loreName: '§eProtect from Magic',
        name: '%prayer.protect_from_magic',
        description: '%prayer.protect_from_magic.description',
        texture: 'textures/ui/prayers/protect_from_magic_1_',
        relatedPrayerIds: [13, 14],
        effect: protectFromMagic,
        amplifier: 0,
        particleColor: { r: 0.59, g: 0.21, b: 0.26 }
    },
    {
        id: 13,
        levelRequirement: 37,
        cost: 24,
        loreName: '§eProtect from Ranged',
        name: '%prayer.protect_from_ranged',
        description: '%prayer.protect_from_ranged.description',
        texture: 'textures/ui/prayers/protect_from_ranged_1_',
        relatedPrayerIds: [12, 14],
        effect: protectFromRanged,
        amplifier: 0,
        particleColor: { r: 0.38, g: 0.71, b: 0.37 }
    },
    {
        id: 14,
        levelRequirement: 40,
        cost: 24,
        loreName: '§eProtect from Melee',
        name: '%prayer.protect_from_melee',
        description: '%prayer.protect_from_melee.description',
        texture: 'textures/ui/prayers/protect_from_melee_1_',
        relatedPrayerIds: [12, 13],
        effect: protectFromMelee,
        amplifier: 0,
        particleColor: { r: 0.85, g: 0.89, b: 0.89 }
    },
    {
        id: 15,
        levelRequirement: 43,
        cost: 8,
        loreName: '§eJump Boost II',
        name: '%prayer.jump_boost2',
        description: '%prayer.jump_boost2.description',
        texture: 'textures/ui/prayers/jump_boost_2_',
        relatedPrayerIds: [1],
        effect: 'jump_boost',
        amplifier: 1
    },
    {
        id: 16,
        levelRequirement: 46,
        cost: 8,
        loreName: '§eSpeed II',
        name: '%prayer.speed2',
        description: '%prayer.speed2.description',
        texture: 'textures/ui/prayers/speed_2_',
        relatedPrayerIds: [2],
        effect: 'speed',
        amplifier: 1
    },
    {
        id: 17,
        levelRequirement: 49,
        cost: 8,
        loreName: '§eSuper Recover',
        name: '%prayer.super_recover2',
        description: '%prayer.super_recover2.description',
        texture: 'textures/ui/prayers/super_recover_2_',
        relatedPrayerIds: [3],
        effect: rapidRecover,
        amplifier: 2,
        particleColor: { r: 0.34, g: 0.98, b: 0.45 }
    },
    {
        id: 18,
        levelRequirement: 52,
        cost: 16,
        loreName: '§eInvisibility',
        name: '%prayer.invisibility',
        description: '%prayer.invisibility.description',
        texture: 'textures/ui/prayers/invisibility_1_',
        relatedPrayerIds: [],
        effect: 'invisibility',
        amplifier: 0
    },
    {
        id: 19,
        levelRequirement: 55,
        cost: 16,
        loreName: '§eFire Resistance',
        name: '%prayer.fire_resistance',
        description: '%prayer.fire_resistance.description',
        texture: 'textures/ui/prayers/fire_resistance_1_',
        relatedPrayerIds: [],
        effect: 'fire_resistance',
        amplifier: 0
    },
    {
        id: 20,
        levelRequirement: 58,
        cost: 16,
        loreName: '§eSuper Heal',
        name: '%prayer.super_heal2',
        description: '%prayer.super_heal2.description',
        texture: 'textures/ui/prayers/super_heal_2_',
        relatedPrayerIds: [6],
        effect: rapidHeal,
        amplifier: 2,
        particleColor: { r: 0.52, g: 0.46, b: 0.31 }
    },
    {
        id: 21,
        levelRequirement: 61,
        cost: 16,
        loreName: '§eStrength II',
        name: '%prayer.strength2',
        description: '%prayer.strength2.description',
        texture: 'textures/ui/prayers/strength_2_',
        relatedPrayerIds: [7],
        effect: 'strength',
        amplifier: 1
    },
    {
        id: 22,
        levelRequirement: 64,
        cost: 16,
        loreName: '§eRetribution',
        name: '%prayer.retribution',
        description: '%prayer.retribution.description',
        texture: 'textures/ui/prayers/retribution_1_',
        relatedPrayerIds: [],
        //effect: retribution :this gets ran from entityDie as explosions can cause this to not be played
        amplifier: 0,
        particleColor: { r: 0.69, g: 0.27, b: 0.2 }
    },
    {
        id: 23,
        levelRequirement: 67,
        cost: 16,
        loreName: '§eRedemption',
        name: '%prayer.redemption',
        description: '%prayer.redemption.description',
        texture: 'textures/ui/prayers/redemption_1_',
        relatedPrayerIds: [],
        effect: redemption,
        amplifier: 0,
        particleColor: { r: 0.45, g: 0.8, b: 0.83 }
    },
    {
        id: 24,
        levelRequirement: 70,
        cost: 16,
        loreName: '§eHaste II',
        name: '%prayer.haste2',
        description: '%prayer.haste2.description',
        texture: 'textures/ui/prayers/haste_2_',
        relatedPrayerIds: [9],
        effect: 'haste',
        amplifier: 1
    }
]

/*const prayers = [

    {
        id: 16,
        levelRequirement: 65,
        text: '%prayer.strength',
        texture: 'textures/ui/prayers/strength_2_',
        related: 5
    },
    {
        id: 17,
        levelRequirement: 69,
        text: '%prayer.resistance',
        texture: 'textures/ui/prayers/resistance_2_',
        related: 6
    },
    {
        id: 18,
        levelRequirement: 73,
        text: '%prayer.haste',
        texture: 'textures/ui/prayers/haste_1_',
        related: -1
    }
]*/

const prayerProperties = [
    "prayer_one",
    "prayer_two",
    "prayer_three"
]
async function prayerSelection(player, blockLocation, prayerBook, fullOrLocked = 0, previousSelection = false) {
    //check to see if the block has been moved or destroyed since it was interacted with, and exit if true.
    const blockAtLocation = player.dimension.getBlock(blockLocation).typeId;
    if (blockAtLocation != 'runecraft:gilded_altar' && blockAtLocation != 'runecraft:chaos_altar') return player.sendMessage(`§o§7%general.block_gone`);

    let prayerList = prayerBook.getLore();
    if(prayerList.length == 0) {
        prayerList = [
            "§7Empty Prayer Slot",
            "§7Empty Prayer Slot",
            "§7Empty Prayer Slot"
        ]
        prayerBook.setLore(prayerList);
        player.getComponent('minecraft:inventory').container.setItem(player.selectedSlotIndex, prayerBook);
    }
    const currentPrayers = prayerList.map(slot => {
        const cutOffPortion = slot.includes(`(`) ? slot.slice(0, slot.indexOf(`(`) - 3) : slot;
        return prayers.find(prayer => prayer.loreName === cutOffPortion) || {id:0};
    })
    equipPrayers(player, currentPrayers);
    const prayerCost = getTotalPrayerCost(currentPrayers);
    const prayerLevel = getPlayerScore(player, 'prayer_level');
    const spaceAvailable = isSpaceAvailable(currentPrayers);
    const form = new ActionFormData()
        .title(`%prayer.title`)
        .body(`${fullOrLocked == 1 ? (`%prayer.full\n\n`) : fullOrLocked == 2 ? (`%prayer.locked.body1 §6${prayers[previousSelection].levelRequirement}§r %prayer.locked.body2 §5${prayers[previousSelection].name}§r.\n\n`) : ''}${prayerCost > 0 ? `%prayer.currentPrayers\n` : ``}${currentPrayers[0].id == 0 ? '' : (`${currentPrayers[0].name} §7(§d${currentPrayers[0].cost}§7)\n`)}${currentPrayers[1].id == 0 ? '' : (`${currentPrayers[1].name} §7(§d${currentPrayers[1].cost}§7)\n`)}${currentPrayers[2].id == 0 ? '' : (`${currentPrayers[2].name} §7(§d${currentPrayers[2].cost}§7)\n`)}${prayerCost > 0 ? (`%prayer.totalCost ${prayerCost} §7%prayer.perSecond\n\n`) : ''}§r%prayer.body`)
    for (const prayer of prayers) {
        const textureCode = isSelected(currentPrayers, prayer.id) ? '2' : isRelated(currentPrayers, prayer.relatedPrayerIds) ? (prayerLevel >= prayer.levelRequirement) ? '1' : '4' : (prayerLevel >= prayer.levelRequirement) ? spaceAvailable ? '1' : '3' : '4';
        form.button(`${prayer.name} §7(%general.level ${prayer.levelRequirement}§7)§r\n${prayer.description}`, `${prayer.texture}${textureCode}`);
    }
    const response = await form.show(player);
    if (!response.canceled) {
        //check if the block is still in the same location
        if (blockAtLocation != 'runecraft:gilded_altar' && blockAtLocation != 'runecraft:chaos_altar') return player.sendMessage(`§o§7%general.block_gone`);

        //player selection
        const selection = response.selection;

        //checks if prayer is already selected
        const slotIn = currentPrayers.findIndex(prayer => prayer != undefined && prayer.id == prayers[selection].id);

        //checks if prayer is related to another 
        const relatedPrayer = currentPrayers.findIndex(prayer => prayer.relatedPrayerIds?.includes(prayers[selection].id));

        //clears the slot
        if (slotIn != -1) {
            prayerList[slotIn] = '§7Empty Prayer Slot';
        }

        //clears related slot, adds new prayer
        else if (relatedPrayer != -1) {
            prayerList[relatedPrayer] = prayers[selection].loreName;
        }

        //prayer list is full
        else if (!spaceAvailable) return prayerSelection(player, blockLocation, prayerBook, 1);

        //prayer is locked
        else if (prayerLevel < prayers[selection].levelRequirement) return prayerSelection(player, blockLocation, prayerBook, 2, selection);

        //equip prayer
        else {
            prayerList[prayerList.findIndex(prayer => prayer === "§7Empty Prayer Slot")] = prayers[selection].loreName  + ` §7(§3Lv§7.§6 ${prayers[selection].levelRequirement}§7)`;
        }
        const newPrayerCost = getTotalPrayerCost(prayerList.map(slot => {
            const cutOffPortion = slot.includes(`(`) ? slot.slice(0, slot.indexOf(`(`) - 3) : slot;
            return prayers.find(prayer => prayer.loreName === cutOffPortion) || {id:0};
        }));
        const costLine = `Total Prayer Cost: ${newPrayerCost}`
        prayerList = reorganizePrayers(prayerList, newPrayerCost);
        prayerBook.setLore(prayerList);
        player.getComponent('minecraft:inventory').container.setItem(player.selectedSlotIndex, prayerBook);
        await prayerSelection(player, blockLocation, prayerBook)
    }
}

//returns the total cost of all currently equipped prayers
function getTotalPrayerCost(currentPrayers) {
    return (currentPrayers.reduce((total, prayer) => total + (prayer?.cost || 0), 0));
}

//returns true if there is still space left to select Prayers (less than 3 prayers are equipped)
function isSpaceAvailable(currentPrayers) {
    //world.sendMessage(`${JSON.stringify(currentPrayers)}`)
    return currentPrayers.some(prayer => prayer.id === 0);
}

//returns true if the prayer is already equipped
function isSelected(currentPrayers, prayerId) {
    return currentPrayers.some(prayer => prayer.id == prayerId);
}

//returns true if the player has a related prayer selected
function isRelated(currentPrayers, relatedPrayers) {
    return currentPrayers.some(prayer => relatedPrayers.includes(prayer.id));
}

function reorganizePrayers(prayers, cost) {
    if(prayers.some(prayer => prayer === '§7Empty Prayer Slot') == false) return prayers;
    prayers = prayers.filter(line => !line.startsWith('Total Prayer Cost:'));
    let mainPrayers = prayers.filter(p => p !== '§7Empty Prayer Slot' && !p.startsWith('Total Prayer Cost:'));

    while (mainPrayers.length < 3) mainPrayers.push('§7Empty Prayer Slot');
    if(cost > 0) mainPrayers.push(`Total Prayer Cost: ${cost}`);
    return mainPrayers;
}
//sets the players dynamic properties for the prayers to whatever prayers are on teh prayer book.
function equipPrayers(player, prayers) {
    player.setDynamicProperty('prayer_cost', getTotalPrayerCost(prayers));
    player.setDynamicProperty('prayer_one', prayers[0].id);
    player.setDynamicProperty('prayer_two', prayers[1].id);
    player.setDynamicProperty('prayer_three', prayers[2].id);
    return;
}

function isSamePrayers(player, prayers) {
    return(player.getDynamicProperty('prayer_one') == prayers[0].id && player.getDynamicProperty('prayer_two') == prayers[1].id && player.getDynamicProperty('prayer_three') == prayers[2].id)
}
//only runs if the player has Prayers activated
export function prayersActiveMain(player) {
    const gameMode = player.getGameMode();
    const prayerPoints = player.getDynamicProperty('prayer');
    const prayerCost = player.getDynamicProperty('prayer_cost');
    if (prayerCost > prayerPoints) {
        deactivatePrayers(player, false);
    }

    ///const currentPrayers = equippedPrayerIds.map(id => prayers.find(prayer => prayer.id === id) || {id:null})

    const prayerIds = [player.getDynamicProperty('prayer_one'), player.getDynamicProperty('prayer_two'), player.getDynamicProperty('prayer_three')];
    const currentPrayers = prayers.filter(prayer => prayerIds.includes(prayer.id));
    const location = player.location;
    const particleLocation = {x: location.x - 0.4 + (Math.random() * 0.8), y: location.y + Math.random() * 0.5, z: location.z - 0.4 + (Math.random() * 0.8)}
    for (const prayer of currentPrayers) {
        const prayerEffect = prayer.effect;
        const prayerAmplifier = prayer.amplifier;
        if (typeof prayerEffect == 'string') {
            const effect = player.getEffect(prayerEffect);
            player.addEffect(prayerEffect, (effect?.duration || 1) + 1, { amplifier: prayerAmplifier, showParticles: true });
        }
        else {
            const particleConfig = new MolangVariableMap();
            const particleColor = prayer?.particleColor;
            particleConfig.setColorRGBA("variable.color", {red: particleColor?.r, green: particleColor?.g, blue:particleColor?.b, alpha: 0});
            if (prayer.effect) prayer?.effect(player, prayerAmplifier);
            if(player.__internalPrayerTimer % 5 == 0) player.dimension.spawnParticle('minecraft:mobspell_emitter', particleLocation, particleConfig);
        }
    }
    if (!player.__internalPrayerTimer) player.__internalPrayerTimer = 0;
    if (gameMode != 'creative') {
        player.__internalPrayerTimer++;
        if (player.__internalPrayerTimer >= 20) {
            player.setDynamicProperty('prayer', prayerPoints - prayerCost);
            player.__internalPrayerTimer = 0;
        }
    }
    return;
}

function rapidRecover(player, amplifier) {
    if (!player.__staminaRegenerationTimer) player.__staminaRegenerationTimer = 20;
    --player.__staminaRegenerationTimer;
    if (player.__staminaRegenerationTimer <= 0) {
        const gainAmount = 4 * amplifier;
        if (gainAmount >= 1000 - player.getDynamicProperty('stamina')) {
            player.setDynamicProperty('stamina', 1000);
        }
        else {
            player.setDynamicProperty('stamina', player.getDynamicProperty('stamina') + gainAmount);
        }
        player.__staminaRegenerationTimer = 20;
    }
    return;
}

function rapidHeal(player, amplifier) {
    player.setDynamicProperty('health_regeneration_amount', 1 + (amplifier * 1));
    return;
}

const negativeEffects = [
    'darkness',
    'mining_fatigue',
    'blindness',
    'nausea',
    'poison',
    'slowness',
    'weakness',
    'wither',
    'oozing',
    'fatal_poison',
    'infested',
    'hunger',
    'wind_charged'
]
/*
50 prayer points left
effect with 200 ticks of duration reamining

duration = 200/2 = 100 ticks
prayer = 50

50 - 100 IS NOT greater than 0, player does not have enough points to remove the full duration

add the effect, 100 - 50 = 50 ticks remaining does not make sense, we already halved the duration
fix: 200 - 100 = 100 ticks remaining

*/
function quickCure(player, undefined) {
    for (const effect of negativeEffects) {

        const playerEffect = player.getEffect(effect);
        if (!playerEffect) continue;
        const duration = playerEffect.duration / 2;
        const prayerPoints = player.getDynamicProperty('prayer');

        if (prayerPoints - duration > 0) {
            player.removeEffect(effect);
            player.setDynamicProperty('prayer', prayerPoints - duration);
        }
        else {
            player.setDynamicProperty('prayer', 0);
            const amplifier = playerEffect.amplifier;
            const actualDuration = playerEffect.duration;
            player.removeEffect(effect);
            player.addEffect(effect, actualDuration - (prayerPoints * 2), { amplifier: amplifier });
        }
    }
    return;
}

export function smite(player, damage) {
    const newPrayerAmount = player.getDynamicProperty('prayer') - (damage * 0.25);
    if(newPrayerAmount < 0) return player.setDynamicProperty('prayer', 0);
    return player.setDynamicProperty('prayer', newPrayerAmount);
}

function protectFromMagic(player, amplifier) {
    player.setProperty('runecraft:damage_reduction_prayer', 1);
    return;
}

function protectFromRanged(player, amplifier) {
    player.setProperty('runecraft:damage_reduction_prayer', 2);
    return;
}

function protectFromMelee(player, amplifier) {
    player.setProperty('runecraft:damage_reduction_prayer', 3);
    return;
}

export function retribution(player, amplifier) {
    const teamTagList = [
        "red",
        "orange",
        "yellow",
        "green",
        "blue"
    ]
    const playerTags = player.getTags();
    const matchingTag = teamTagList.find(tag => playerTags.includes(tag));
    if (player.getComponent('minecraft:health').currentValue <= 0) {
        const damage = getPlayerScore(player, 'prayer_level') / 3;
        const nearbyEntities = player.dimension.getEntities({ location: player.location, maxDistance: 6 }).filter(e => e.id != player.id || !e.hasTag(matchingTag));

        for (const entity of nearbyEntities) {
            if (!entity.hasComponent('minecraft:item') && entity.typeId != 'minecraft:xp_orb') {
                entity?.applyDamage(damage, { cause: 'magic', damagingEntity: player })
            }
        }
    }
    return;
}

function redemption(player, amplifier) {
    const healthComponent = player.getComponent('minecraft:health');
    const maxHealth = healthComponent.effectiveMax;
    const currentHealth = healthComponent.currentValue;
    if ((currentHealth / maxHealth) <= 0.2) {
        const prayerLevel = getPlayerScore(player, 'prayer_level');
        const increaseValue = (prayerLevel > 99 ? 99 : prayerLevel) / 4;
        healthComponent.setCurrentValue(currentHealth + increaseValue);
        player.setDynamicProperty('prayer', 0);
    }
    return;
}

export function deactivatePrayers(player, removeExtra) {
    player.playSound(`beacon.deactivate`);
    player.setDynamicProperty('prayers_active', false);
    if (removeExtra) {
        player.setDynamicProperty('prayer', player.getDynamicProperty('prayer') - (player.getDynamicProperty('prayer_cost') * (player.__internalPrayerTimer / 20)));
    }
    //reset these properties just in case, even if they prayers related to them aren't being modified
    player.setDynamicProperty('health_regeneration_amount', 1);
    player.setProperty('runecraft:damage_reduction_prayer', 0);
    player.__internalPrayerTimer = 0;
    player.__staminaRegenerationTimer = 0;
    return;
}