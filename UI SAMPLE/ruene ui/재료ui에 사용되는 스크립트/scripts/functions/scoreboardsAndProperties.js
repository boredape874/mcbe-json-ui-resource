//CREATION OF ALL SCOREBOARDS

import { world, system } from "@minecraft/server";
import { checkForHealthIncrease } from './experience';

export function getPlayerScore(player, scoreboardValue) {
    try { return world.scoreboard.getObjective(scoreboardValue).getScore(player) }
    catch { }
}

export function setPlayerScore(player, scoreboardName, scoreboardValue) {
    try {
            world.scoreboard.getObjective(scoreboardName).setScore(player, scoreboardValue)
    }
    catch (error) {
     }
}

export function giveSkillExperience(player, skills, xp) {
    for (const skill of skills) {
        setPlayerScore(player, skill, getPlayerScore(player, skill) + xp);
    }
    return;
}

export function resetScoreboards(player) {
    for (let i = 0; i < playerScoreboardArray.length; i++) {
        setPlayerScore(player, playerScoreboardArray[i][0], playerScoreboardArray[i][1]);
    }
    for (let i = 0; i < propertiesToPropertiesArray.length; i++) {
        player.setProperty(propertiesToPropertiesArray[i][1], 1);
    }
    return;
}

export function resetDynamicProperties(player) {
    for (let i = 0; i < playerDynamicPropertiesArray.length; i++) {
        player.setDynamicProperty(playerDynamicPropertiesArray[i][0], playerDynamicPropertiesArray[i][1]);
    }
    return;
}

const playerScoreboardArray = [
    //GENERAL
    ["speed", 0],
    ["invisible", 0],
    ["health_effect", 0],
    ["total_level", 12],
    ["total_xp", 0],
    //AGILITY
    ["agility_level", 1],
    ["agility_xp_c", 0],
    ["agility_xp_r", 512],
    ["tot_agility_xp", 0],
    //THIEVING
    ["thieving_level", 1],
    ["thieving_xp_c", 0],
    ["thieving_xp_r", 512],
    ["tot_thieving_xp", 0],
    //CONST
    ["const_level", 1],
    ["const_xp_c", 0],
    ["const_xp_r", 512],
    ["tot_const_xp", 0],
    //ATTACK
    ["attack_level", 1],
    ["attack_xp_c", 0],
    ["attack_xp_r", 512],
    ["tot_attack_xp", 0],
    //DEFENSE
    ["def_level", 1],
    ["def_xp_c", 0],
    ["def_xp_r", 512],
    ["tot_def_xp", 0],
    //RANGED
    ["ranged_level", 1],
    ["ranged_xp_c", 0],
    ["ranged_xp_r", 512],
    ["tot_ranged_xp", 0],
    //WOODCUTTING
    ["woodcut_level", 1],
    ["woodcutting_xp_c", 0],
    ["woodcutting_xp_r", 512],
    ["tot_woodcut_xp", 0],
    //DIGGING
    ["digging_level", 1],
    ["digging_xp_c", 0],
    ["digging_xp_r", 512],
    ["tot_digging_xp", 0],
    //MINING
    ["mining_level", 1],
    ["mining_xp_c", 0],
    ["mining_xp_r", 512],
    ["tot_mining_xp", 0],
    //FARMING
    ["farming_level", 1],
    ["farming_xp_c", 0],
    ["farming_xp_r", 512],
    ["tot_farming_xp", 0],
    //HERBLORE
    ["herblore_level", 1],
    ["herblore_xp_c", 0],
    ["herblore_xp_r", 512],
    ["tot_herblore_xp", 0],
    //PRAYER
    ["prayer_level", 1],
    ["prayer_xp_c", 0],
    ["prayer_xp_r", 512],
    ["tot_prayer_xp", 0],
    //Smithing
    ["smithing_level", 1],
    ["smithing_xp_c", 0],
    ["smithing_xp_r", 512],
    ["tot_smithing_xp", 0],
    //Fletching
    ["fletching_level", 1],
    ["fletching_xp_c", 0],
    ["fletching_xp_r", 512],
    ["tot_fletching_xp", 0]
]

