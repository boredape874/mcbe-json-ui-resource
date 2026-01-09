import { system, world } from "@minecraft/server";
import { getPlayerScore, setPlayerScore } from './scoreboardsAndProperties.js';
import { setPlayerNameTag } from "../main";

export function checkForLevelUp(player, skills) {
    for (const skill of skills) {
        if (getPlayerScore(player, skill.currentExperience) > getPlayerScore(player, skill.requiredExperience) && getPlayerScore(player, skill.level) < 120) levelUp(player, skill);
    }
    return;
}

//check to see if the player should have their health increase. Runs whenever the player naturally levels up constitution or loads into a world
export function checkForHealthIncrease(player, constitutionLevel) {
    let constitutionUnlockArray = constitution.unlockArray;
    for (let i = constitutionUnlockArray.length - 1; i--; i >= 0) {
        if (constitutionUnlockArray[i][0] <= constitutionLevel) {
            return player.triggerEvent(`runecraft:constitution_${i + 1}`);
        }
    }
    return;
}

//check to see if the player should have their max prayer increase. Runs whenever the player naturally levels up prayer or loads into a world
function prayerIncrease(player, prayerLevel) {
    if (prayerLevel > 99) return;
    player.setDynamicProperty('max_prayer', player.getDynamicProperty('max_prayer') + 10)
    player.setDynamicProperty('prayer', player.getDynamicProperty('prayer') + 10);
    return;
}

//0.084*(x^{3})+(1.5x^{2})+10\cdot x\ +\ 500
function levelUp(player, skill) {
    let unlockSound = false;

    //level up the until they no longer have more current xp than required
    while (getPlayerScore(player, skill.currentExperience) > getPlayerScore(player, skill.requiredExperience)) {
        setPlayerScore(player, skill.level, getPlayerScore(player, skill.level) + 1);
        setPlayerScore(player, skill.currentExperience, getPlayerScore(player, skill.currentExperience) - getPlayerScore(player, skill.requiredExperience));

        setPlayerScore(player, skill.requiredExperience, Math.round(0.084 * Math.pow((getPlayerScore(player, skill.level)), 3) + (1.5 * Math.pow((getPlayerScore(player, skill.level)), 2)) + (10 * getPlayerScore(player, skill.level)) + 500));
        setPlayerScore(player, 'total_level', getPlayerScore(player, 'total_level') + 1);
        const level = getPlayerScore(player, skill.level);

        //check to increase prayer points
        if (skill.level == 'prayer_level') prayerIncrease(player, level);

        //check to increase health
        if (skill.level == 'const_level') checkForHealthIncrease(player, level);

        if (level == 99) world.sendMessage(`${skill.broadcast99}`);
        if (level == 120) world.sendMessage(`${skill.broadcast120}`);
        //check unlock array, if it exists, we send a message with the unlock. If not, we send a generic message. I AM NOT CURRENTLY CHECKING FOR ADDITIONAL REQUIREMENTS, WILL NEED TO DO WHEN I GET TO COMBAT SECTION
        const unlockArray = skill.unlockArray;
        for (let i = 0; i < unlockArray.length; i++) {
            //only handles 2 requirements
            if (unlockArray[i][0] == 'special') {
                if (unlockArray[i][1] == level && getPlayerScore(player, unlockArray[i][4]) >= unlockArray[i][3]) {
                    player.sendMessage(`\uE1FF${skill.texture};${skill.glyph} %${skill.genericUnlock} §6${level}§7!\n${unlockArray[i][5]}`);
                }
            }
            else if (unlockArray[i][0] == level) {
                player.sendMessage(`\uE1FF${skill.texture};${skill.glyph} %${skill.genericUnlock} §6${level}§7!\n${unlockArray[i][1]}`);
                unlockSound = true;
                break;
            }
            if (i == unlockArray.length - 1) player.sendMessage(`\uE1FF${skill.texture};${skill.glyph} %${skill.genericUnlock} §6${level}§7!`);
        }
    }

    //play sound depending on whether the player unlocked something or not
    unlockSound ? player.playSound(skill.unlockSound) : player.playSound(skill.levelUpSound);
    //set property value to scoreboard
    player.setProperty(skill.propertyLevel, getPlayerScore(player, skill.level));

    setPlayerNameTag(player);


    return;
}

