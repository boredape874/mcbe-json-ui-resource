import { world, system } from "@minecraft/server";
import { getPlayerScore } from './scoreboardsAndProperties';
import { giveSkillExperience } from './scoreboardsAndProperties.js';
import { agility, checkForLevelUp } from "./experience.js";
/*

Purpose: 
Manage the draining and gaining of stamina at a base level. 

We use our own timers as opposed to system timers due to the inability to affect them outside of their local scope.

EXTRA:
This system is only meant to manage the basic drain and gains, not perform checks that would affect stamina from other systems. The current systems that can affect stamina outside of this are:
- Prayer
- Herblore (Stamina Potions)

*/
//Still need to implement -PRAYER, DISABLE

export function staminaMain(player, currentStamina, currentHealth, equipment, velocity, isCreative) {
    if (isCreative) return;

    if (currentHealth == 0) {
        player.__sprintTime = 0; //for agility experience, otherwise the player will get it on death
        player.setDynamicProperty('stamina', 10000);
        player.__disabledStaminaDrain = true;
    }

    if(!player.__staminaTimeout) player.__staminaTimeout = 0;
    if (!player.__staminaGainTimer) player.__staminaGainTimer = 20;

    if (player.isSprinting && !player.isGliding && !player.__staminaDraining && currentHealth > 0) {
        if (currentStamina > 0) {
            if (player.__disabledStaminaDrain == true) player.__disabledStaminaDrain = false;
            else {
                player.__staminaDraining = true;
                const staminaDrainAmount = player.getDynamicProperty('Head') == "runecraft:agility_skillcape" ? 60 : 100;
                player.__sprintTime += 8 * Math.sqrt(velocity.x ** 2 + velocity.z ** 2); //agility xp
                drainStamina(player, currentStamina, staminaDrainAmount);
                system.runTimeout(() => {
                    player.__staminaDraining = false
                }, 5);
                player.__staminaGainTimer = 20;
            }
        }
        else {
            player.getComponent("minecraft:player.hunger").setCurrentValue(0);
            player.__staminaTimeout = 60;
        }
    }
    else if (currentStamina < 10000) {
        player.__staminaGainTimer--;
        if (player.__staminaGainTimer == 0 && player.__staminaTimeout == 0) {
            player.getComponent("minecraft:player.hunger").setCurrentValue(20)
            const isMoving = MathRound(velocity.x) != 0 || MathRound(velocity.y) != 0 || MathRound(velocity.z) != 0;
            if (player.isSneaking) staminaGain(player, currentStamina, equipment, 2); //sneaking
            else if (isMoving) staminaGain(player, currentStamina, equipment, 1.5); //walking
            else staminaGain(player, currentStamina, equipment, 2.5); //standing
        }
    }

    if(player.__staminaTimeout > 0) {
        player.getComponent("minecraft:player.hunger").setCurrentValue(0);
        player.__staminaTimeout--;
    }

    //need to make sure the player is alive, need to make sure that the player does not get xp while falling for a certain time
    if (player.__sprintTime != 0 && !player.isSprinting || currentStamina == 0 || player.__fallDistance > 4.5) {

        if (player.__sprintTime >= 7) {
            const xp = Math.ceil(player.__sprintTime);
            giveSkillExperience(player, ['agility_xp_c', 'tot_agility_xp', 'total_xp'], xp);
            checkForLevelUp(player, [agility]);
            //sends a message to player to tell them xp gained if toggled
            const experienceFilter = player.getDynamicProperty('experience_hud_filter');
            if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${xp} \uE108 §r%general.xp`)
        }
        player.__sprintTime = 0;

    }
    //last time to sleep to get a full rest is at 23360
    //first time to sleep is at 12540
    //DAYTIME IS FROM 23361 -> 24000 and from 0 - 12539
    // time of day > 12540 < 23360
    if (player.isSleeping && !player.__isSleeping) {
        player.__isSleeping = true;
    }
    else if (!player.isSleeping && player.__isSleeping && world.getTimeOfDay() == 0 && currentStamina < 10000) {
        resetStamina(player);
        player.sendMessage(`%stamina.sleep`);
        player.__isSleeping = false;
    }
    else {
        player.__isSleeping = false;
    }
    return;
}



export function drainStamina(player, currentStamina, drainAmount) {
    const postDrainAmount = currentStamina - drainAmount;

    if (postDrainAmount < 0) player.setDynamicProperty('stamina', 0),player.getComponent("minecraft:player.hunger").setCurrentValue(0), player.__staminaTimeout = 60; //player.addEffect('slowness', 60, { showParticles: false, amplifier: 1 });
    else player.setDynamicProperty('stamina', postDrainAmount);
}

function staminaGain(player, currentStamina, equipment, gainMultiplier) {
    const agilityLevel = getPlayerScore(player, 'agility_level');
    const agilityLevelCalc = agilityLevel > 99 ? 99 : agilityLevel;
    let bonusStamina = 1;

    for (const currentEquipment of equipment) {
        if (currentEquipment?.item?.hasTag('runecraft:graceful')) bonusStamina += 0.2;
        if (bonusStamina == 1.8) bonusStamina = 2;
    }

    const staminaGainAmount = Math.round((gainMultiplier * bonusStamina) * (100 + (agilityLevelCalc * 2)));
    if (currentStamina + staminaGainAmount > 10000) {
        player.setDynamicProperty('stamina', 10000)
    }
    else {
        player.setDynamicProperty('stamina', currentStamina + staminaGainAmount);
    }
    player.__staminaGainTimer = 20;
    return;
}

//this is used to more closely calculate if the player is moving or not.
function MathRound(x) {
    return Math.round(x * 15) / 1000;
}

//resets stamina, done when the player:
//1. dies
//2. sleeps
export function resetStamina(player) {
    player.setDynamicProperty('stamina', 10000);
}