const playerDynamicPropertiesArray = [
    //GENERAL
    ["experience", true],
    ["skill_interface", 1],
    ["combat_level", 1],
    ["world_messages", 1],
    ["fuel_selected", '010011000000'],
    ['current_fuel', 0],
    ['show_mastery', true], //skillcape texture at level 120
    //used when a player is in a specific menu 
    ["potion_menu_active", false],
    ["player_making_potion", false],
    //["prayer_menu_active", false],
    //AGILITY AND STAMINA
    ["stamina", 10000],
    //THIEVING
    ["cooldown", 0],
    ["stealing", false],
    ["entity_id", 0],
    //PRAYER
    ["prayers_active", false],
    ["prayer_one", 0],
    ["prayer_two", 0],
    ["prayer_three", 0],
    ["prayer_cost", 0],
    ["prayer", 10],
    ["max_prayer", 10],
    ["prayer_unlock", 1],
    //HUD
    //brewing
    ["brew_progress", 0],
    ["potions_brewed", 0],
    ["ths1", 4], //thieving
    ["ths2", 4], //thieving
    ["ths3", 4], //thieving
    //COMBAT
    ["health", 20],
    ["team_timeout", 0],
    //DEATH COUNTER
    ["deaths", 0],
    //ARMOR - WE USE capitals so that we can utilize them to check equip slots
    ["Head", "0000"],
    ["Chest", "0000"],
    ["Legs", "0000"],
    ["Feet", "0000"],
    //MENU
    ["melee_option", 2],
    ["ranged_option", 1],
    ["teams_option", 5],
    //POTIONS
    ["size_change_duration", 0],
    ["previous_transformation", 0],
    ["transformation_duration", 0],

    //effects
    ["health_regeneration_amount", 1],
    ["size", 0],
    ["transformation", 0],

    //filters
    ["experience_hud_filter", false] //xp display hud
]

//SYSTEM TO VERIFY PLAYER STATS WHEN LOADING INTO THE WORLD
const propertiesToPropertiesArray = [
    ['agility_level', 'runecraft:agility_level', 'tot_agility_xp'],
    ['def_level', 'runecraft:defense_level', 'tot_def_xp'],
    ['const_level', 'runecraft:constitution_level', 'tot_const_xp'],
    ['prayer_level', 'runecraft:prayer_level', 'tot_prayer_xp'],
    ['herblore_level', 'runecraft:herblore_level', 'tot_herblore_xp'],
    ['farming_level', 'runecraft:farming_level', 'tot_farming_xp'],
    ['ranged_level', 'runecraft:ranged_level', 'tot_ranged_xp'],
    ['thieving_level', 'runecraft:thieving_level', 'tot_thieving_xp'],
    ['attack_level', 'runecraft:attack_level', 'tot_attack_xp'],
    ['digging_level', 'runecraft:digging_level', 'tot_digging_xp'],
    ['woodcut_level', 'runecraft:woodcutting_level', 'tot_woodcut_xp'],
    ['mining_level', 'runecraft:mining_level', 'tot_mining_xp'],
    ['smithing_level', 'runecraft:smithing_level', 'tot_smithing_xp'],
    ['fletching_level', 'runecraft:fletching_level', 'tot_fletching_xp'],
    //['total_level']
    //[total_xp]
]

//world initialize after
export function createScoreboards() {
    for (let i = 0; i < playerScoreboardArray.length; i++) {
        try {
            world.scoreboard.addObjective(`${playerScoreboardArray[i][0]}`, "")
        }
        catch { }
    }
    return;
}

export function initializePlayer(player) {
    for (let i = 0; i < playerScoreboardArray.length; i++) {
        if (getPlayerScore(player, playerScoreboardArray[i][0]) == undefined) {
            try { setPlayerScore(player, playerScoreboardArray[i][0], playerScoreboardArray[i][1]); }
            catch { }
        }
    }
    //dynamic properties
    for (let i = 0; i < playerDynamicPropertiesArray.length; i++) {
        if (player.getDynamicProperty(playerDynamicPropertiesArray[i][0]) == undefined) {
            player.setDynamicProperty(playerDynamicPropertiesArray[i][0], playerDynamicPropertiesArray[i][1])
        }
    }
    //check for dynamic properties no longer in use and delete them
    const playerIds = player.getDynamicPropertyIds();
    for (let i = 0; i < playerIds.length; i++) {
        if (!playerDynamicPropertiesArray.some(subArray => subArray.includes(playerIds[i]))) {
            player.setDynamicProperty(`${playerIds[i]}`, undefined);
        }
    }
    //stat verification
    let runningLevel = 0;
    let runningXp = 0;
    for (let i = 0; i < propertiesToPropertiesArray.length; i++) {
        player.setProperty(propertiesToPropertiesArray[i][1], getPlayerScore(player, propertiesToPropertiesArray[i][0]));
        runningLevel += getPlayerScore(player, propertiesToPropertiesArray[i][0]);
        runningXp += getPlayerScore(player, propertiesToPropertiesArray[i][2]);
    }
    player.setDynamicProperty('max_prayer', getPlayerScore(player, 'prayer_level') > 99 ? 990 : getPlayerScore(player, 'prayer_level') * 10);
    if (player.getDynamicProperty('prayer') > player.getDynamicProperty('max_prayer')) {
        player.setDynamicProperty('prayer', player.getDynamicProperty('max_prayer'));
    }
    checkForHealthIncrease(player, getPlayerScore(player, 'const_level'));
    setPlayerScore(player, 'total_level', runningLevel);
    setPlayerScore(player, 'total_xp', runningXp);
}