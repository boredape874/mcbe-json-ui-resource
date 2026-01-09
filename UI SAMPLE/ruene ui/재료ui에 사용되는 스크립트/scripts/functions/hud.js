import { EquipmentSlot, world } from "@minecraft/server";
import { getPlayerScore } from "./scoreboardsAndProperties.js";
//properties used

export function displayHud(player) {
    //player.sendMessage(`${JSON.stringify(`Hp:${player.__healthValue}HpImage:${player.__healthImage}HpEffect:${player.__healthEffect}Armor:${player.__totalArmor}ArmorImage:${player.__armorImage}Prayer:${player.__prayerValue}PrayerImage:${player.__prayerImage}PrayerActive:${player.__prayersActivated}P1:${player.__prayerOne}P2:${player.__prayerTwo}P3:${player.__prayerThree}PUnlock:${player.getDynamicProperty('prayer_unlock')}StamValue:${player.__staminaValue}StamImage:${player.__staminaImage}StamActive:${player.__staminaMode}T1:${player.getDynamicProperty('ths1')}T2:${player.getDynamicProperty('ths2')}T3:${player.getDynamicProperty('ths3')}potionCrafting:${player.__potionCrafting}BrewProgress:${addPadding(player.__brewProgress, 2)}potionsBrewed:${addPadding(player.__potionsBrewed, 3)}stats:${player.getDynamicProperty('skill_interface')}level:${addPadding(getPlayerScore(player, "total_level"), 5)}agility:${addPadding(getPlayerScore(player, "agility_level"), 3)}attack:${addPadding(getPlayerScore(player, "attack_level"), 3)}const:${addPadding(getPlayerScore(player, "const_level"), 3)}defense:${addPadding(getPlayerScore(player, "def_level"), 3)}digging:${addPadding(getPlayerScore(player, "digging_level"), 3)}farming:${addPadding(getPlayerScore(player, "farming_level"), 3)}herblore:${addPadding(getPlayerScore(player, "herblore_level"), 3)}mining:${addPadding(getPlayerScore(player, "mining_level"), 3)}prayer:${addPadding(getPlayerScore(player, "prayer_level"), 3)}ranged:${addPadding(getPlayerScore(player, "ranged_level"), 3)}thieving:${addPadding(getPlayerScore(player, "thieving_level"), 3)}woodcutting:${addPadding(getPlayerScore(player, "woodcut_level"), 3)}combat:${addPadding(player.getDynamicProperty('combat_level'), 3)}`)}`)
    player.onScreenDisplay.setTitle(`Hp:${player.__healthValue}HpImage:${player.__healthImage}HpEffect:${player.__healthEffect}Armor:${player.__totalArmor}ArmorImage:${addPadding(player.__armorImage, 2)}Prayer:${player.__prayerValue}PrayerImage:${player.__prayerImage}PrayerActive:${player.__prayersActivated}P1:${player.__prayerOne}P2:${player.__prayerTwo}P3:${player.__prayerThree}PUnlock:1StamValue:${player.__staminaValue}StamImage:${player.__staminaImage}StamActive:${player.__staminaMode}T1:${player.getDynamicProperty('ths1')}T2:${player.getDynamicProperty('ths2')}T3:${player.getDynamicProperty('ths3')}potionCrafting:${player.__craftingId ? player.__craftingId : 0}BrewProgress:${addPadding(player.__craftingProgress ? player.__craftingProgress : 0, 2)}potionsBrewed:${addPadding(player.__craftedAmount ? player.__craftedAmount : 0, 3)}stats:${player.getDynamicProperty('skill_interface')}level:${addPadding(getPlayerScore(player, "total_level"), 5)}agility:${addPadding(getPlayerScore(player, "agility_level"), 3)}attack:${addPadding(getPlayerScore(player, "attack_level"), 3)}const:${addPadding(getPlayerScore(player, "const_level"), 3)}defense:${addPadding(getPlayerScore(player, "def_level"), 3)}digging:${addPadding(getPlayerScore(player, "digging_level"), 3)}farming:${addPadding(getPlayerScore(player, "farming_level"), 3)}herblore:${addPadding(getPlayerScore(player, "herblore_level"), 3)}mining:${addPadding(getPlayerScore(player, "mining_level"), 3)}prayer:${addPadding(getPlayerScore(player, "prayer_level"), 3)}ranged:${addPadding(getPlayerScore(player, "ranged_level"), 3)}thieving:${addPadding(getPlayerScore(player, "thieving_level"), 3)}woodcutting:${addPadding(getPlayerScore(player, "woodcut_level"), 3)}combat:${addPadding(player.getDynamicProperty('combat_level'), 3)}smithing:${addPadding(getPlayerScore(player, "smithing_level"), 3)}fletch:${addPadding(getPlayerScore(player, "fletching_level"), 3)}`);
    return;
}

