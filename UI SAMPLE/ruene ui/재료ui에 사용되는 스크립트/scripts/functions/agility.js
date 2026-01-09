import { agility, checkForLevelUp } from "./experience.js";
import { giveSkillExperience } from './scoreboardsAndProperties.js';
import { world } from "@minecraft/server";
//calculates the amount of agility experience to award the player and gives them the xp
export function calculateAgilityExperience(player, damage) {

    //if the player has not fallen
    if (player.__fallDistance == 0) return;
    //agility xp calculation
    const agilityXp = Math.ceil(Math.pow(0.95, (player.__fallDistance * damage) / 20) * ((player.__fallDistance * damage) / 0.3));

    //gives xp to all skills in array
    giveSkillExperience(player, ['agility_xp_c', 'tot_agility_xp', 'total_xp'], agilityXp);

    //sends a message to player to tell them xp gained if toggled
    const experienceFilter = player.getDynamicProperty('experience_hud_filter');
    if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${agilityXp} \uE108 §r%general.xp`)

    //checks if the player has gained enough xp to level up

    checkForLevelUp(player, [agility]);

    //if (getPlayerScore(hurtEntity, 'agility_xp_c') >= getPlayerScore(hurtEntity, 'agility_xp_r')) levelUp(hurtEntity, 'agility_level', 'agility_xp_c', 'agility_xp_r', 'agility.level', 'runecraft:agility_level', agilityUnlocksArray)
    
    //return and reset the fall distance used to calculate agility xp
    return player.__fallDistance = 0;
}