export const fletching = {
    id: 'fletching',
    name: '%skill.fletching.name',
    level: 'fletching_level',
    propertyLevel: 'runecraft:fletching_level',
    currentExperience: 'fletching_xp_c',
    requiredExperience: 'fletching_xp_r',
    totalExperience: 'tot_fletching_xp',
    genericUnlock: 'fletching.levelUpGeneric',
    levelUpSound: 'fletching.level.up',
    unlockSound: 'fletching.level.up.unlock',
    broadcoast99: '%fletching.broadcast99',
    broadcoast120: '%fletching.broadcast120',
    glyph: '\uE131',
    texture: 'ui/fletching_icon',
    unlockArray: [
        [99, "%fletching.level99"],
        [120, "%fletching.level120"]
    ]
}

export const agility = {
    id: 'agility',
    name: '%skill.agility.name',
    level: 'agility_level',
    propertyLevel: 'runecraft:agility_level',
    currentExperience: 'agility_xp_c',
    requiredExperience: 'agility_xp_r',
    totalExperience: 'tot_agility_xp',
    genericUnlock: 'agility.levelUpGeneric',
    levelUpSound: 'agility.level.up',
    unlockSound: 'agility.level.up.unlock',
    broadcoast99: '%agility.broadcast99',
    broadcoast120: '%agility.broadcast120',
    glyph: '\uE108',
    texture: 'ui/agility_icon',
    unlockArray: [
        [17, "%agility.level17"],
        [31, "%agility.level31"],
        [45, "%agility.level45"],
        [59, "%agility.level59"],
        [99, "%agility.level99"],
        [120, "%agility.level120"]
    ]
}

export const attack = {
    id: 'attack',
    name: '%skill.attack.name',
    level: 'attack_level',
    propertyLevel: 'runecraft:attack_level',
    currentExperience: 'attack_xp_c',
    requiredExperience: 'attack_xp_r',
    totalExperience: 'tot_attack_xp',
    genericUnlock: 'attack.levelUpGeneric',
    levelUpSound: 'attack.level.up',
    unlockSound: 'attack.level.up.unlock',
    broadcoast99: '%attack.broadcast99',
    broadcoast120: '%attack.broadcast120',
    glyph: '\uE113',
    texture: 'ui/attack_icon',
    unlockArray: [
        [10, "%attack.level10"],
        [15, "%attack.level15"],
        [20, "%attack.level20"],
        [25, "%attack.level25"],
        [30, "%attack.level30"],
        ['special', 30, "%attack.level30", 30, "ranged_level", '%attack.ranged.level30'],
        [40, "%attack.level40"],
        [50, "%attack.level50"],
        [99, "%attack.level99"],
        [120, "%attack.level120"]
    ]
}

export const defense = {
    id: 'defense',
    name: '%skill.defense.name',
    level: 'def_level',
    propertyLevel: 'runecraft:defense_level',
    currentExperience: 'def_xp_c',
    requiredExperience: 'def_xp_r',
    totalExperience: 'tot_def_xp',
    genericUnlock: 'defense.levelUpGeneric',
    levelUpSound: 'defense.level.up',
    unlockSound: 'defense.level.up.unlock',
    broadcoast99: '%defense.broadcast99',
    broadcoast120: '%defense.broadcast120',
    glyph: '\uE10A',
    texture: 'ui/defense_icon',
    unlockArray: [
        [10, "%defense.level10"],
        [15, "%defense.level15"],
        [20, "%defense.level20"],
        [25, "%defense.level25"],
        [30, "%defense.level30"],
        [40, "%defense.level40"],
        [50, "%defense.level50"],
        [99, "%defense.level99"],
        [120, "%defense.level120"]
    ]
}

export const ranged = {
    id: 'ranged',
    name: '%skill.ranged.name',
    level: 'ranged_level',
    propertyLevel: 'runecraft:ranged_level',
    currentExperience: 'ranged_xp_c',
    requiredExperience: 'ranged_xp_r',
    genericUnlock: 'ranged.levelUpGeneric',
    levelUpSound: 'ranged.level.up',
    unlockSound: 'ranged.level.up.unlock',
    broadcoast99: '%ranged.broadcast99',
    broadcoast120: '%ranged.broadcast120',
    glyph: '\uE114',
    texture: 'ui/ranged_icon',
    unlockArray: [
        ['special', 30, "%ranged.level30", 30, "attack_level", '%attack.ranged.level30'],
        [99, "%ranged.level99"],
        [120, "%ranged.level120"]
    ]
}

