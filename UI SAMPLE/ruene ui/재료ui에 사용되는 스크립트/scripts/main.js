import { ItemStack, system, world, InputButton } from "@minecraft/server";
import { checkArmor, getArmor } from './functions/equipment.js';
import { buildHud } from './functions/hud.js';
import { getPlayerScore } from "./functions/scoreboardsAndProperties.js";
import { downtickEffects } from "./functions/effects.js";
import { staminaMain } from './functions/stamina.js';
import { prayersActiveMain } from "./functions/prayer.js";
import { ActionFormData } from '@minecraft/server-ui';
import './startup.js';
import './worldLoad.js';
import './playerSpawn.js';
import './entityHurt.js';
import './entityHitEntity.js';
import './playerSpawn.js';
import './itemCompleteUse.js';
import './itemStartStopUse.js';
import './entityHitBlock.js';
import './explosion.js';
import './playerInteractWithBlock.js';
import './playerInteractWithEntity.js';
import './itemUse.js';
import './playerBreakBlock.js';
import './entityDie.js';
import './entitySpawn.js';
import './entityLoad.js';
import './dataDrivenEntityTrigger.js';
import './playerSwing.js';

import { craftablePotions } from "./functions/potion_craft.js";

//main section for runnning all systems that are on an interval. Current Systems:
//HUD
//Equipment Check
//Stamina System
//Prayer Active system (WIP)
system.runInterval(() => {
    const players = world.getPlayers();
    for (const currentPlayer of players) {

        //gamemode
        const gamemode = currentPlayer.getGameMode();
        const isCreative = gamemode == 'Creative' || gamemode == 'Spectator';

        //armor
        const equippableComponent = currentPlayer.getComponent('minecraft:equippable');
        const totalArmor = equippableComponent.totalArmor;

        
        const stamina = currentPlayer.getDynamicProperty('stamina'); //stamina
        //prayer
        const prayer = currentPlayer.getDynamicProperty('prayer');
        const isPrayerActive = currentPlayer.getDynamicProperty('prayers_active');
        const prayerOne = currentPlayer.getDynamicProperty('prayer_one');
        const prayerTwo = currentPlayer.getDynamicProperty('prayer_two');
        const prayerThree = currentPlayer.getDynamicProperty('prayer_three');
        const maxPrayer = currentPlayer.getDynamicProperty('max_prayer');
        const prayerCost = currentPlayer.getDynamicProperty('prayer_cost');

        //health
        const healthComponent = currentPlayer.getComponent('minecraft:health');
        const currentHealth = healthComponent.currentValue;
        const maxHealth = healthComponent.defaultValue;

        const velocity = currentPlayer.getVelocity(); //velocity

        //world.sendMessage(`${maxHealth} ${healthComponent.defaultValue}`)
        const currentEquipment = getArmor(equippableComponent);
        checkArmor(currentPlayer, equippableComponent, currentEquipment, isCreative);
        staminaMain(currentPlayer, stamina, currentHealth, currentEquipment, velocity, isCreative);
        downtickEffects(currentPlayer, healthComponent, currentHealth, maxHealth);
        buildHud(currentPlayer, currentHealth, maxHealth, totalArmor, prayer, prayerOne, prayerTwo, prayerThree, maxPrayer, isPrayerActive, stamina);
        if (isPrayerActive) prayersActiveMain(currentPlayer, prayer, prayerOne, prayerTwo, prayerThree, prayerCost, isCreative);



        if (currentPlayer.isFalling) {
            currentPlayer.__fallDistance += 0.5;
        }
        else system.runTimeout(() => {
            currentPlayer.__fallDistance = 0;
        }, 1)
    }
}, 1)


function getHealthDisplay() {
    let minhealth = 20;
    let maxhealth = 100;

    let display = `HP: ${minhealth}/${maxhealth}`;

    // Ensure it is exactly 16 characters for consistency
    if (display.length < 16) {
        display = display.padEnd(16, 'X');
    } else if (display.length > 16) {
        display = display.slice(0, 16);
    }

    return display;
}