//player.onScreenDisplay.setTitle(`DefImg:${player.getDynamicProperty('defense_image')};DefTxt:${player.getDynamicProperty('total_defense')};StImg:${player.getDynamicProperty('stamina_image')};StTxt:${player.getDynamicProperty('stamina_text')};StSte:${player.getDynamicProperty('stamina_state')};PrayTxt:${addPadding(Math.ceil(player.getDynamicProperty('prayer') / 10), 4)};PrayImg:${player.__prayerImage};PraySte:${player.getDynamicProperty('prayers_active')};HpTxt:${player.getDynamicProperty('hp_text')};HpImg:${player.getDynamicProperty('hp_image')};HpSte:${player.getDynamicProperty('hp_effect')};PrayOne:${player.__prayerOne};PrayTwo:${player.__prayerTwo};PrayThr:${player.__prayerThree};PrayUnl:${player.getDynamicProperty('prayer_unlock')};ths1:${player.getDynamicProperty('ths1')};ths2:${player.getDynamicProperty('ths2')};ths3:${player.getDynamicProperty('ths3')};brew_progress${addPadding(player.getDynamicProperty('brew_progress'), 2)};brew_count:${addPadding(player.getDynamicProperty('potions_brewed'), 2)}
    //;stats:${player.getDynamicProperty('skill_interface')};level:${addPadding(getPlayerScore(player, "total_level"), 5)};agility:${addPadding(getPlayerScore(player, "agility_level"), 3)};attack:${addPadding(getPlayerScore(player, "attack_level"), 3)};const:${addPadding(getPlayerScore(player, "const_level"), 3)};defense:${addPadding(getPlayerScore(player, "def_level"), 3)};digging:${addPadding(getPlayerScore(player, "digging_level"), 3)};farming:${addPadding(getPlayerScore(player, "farming_level"), 3)};herblore:${addPadding(getPlayerScore(player, "herblore_level"), 3)};mining:${addPadding(getPlayerScore(player, "mining_level"), 3)};prayer:${addPadding(getPlayerScore(player, "prayer_level"), 3)};ranged:${addPadding(getPlayerScore(player, "ranged_level"), 3)};thieving:${addPadding(getPlayerScore(player, "thieving_level"), 3)};woodcutting:${addPadding(getPlayerScore(player, "woodcut_level"), 3)};combat:${addPadding(player.getDynamicProperty('combat_level'), 3)}`);
function calculateImagePercent(value) {
    let x = 0;
    if(value != 0) {
        let i = 0;
        while (i != value) {
            i += 1;
            if (i % 5 == 0) {
                x++;
            }
        }
        if (x == 0) x++;
    }
    return x;
}

export function addPadding(input, length) {
    if(input === undefined) return;
    return input.toString().padStart(length, '0');
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

export function buildHud(player, currentHealth, maxHealth, totalArmor, prayer, prayerOne, prayerTwo, prayerThree, maxPrayer, isPrayerActive, stamina) {
    //HEALTH

    player.__healthValue = currentHealth < 1 ? addPadding(Math.ceil(currentHealth), 2) : addPadding(Math.round(currentHealth), 2);
    player.__healthImage = addPadding(20 - calculateImagePercent(Math.ceil((currentHealth / maxHealth) * 100)), 2);
    player.__healthEffect = getPlayerScore(player, 'health_effect');
    //ARMOR
    player.__totalArmor = 0;
    player.__totalArmor = addPadding(totalArmor, 3);
    player.__armorImage = clamp(20 - calculateImagePercent(Math.ceil((totalArmor / 30) * 100)), 0, 20);
    //PRAYER
    if(isPrayerActive) {
        player.__prayerOne = addPadding(prayerOne + 40, 2);
        player.__prayerTwo = addPadding(prayerTwo + 40, 2);
        player.__prayerThree = addPadding(prayerThree + 40, 2);
        player.__prayersActivated = 1;
    }
    else {
        player.__prayerOne = addPadding(prayerOne, 2);
        player.__prayerTwo = addPadding(prayerTwo, 2);
        player.__prayerThree = addPadding(prayerThree, 2);
        player.__prayersActivated = 0;
    }
    player.__prayerValue = addPadding(Math.ceil(prayer / 10), 2);
    player.__prayerImage = addPadding(20 - calculateImagePercent(Math.ceil(prayer / maxPrayer * 100)), 2)

    //STAMINA
    player.isSprinting == true && player.__staminaDraining == true ? player.__staminaMode = 1 : player.__staminaMode = 0;
    player.__staminaValue = addPadding(Math.ceil((stamina / 100)), 3);
    player.__staminaImage = addPadding(20 - calculateImagePercent( Math.ceil((stamina / 100))), 2);

    displayHud(player);
    return;
}