export const constitution = {
    id: 'constitution',
    name: '%skill.constitution.name',
    level: 'const_level',
    propertyLevel: 'runecraft:constitution_level',
    currentExperience: 'const_xp_c',
    requiredExperience: 'const_xp_r',
    totalExperience: 'tot_const_xp',
    genericUnlock: 'constitution.levelUpGeneric',
    levelUpSound: 'constitution.level.up',
    unlockSound: 'constitution.level.up.unlock',
    broadcoast99: '%constitution.broadcast99',
    broadcoast120: '%constitution.broadcast120',
    glyph: '\uE112',
    texture: 'ui/constitution_icon',
    unlockArray: [
        [4, "%constitution.level4"],
        [9, "%constitution.level9"],
        [14, "%constitution.level14"],
        [19, "%constitution.level19"],
        [24, "%constitution.level24"],
        [29, "%constitution.level29"],
        [34, "%constitution.level34"],
        [39, "%constitution.level39"],
        [44, "%constitution.level44"],
        [49, "%constitution.level49"],
        [54, "%constitution.level54"],
        [59, "%constitution.level59"],
        [64, "%constitution.level64"],
        [69, "%constitution.level69"],
        [74, "%constitution.level74"],
        [79, "%constitution.level79"],
        [84, "%constitution.level84"],
        [89, "%constitution.level89"],
        [94, "%constitution.level94"],
        [99, "%constitution.level99"],
        [120, "%constitution.level120"]
    ]
}

export const herblore = {
    id: 'herblore',
    name: '%skill.herblore.name',
    level: 'herblore_level',
    propertyLevel: 'runecraft:herblore_level',
    currentExperience: 'herblore_xp_c',
    requiredExperience: 'herblore_xp_r',
    totalExperience: 'tot_herblore_xp',
    genericUnlock: 'herblore.levelUpGeneric',
    levelUpSound: 'herblore.level.up',
    unlockSound: 'herblore.level.up.unlock',
    broadcoast99: '%herblore.broadcast99',
    broadcoast120: '%herblore.broadcast120',
    glyph: '\uE12F',
    texture: 'ui/herblore_icon',
    unlockArray: [
        [4, '%herblore.unlockMessage1'],
        [7, '%herblore.unlockMessage2'],
        [10, '%herblore.unlockMessage3'],
        [13, '%herblore.unlockMessage4'],
        [16, '%herblore.unlockMessage5'],
        [17, '%herblore.unlockMessage6'],
        [19, '%herblore.unlockMessage7'],
        [20, '%herblore.unlockMessage8'],
        [22, '%herblore.unlockMessage9'],
        [25, '%herblore.unlockMessage10'],
        [26, '%herblore.unlockMessage11'],
        [28, '%herblore.unlockMessage12'],
        [29, '%herblore.unlockMessage13'],
        [31, '%herblore.unlockMessage14'],
        [34, '%herblore.unlockMessage15'],
        [37, '%herblore.unlockMessage16'],
        [40, '%herblore.unlockMessage17'],
        [41, '%herblore.unlockMessage18'],
        [43, '%herblore.unlockMessage19'],
        [44, '%herblore.unlockMessage20'],
        [46, '%herblore.unlockMessage21'],
        [47, '%herblore.unlockMessage22'],
        [49, '%herblore.unlockMessage23'],
        [50, '%herblore.unlockMessage24'],
        [52, '%herblore.unlockMessage25'],
        [55, '%herblore.unlockMessage26'],
        [58, '%herblore.unlockMessage27'],
        [59, '%herblore.unlockMessage28'],
        [61, '%herblore.unlockMessage29'],
        [62, '%herblore.unlockMessage30'],
        [64, '%herblore.unlockMessage31'],
        [65, '%herblore.unlockMessage32'],
        [67, '%herblore.unlockMessage33'],
        [68, '%herblore.unlockMessage34'],
        [70, '%herblore.unlockMessage35'],
        [73, '%herblore.unlockMessage36'],
        [76, '%herblore.unlockMessage37'],
        [77, '%herblore.unlockMessage38'],
        [79, '%herblore.unlockMessage39'],
        [80, '%herblore.unlockMessage40'],
        [82, '%herblore.unlockMessage41'],
        [85, '%herblore.unlockMessage42'],
        [86, '%herblore.unlockMessage43'],
        [92, '%herblore.unlockMessage44'],
        [99, "%herblore.level99"],
        [120, "%herblore.level120"]
    ]
}