const allEffects = [
    {
        name: 'jump_boost',
        glyphTexture: '',

    }
]
export function setPlayerNameTag(player) {
    const colorsList = [
        "§4",
        "§6",
        "§e",
        "§q",
        "§9",
        "§7"
    ]
    /*const prayerImages = [
        ['\uE11D'],
        ['\uE11E'],
        ['\uE11F'],
        ['\uE120'],
        ['\uE121'],
        ['\uE122'],
        ['\uE123'],
        ['\uE124'],
        ['\uE125'],
        ['\uE126'],
        ['\uE127'],
        ['\uE128'],
        ['\uE129'],
        ['\uE12A'],
        ['\uE12B'],
        ['\uE12C'],
        ['\uE12D'],
        ['\uE12E']
    ]
    let prayer_1 = '';
    let prayer_2 = '';
    let prayer_3 = '';
    if (player.getDynamicProperty('prayers_active') == true) {
        prayer_1 = player.getDynamicProperty('prayer_one') == 0 ? '' : prayerImages[player.getDynamicProperty('prayer_one') - 1]
        prayer_2 = player.getDynamicProperty('prayer_two') == 0 ? '' : prayerImages[player.getDynamicProperty('prayer_two') - 1]
        prayer_3 = player.getDynamicProperty('prayer_three') == 0 ? '' : prayerImages[player.getDynamicProperty('prayer_three') - 1]
    }*/
    const attackLevel = getPlayerScore(player, "attack_level") < 99 ? `${getPlayerScore(player, "attack_level")}` : `${99}`
    const defenseLevel = getPlayerScore(player, "def_level") < 99 ? `${getPlayerScore(player, "def_level")}` : `${99}`
    const constitutionLevel = getPlayerScore(player, "const_level") < 99 ? `${getPlayerScore(player, "const_level")}` : `${99}`
    const prayerLevel = getPlayerScore(player, "prayer_level") < 99 ? `${getPlayerScore(player, "prayer_level")}` : `${99}`
    const rangedLevel = getPlayerScore(player, "ranged_level") < 99 ? `${getPlayerScore(player, "ranged_level")}` : `${99}`
    player.setDynamicProperty('combat_level', Math.round((parseInt(attackLevel) + parseInt(rangedLevel) + parseInt(defenseLevel) + parseInt(constitutionLevel) + (parseInt(prayerLevel) / 2)) / 4))
    //return `${colorsList[player.getDynamicProperty('teamsOption')]}${player.name}§r[§6${combatLevel}§r]${prayer_1}${prayer_2}${prayer_3}`
    return player.nameTag = `${colorsList[player.getDynamicProperty('teams_option')]}${player.name}§r[§6${player.getDynamicProperty('combat_level')}§r]`
}

world.afterEvents.playerSpawn.subscribe((eventData) => {
    const player = eventData.player;
    if (eventData.initialSpawn && !player.hasTag('initialSpawn')) {
        player.getComponent("minecraft:inventory").container.addItem(new ItemStack('runecraft:stat_tracker', 1));
        //player.getComponent("minecraft:inventory").container.addItem(new ItemStack('runecraft:prayer_book', 1));
        player.addTag('initialSpawn')
    };
    setPlayerNameTag(eventData.player)
})

//sorting function
function compare(a, b) {
    return b[2] - a[2]
}

function leaderboardsActive(player, scoreboardLevel, scoreboardXp, icon) {
    let leaderboardsArray = world.scoreboard.getObjective(scoreboardLevel).getParticipants();
    for (let key of playerMap.keys()) {
        world.sendMessage(`${key} ${playerMap.get(key)}`)
        world.sendMessage(`${world.scoreboard.getObjective(scoreboardLevel).getScore(key)}`)

    }     //world.sendMessage(`${playerMap.get(leaderboardsArray[0].getEntity().id)}`)
    /*for(let i = 0; i < leaderboardsArray.length; i++) {
        for(let key of playerMap.keys()) {
            if(leaderboardsArray[i].getEntity().id == playerMap.get(leaderboardsArray[key].getEntity().id)) {
                world.sendMessage(`hi`)
            }
        }
    }*/
    return;
}
//function to display scoreboard
function leaderboards(player, scoreboardLevel, scoreboardXp, icon) {
    const playerArray = world.getAllPlayers();
    let leaderboardsArray = [[]];
    for (let i = 0; i < playerArray.length; i++) {
        leaderboardsArray[i][0] = playerArray[i].name;
        leaderboardsArray[i][1] = getPlayerScore(playerArray[i], scoreboardLevel)
        leaderboardsArray[i][2] = getPlayerScore(playerArray[i], scoreboardXp)
    }
    leaderboardsArray.sort(compare);
    player.sendMessage(`§l§6${icon} %leaderboards.leaderboard ${icon}`)
    for (let i = 0; i < leaderboardsArray.length || i == 7; i++) {
        player.sendMessage(`§e§o${i + 1}§7. ${leaderboardsArray[i][0]} §3Lv§7.§6${leaderboardsArray[i][1]} §a${leaderboardsArray[i][2].toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} §dXP`)
    }
    return;
}

//function to get player scoreboards
//performs all of the custom chat commands
world.beforeEvents.chatSend.subscribe((chatEvent) => {
    let message = chatEvent.message

    if (message.startsWith('!')) {
        chatEvent.cancel = true;
        switch (message.toLowerCase()) {
            case `!test`:
                const idsArray = craftablePotions.map(entry => [entry.id, 0]);

                console.log(JSON.stringify(idsArray));

                break;
            case `!leaderboard`:
            case `!leaderboards`:
            case "!lb":
                chatEvent.sender.sendMessage(`%commands.leaderboard.disabled`)
                break;
            case "!leaderboard total":
            case "!lbtot":
                //leaderboards(chatEvent.sender, "total_level", "total_xp", `\uE115`);
                break;
            //agility leaderboard
            case "!lbag":
            case "!leaderboard agility":
                //leaderboards(chatEvent.sender, "agility_level", "tot_agility_xp", `\uE108`);
                break;
            case "!lbat":
            case "!leaderboard attack":
                //leaderboards(chatEvent.sender, "attack_level", "tot_attack_xp", `\uE113`);
                break;
            case "!lbcon":
            case "!leaderboard constitution":
                //leaderboards(chatEvent.sender, "const_level", "tot_const_xp", `\uE112`);
                break;
            case "!lbdef":
            case "!leaderboard defense":
                //leaderboards(chatEvent.sender, "def_level", "tot_def_xp", `\uE10a`);
                break;
            case "!lbdig":
            case "!leaderboard digging":
                //leaderboards(chatEvent.sender, "digging_level", "tot_digging_xp", `\uE10e`);
                break;
            case "!lbf":
            case "!leaderboard farming":
                //leaderboards(chatEvent.sender, "farming_level", "tot_farming_xp", `\uE10f`);
                break;
            case "!lbh":
            case "!leaderboard herblore":
                //leaderboards(chatEvent.sender, "herblore_level", "tot_herblore_xp", `\uE12F`);
                break;
            case "!lbm":
            case "!leaderboard mining":
                //leaderboards(chatEvent.sender, "mining_level", "tot_mining_xp", `\uE10c`);
                break;
            case "!lbp":
            case "!leaderboard prayer":
                //leaderboards(chatEvent.sender, "prayer_level", "tot_prayer_xp", `\uE110`);
                break;
            case "!lbr":
            case "!leaderboard ranged":
                //leaderboards(chatEvent.sender, "ranged_level", "tot_ranged_xp", `\uE114`);
                break;
            case "!lbt":
            case "!leaderboard thieving":
                //leaderboards(chatEvent.sender, "thieving_level", "tot_thieving_xp", `\uE111`);
                break;
            case "!lbw":
            case "!leaderboard woodcutting":
                //leaderboards(chatEvent.sender, "woodcut_level", "tot_woodcut_xp", `\uE10d`);
                break;
            //player enters in an incorrect command
            default: chatEvent.sender.sendMessage(`%commands.cannot_find`);
        }
    }
    else {


        let team = `§7`;
        if (chatEvent.sender.hasTag(`red`)) team = `§4`
        else if (chatEvent.sender.hasTag(`orange`)) team = `§6`
        else if (chatEvent.sender.hasTag(`yellow`)) team = `§e`
        else if (chatEvent.sender.hasTag(`blue`)) team = `§9`
        else if (chatEvent.sender.hasTag(`green`)) team = `§q`
        world.sendMessage(`<${team}${chatEvent.sender.name}§r> [§6${chatEvent.sender.getDynamicProperty('combat_level')}§r] ${message}`);
        chatEvent.cancel = true;
    }
})