export const thieving = {
    id: 'thieving',
    name: '%skill.thieving.name',
    level: 'thieving_level',
    propertyLevel: 'runecraft:thieving_level',
    currentExperience: 'thieving_xp_c',
    requiredExperience: 'thieving_xp_r',
    totalExperience: 'tot_thieving_xp',
    genericUnlock: 'thieving.levelUpGeneric',
    levelUpSound: 'thieving.level.up',
    unlockSound: 'thieving.level.up.unlock',
    broadcoast99: '%thieving.broadcast99',
    broadcoast120: '%thieving.broadcast120',
    glyph: '\uE111',
    texture: 'ui/thieving_icon',
    unlockArray: [
        [8, "%thieving.unlockMessage1"],
        [15, "%thieving.unlockMessage2"],
        [22, "%thieving.unlockMessage3"],
        [29, "%thieving.unlockMessage4"],
        [36, "%thieving.unlockMessage5"],
        [43, "%thieving.unlockMessage6"],
        [50, "%thieving.unlockMessage7"],
        [57, "%thieving.unlockMessage8"],
        [64, "%thieving.unlockMessage9"],
        [71, "%thieving.unlockMessage10"],
        [99, "%thieving.level99"],
        [120, "%thieving.level120"]
    ]
}

export const mining = {
    id: 'mining',
    name: '%skill.mining.name',
    level: 'mining_level',
    propertyLevel: 'runecraft:mining_level',
    currentExperience: 'mining_xp_c',
    requiredExperience: 'mining_xp_r',
    totalExperience: 'tot_mining_xp',
    genericUnlock: 'mining.levelUpGeneric',
    levelUpSound: 'mining.level.up',
    unlockSound: 'mining.level.up.unlock',
    broadcoast99: '%mining.broadcast99',
    broadcoast120: '%mining.broadcast120',
    glyph: '\uE10C',
    texture: 'ui/mining_icon',
    unlockArray: [
        [10, "%mining.level10"],
        [15, "%mining.level15"],
        [20, "%mining.level20"],
        [25, "%mining.level25"],
        [30, "%mining.level30"],
        [35, "%mining.level35"],
        [40, "%mining.level40"],
        [45, "%mining.level45"],
        [50, "%mining.level50"],
        [99, "%mining.level99"],
        [120, "%mining.level120"]
    ]
}

export const farming = {
    id: 'farming',
    name: '%skill.farming.name',
    level: 'farming_level',
    propertyLevel: 'runecraft:farming_level',
    currentExperience: 'farming_xp_c',
    requiredExperience: 'farming_xp_r',
    totalExperience: 'tot_farming_xp',
    genericUnlock: 'farming.levelUpGeneric',
    levelUpSound: 'farming.level.up',
    unlockSound: 'farming.level.up.unlock',
    broadcoast99: '%farming.broadcast99',
    broadcoast120: '%farming.broadcast120',
    glyph: '\uE10F',
    texture: 'ui/farming_icon',
    unlockArray: [
        [10, "%farming.unlockMessage1"],
        [13, "%farming.unlockMessage2"],
        [15, "%farming.unlockMessage3"],
        [16, "%farming.unlockMessage4"],
        [17, "%farming.unlockMessage5"],
        [19, "%farming.unlockMessage6"],
        [20, "%farming.unlockMessage7"],
        [22, "%farming.unlockMessage8"],
        [25, "%farming.unlockMessage9"],
        [30, "%farming.unlockMessage10"],
        [40, "%farming.unlockMessage11"],
        [43, "%farming.unlockMessage12"],
        [50, "%farming.unlockMessage13"],
        [55, "%farming.unlockMessage14"],
        [58, "%farming.unlockMessage15"],
        [70, "%farming.unlockMessage16"],
        [99, "%farming.level99"],
        [120, "%farming.level120"]
    ]
}

export const digging = {
    id: 'digging',
    name: '%skill.digging.name',
    level: 'digging_level',
    propertyLevel: 'runecraft:digging_level',
    currentExperience: 'digging_xp_c',
    requiredExperience: 'digging_xp_r',
    totalExperience: 'tot_digging_xp',
    genericUnlock: 'digging.levelUpGeneric',
    levelUpSound: 'digging.level.up',
    unlockSound: 'digging.level.up.unlock',
    broadcoast99: '%digging.broadcast99',
    broadcoast120: '%digging.broadcast120',
    glyph: '\uE10E',
    texture: 'ui/digging_icon',
    unlockArray: [
        [10, "%digging.level10"],
        [15, "%digging.level15"],
        [20, "%digging.level20"],
        [25, "%digging.level25"],
        [30, "%digging.level30"],
        [40, "%digging.level40"],
        [50, "%digging.level50"],
        [99, "%digging.level99"],
        [120, "%digging.level120"]
    ]
}

export const woodcutting = {
    id: 'woodcutting',
    name: '%skill.woodcutting.name',
    level: 'woodcut_level',
    propertyLevel: 'runecraft:woodcutting_level',
    currentExperience: 'woodcutting_xp_c',
    requiredExperience: 'woodcutting_xp_r',
    totalExperience: 'tot_woodcut_xp',
    genericUnlock: 'woodcutting.levelUpGeneric',
    levelUpSound: 'woodcutting.level.up',
    unlockSound: 'woodcutting.level.up.unlock',
    broadcoast99: '%woodcutting.broadcast99',
    broadcoast120: '%woodcutting.broadcast120',
    glyph: '\uE10D',
    texture: 'ui/woodcutting_icon',
    unlockArray: [
        [10, "%woodcutting.level10"],
        [15, "%woodcutting.level15"],
        [20, "%woodcutting.level20"],
        [25, "%woodcutting.level25"],
        [30, "%woodcutting.level30"],
        [40, "%woodcutting.level40"],
        [50, "%woodcutting.level50"],
        [99, "%woodcutting.level99"],
        [120, "%woodcutting.level120"]
    ]
}

export const prayer = {
    id: 'prayer',
    name: '%skill.prayer.name',
    level: 'prayer_level',
    propertyLevel: 'runecraft:prayer_level',
    currentExperience: 'prayer_xp_c',
    requiredExperience: 'prayer_xp_r',
    totalExperience: 'tot_prayer_xp',
    genericUnlock: 'prayer.levelUpGeneric',
    levelUpSound: 'prayer.level.up',
    unlockSound: 'prayer.level.up.unlock',
    broadcoast99: '%prayer.broadcast99',
    broadcoast120: '%prayer.broadcast120',
    glyph: '\uE110',
    texture: 'ui/prayer_icon',
    unlockArray: [
        [4, "%prayer.unlockMessage1"],
        [7, "%prayer.unlockMessage2"],
        [10, "%prayer.unlockMessage3"],
        [13, "%prayer.unlockMessage4"],
        [16, "%prayer.unlockMessage5"],
        [19, "%prayer.unlockMessage6"],
        [22, "%prayer.unlockMessage7"],
        [25, "%prayer.unlockMessage8"],
        [28, "%prayer.unlockMessage9"],
        [31, "%prayer.unlockMessage10"],
        [34, "%prayer.unlockMessage11"],
        [37, "%prayer.unlockMessage12"],
        [40, "%prayer.unlockMessage13"],
        [43, "%prayer.unlockMessage14"],
        [46, "%prayer.unlockMessage15"],
        [49, "%prayer.unlockMessage16"],
        [52, "%prayer.unlockMessage17"],
        [55, "%prayer.unlockMessage18"],
        [58, "%prayer.unlockMessage19"],
        [61, "%prayer.unlockMessage20"],
        [64, "%prayer.unlockMessage21"],
        [67, "%prayer.unlockMessage22"],
        [70, "%prayer.unlockMessage23"],
        [99, "%prayer.level99"],
        [120, "%prayer.level120"]
    ]
}

export const smithing = {
    id: 'smithing',
    name: '%skill.smithing.name',
    level: 'smithing_level',
    propertyLevel: 'runecraft:smithing_level',
    currentExperience: 'smithing_xp_c',
    requiredExperience: 'smithing_xp_r',
    totalExperience: 'tot_smithing_xp',
    genericUnlock: 'smithing.levelUpGeneric',
    levelUpSound: 'smithing.level.up',
    unlockSound: 'smithing.level.up.unlock',
    broadcoast99: '%smithing.broadcast99',
    broadcoast120: '%smithing.broadcast120',
    glyph: '\uE130',
    texture: 'ui/runecraft_smithing_icon',
    unlockArray: [
        [1, "%smithing.unlockMessage1"],
        [10, "%smithing.unlockMessage2"],
        [15, "%smithing.unlockMessage3"],
        [20, "%smithing.unlockMessage4"],
        [25, "%smithing.unlockMessage5"],
        [30, "%smithing.unlockMessage6"],
        [40, "%smithing.unlockMessage7"],
        [50, "%smithing.unlockMessage8"],
        [99, "%smithing.level99"],
        [120, "%smithing.level120"]
    ]
}

export const allSkills = [
    agility,
    attack,
    defense,
    ranged,
    constitution,
    herblore,
    thieving,
    mining,
    farming,
    fletching,
    digging,
    woodcutting,
    prayer,
    smithing
] 