async function removeTags(player, response) {
    const teamsArray = [
        "%teamsMain.red",
        "%teamsMain.orange",
        "%teamsMain.yellow",
        "%teamsMain.green",
        "%teamsMain.blue",
        "%teamsMain.none"

    ]
    const teamTagList = [
        "red",
        "orange",
        "yellow",
        "green",
        "blue"
    ]
    system.run(() => {
        for (let i = 0; i < teamTagList.length; i++) {
            if (player.hasTag(teamTagList[i]) && i != response) {
                player.removeTag(teamTagList[i])
                player.sendMessage(`§o§7%teamsMain.teamLeave ${teamsArray[i]}§7 %teamsMain.team§7.`);
            }
        }
        if (response == "5") {
            player.setDynamicProperty('teams_option', 5)
        }
    })
    return;
}

async function addTag(player, response) {
    const teamsArray = [
        "%teamsMain.red",
        "%teamsMain.orange",
        "%teamsMain.yellow",
        "%teamsMain.green",
        "%teamsMain.blue",
        "%teamsMain.none"

    ]
    const teamTagList = [
        "red",
        "orange",
        "yellow",
        "green",
        "blue"
    ]

    const colorsList = [
        "§4",
        "§6",
        "§e",
        "§q",
        "§9",
        "§r"
    ]
    system.run(() => {
        player.addTag(teamTagList[response]);
        player.setDynamicProperty('teams_option', response)
        setPlayerNameTag(player)
        player.sendMessage(`§o§7%teamsMain.teamSet ${teamsArray[response]}§7 %teamsMain.team§7.`);
    })
    return;
}

export async function skillPage(player) {
    player.sendMessage(`§l§6STATS\n§r\uE115 \u00A7d%stats.overall.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "total_level")} ${`§7%stats.total:`} §a${getPlayerScore(player, "total_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} §d%stats.xp 
\uE108 \u00A7d%equipmentCheck.agility:\u00A73 %stats.level§7.§6${getPlayerScore(player, "agility_level")} ${getPlayerScore(player, "agility_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_agility_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "agility_xp_r") - getPlayerScore(player, "agility_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE113 \u00A7d%equipmentCheck.attack:\u00A73 %stats.level§7.§6${getPlayerScore(player, "attack_level")} ${getPlayerScore(player, "attack_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_attack_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "attack_xp_r") - getPlayerScore(player, "attack_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE112 \u00A7d%constitution.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "const_level")} ${getPlayerScore(player, "const_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_const_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "const_xp_r") - getPlayerScore(player, "const_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10a \u00A7d%defense.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "def_level")} ${getPlayerScore(player, "def_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_def_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "def_xp_r") - getPlayerScore(player, "def_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10e \u00A7d%digging.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "digging_level")} ${getPlayerScore(player, "digging_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_digging_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "digging_xp_r") - getPlayerScore(player, "digging_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10f \u00A7d%farming.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "farming_level")} ${getPlayerScore(player, "farming_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_farming_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "farming_xp_r") - getPlayerScore(player, "farming_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE12F \u00A7d%herblore.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "herblore_level")} ${getPlayerScore(player, "herblore_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_herblore_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "herblore_xp_r") - getPlayerScore(player, "herblore_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
`)
    player.sendMessage(`\uE10c \u00A7d%mining.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "mining_level")} ${getPlayerScore(player, "mining_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_mining_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "mining_xp_r") - getPlayerScore(player, "mining_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE110 \u00A7d%prayer.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "prayer_level")} ${getPlayerScore(player, "prayer_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_prayer_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "prayer_xp_r") - getPlayerScore(player, "prayer_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE114 \u00A7d%ranged.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "ranged_level")} ${getPlayerScore(player, "ranged_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_ranged_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "ranged_xp_r") - getPlayerScore(player, "ranged_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE130 \u00A7d%smithing.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "smithing_level")} ${getPlayerScore(player, "smithing_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_smithing_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "smithing_xp_r") - getPlayerScore(player, "smithing_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE111 \u00A7d%thieving.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "thieving_level")} ${getPlayerScore(player, "thieving_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_thieving_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "thieving_xp_r") - getPlayerScore(player, "thieving_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10d \u00A7d%woodcutting.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "woodcut_level")} ${getPlayerScore(player, "woodcut_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_woodcut_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "woodcutting_xp_r") - getPlayerScore(player, "woodcutting_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp `)
    return;
}