import { system, world, CustomCommandParamType, CommandPermissionLevel, CustomCommandSource } from '@minecraft/server';
import { ModalFormData, ActionFormData } from '@minecraft/server-ui';
import { getPlayerScore, setPlayerScore, resetDynamicProperties, resetScoreboards, initializePlayer, giveSkillExperience } from './scoreboardsAndProperties';
import { setPlayerNameTag } from '../main.js';
import { allSkills, checkForLevelUp } from './experience.js';

export const helpCommand = {
    name: "rc:help",
    description: "Provides information about the commands available in RuneCraft",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "%command.help.parameter_name"
        }
    ]
}

//help -> about -> all skills and their subcommands -> other commands at end
export function helpPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(7, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%helpPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%helpPage.page2`)
        }
            break;
        case 3: {
            player.sendMessage(`%helpPage.page3`);
        }
            break;
        case 4: {
            player.sendMessage(`%helpPage.page4`);
        }
            break;
        case 5: {
            player.sendMessage(`%helpPage.page5`);
            break;
        }
        case 6: {
            player.sendMessage(`%helpPage.page6`);
            break;
        }
        case 7: {
            player.sendMessage(`%helpPage.page7`);
            break;
        }
    }
}

export const aboutCommand = {
    name: "rc:about",
    description: "Provides general information about RuneCraft.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function aboutPage(source) {
    source.sourceEntity.sendMessage(`%aboutPage.page1`)
}

export const agilityInfoCommand = {
    name: "rc:agilityinfo",
    description: "Provides general information about the Agility skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function agilityInfoPage(source) {
    source.sourceEntity.sendMessage(`%agilityInfoPage.page1`)
}

export const agilityUnlockCommand = {
    name: "rc:agilityunlocks",
    description: "Provides information about Agility unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
}

export function agilityUnlockPage(source) {
    source.sourceEntity.sendMessage(`%agilityUnlockPage.page1`)
}

export const attackInfoCommand = {
    name: "rc:attackinfo",
    description: "Provides general information about the Attack skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function attackInfoPage(source) {
    source.sourceEntity.sendMessage(`%attackInfoPage.page1`)
}

export const attackUnlockCommand = {
    name: "rc:attackunlocks",
    description: "Provides information about Attack unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function attackUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%attackUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%attackUnlockPage.page2`)
        }
            break;
    }
}

export const fletchingInfoCommand = {
    name: "rc:fletchinginfo",
    description: "Provides general information about the Fletching skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function fletchingInfoPage(source) {
    source.sourceEntity.sendMessage(`%fletchingInfoPage.page1`)
}

export const fletchingUnlockCommand = {
    name: "rc:fletchingunlocks",
    description: "Provides information about Fletching unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function fletchingUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%fletchingUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%fletchingUnlockPage.page2`)
        }
            break;
    }
}

export const constitutionInfoCommand = {
    name: "rc:constitutioninfo",
    description: "Provides general information about the Constitution skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function constitutionInfoPage(source) {
    source.sourceEntity.sendMessage(`%constitutionInfoPage.page1`)
}

export const constitutionUnlockCommand = {
    name: "rc:constitutionunlocks",
    description: "Provides information about Constitution unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
}

export function constitutionUnlockPage(source) {
    source.sourceEntity.sendMessage(`%constitutionUnlockPage.page1`)
}

export const defenseInfoCommand = {
    name: "rc:defenseinfo",
    description: "Provides general information about the Defense skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function defenseInfoPage(source) {
    source.sourceEntity.sendMessage(`%defenseInfoPage.page1`)
}

export const defenseUnlockCommand = {
    name: "rc:defenseunlocks",
    description: "Provides information about defense unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function defenseUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%defenseUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%defenseUnlockPage.page2`)
        }
            break;
    }
}

export const prayerInfoCommand = {
    name: "rc:prayerinfo",
    description: "Provides general information about the Prayer skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function prayerInfoPage(source) {
    source.sourceEntity.sendMessage(`%prayerInfoPage.page1`)
}

export const prayerUnlockCommand = {
    name: "rc:prayerunlocks",
    description: "Provides information about Prayer unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function prayerUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(4, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%prayerUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%prayerUnlockPage.page2`)
        }
            break;
        case 3: {
            player.sendMessage(`%prayerUnlockPage.page3`)
        }
            break;
        case 4: {
            player.sendMessage(`%prayerUnlockPage.page4`)
        }
            break;
    }
}

export const thievingInfoCommand = {
    name: "rc:thievinginfo",
    description: "Provides general information about the Thieving skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function thievingInfoPage(source) {
    source.sourceEntity.sendMessage(`%thievingInfoPage.page1`)
}

export const thievingUnlockCommand = {
    name: "rc:thievingunlocks",
    description: "Provides information about Thieving unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function thievingUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%thievingUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%thievingUnlockPage.page2`)
        }
            break;
    }
}

export const rangedInfoCommand = {
    name: "rc:rangedinfo",
    description: "Provides general information about the Ranged skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function rangedInfoPage(source) {
    source.sourceEntity.sendMessage(`%rangedInfoPage.page1`)
}

export const rangedUnlockCommand = {
    name: "rc:rangedunlocks",
    description: "Provides information about Ranged unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
}

export function rangedUnlockPage(source) {
    source.sourceEntity.sendMessage(`%rangedUnlockPage.page1`)
}

export const miningInfoCommand = {
    name: "rc:mininginfo",
    description: "Provides general information about the Mining skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function miningInfoPage(source) {
    source.sourceEntity.sendMessage(`%miningInfoPage.page1`)
}

export const miningUnlockCommand = {
    name: "rc:miningunlocks",
    description: "Provides information about Mining unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function miningUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%miningUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%miningUnlockPage.page2`)
        }
            break;
    }
}

export const diggingInfoCommand = {
    name: "rc:digginginfo",
    description: "Provides general information about the Digging skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function diggingInfoPage(source) {
    source.sourceEntity.sendMessage(`%diggingInfoPage.page1`)
}

export const diggingUnlockCommand = {
    name: "rc:diggingunlocks",
    description: "Provides information about Digging unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function diggingUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%diggingUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%diggingUnlockPage.page2`)
        }
            break;
    }
}

export const farmingInfoCommand = {
    name: "rc:farminginfo",
    description: "Provides general information about the Farming skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function farmingInfoPage(source) {
    source.sourceEntity.sendMessage(`%farmingInfoPage.page1`)
}

export const farmingUnlockCommand = {
    name: "rc:farmingunlocks",
    description: "Provides information about Farming unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function farmingUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(3, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%farmingUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%farmingUnlockPage.page2`)
        }
            break;
        case 3: {
            player.sendMessage(`%farmingUnlockPage.page3`)
        }
            break;
    }
}

export const herbloreInfoCommand = {
    name: "rc:herbloreinfo",
    description: "Provides general information about the Herblore skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function herbloreInfoPage(source) {
    source.sourceEntity.sendMessage(`%herbloreInfoPage.page1`)
}

export const herbloreUnlockCommand = {
    name: "rc:herbloreunlocks",
    description: "Provides information about Herblore unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function herbloreUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(7, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%herbloreUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%herbloreUnlockPage.page2`)
        }
            break;
        case 3: {
            player.sendMessage(`%herbloreUnlockPage.page3`)
        }
            break;
        case 4: {
            player.sendMessage(`%herbloreUnlockPage.page4`)
        }
            break;
        case 5: {
            player.sendMessage(`%herbloreUnlockPage.page5`)
        }
            break;
        case 6: {
            player.sendMessage(`%herbloreUnlockPage.page6`)
        }
            break;
        case 7: {
            player.sendMessage(`%herbloreUnlockPage.page7`)
        }
            break;
    }
}

export const smithingInfoCommand = {
    name: "rc:smithinginfo",
    description: "Provides general information about the Smithing skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function smithingInfoPage(source) {
    source.sourceEntity.sendMessage(`%smithingInfoPage.page1`)
}

export const smithingUnlockCommand = {
    name: "rc:smithingunlocks",
    description: "Provides information about Smithing unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function smithingUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%smithingUnlockPage.page1`)
        }
        break;
        case 2: {
            player.sendMessage(`%smithingUnlockPage.page2`)
        }
        break;
    }
}

export const woodcuttingInfoCommand = {
    name: "rc:woodcuttinginfo",
    description: "Provides general information about the Wodcutting skill.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function woodcuttingInfoPage(source) {
    source.sourceEntity.sendMessage(`%woodcuttingInfoPage.page1`)
}

export const woodcuttingUnlockCommand = {
    name: "rc:woodcuttingunlocks",
    description: "Provides information about Woodcutting unlocks.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    optionalParameters: [
        {
            type: CustomCommandParamType.Integer, name: "page"
        }
    ]
}

export function woodcuttingUnlockPage(source, pageNumber = 1) {
    const player = source.sourceEntity;
    pageNumber = Math.min(2, Math.max(1, pageNumber));
    switch (pageNumber) {
        case 1: {
            player.sendMessage(`%woodcuttingUnlockPage.page1`)
        }
            break;
        case 2: {
            player.sendMessage(`%woodcuttingUnlockPage.page2`)
        }
            break;
    }
}

export const statsCommand = {
    name: "rc:stats",
    description: "Provides information and level and experience amounts for all skills.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function statsPage(source) {
    const player = source.sourceEntity;
    player.sendMessage(`§l§6STATS\n§r\uE115 \u00A7d%stats.overall.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "total_level")} ${`§7%stats.total:`} §a${getPlayerScore(player, "total_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')} §d%stats.xp 
\uE108 \u00A7d%equipmentCheck.agility:\u00A73 %stats.level§7.§6${getPlayerScore(player, "agility_level")} ${getPlayerScore(player, "agility_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_agility_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "agility_xp_r") - getPlayerScore(player, "agility_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE113 \u00A7d%equipmentCheck.attack:\u00A73 %stats.level§7.§6${getPlayerScore(player, "attack_level")} ${getPlayerScore(player, "attack_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_attack_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "attack_xp_r") - getPlayerScore(player, "attack_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE112 \u00A7d%constitution.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "const_level")} ${getPlayerScore(player, "const_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_const_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "const_xp_r") - getPlayerScore(player, "const_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10a \u00A7d%defense.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "def_level")} ${getPlayerScore(player, "def_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_def_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "def_xp_r") - getPlayerScore(player, "def_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10e \u00A7d%digging.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "digging_level")} ${getPlayerScore(player, "digging_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_digging_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "digging_xp_r") - getPlayerScore(player, "digging_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10f \u00A7d%farming.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "farming_level")} ${getPlayerScore(player, "farming_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_farming_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "farming_xp_r") - getPlayerScore(player, "farming_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE131 \u00A7d%fletching.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "fletching_level")} ${getPlayerScore(player, "fletching") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_fletching_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "fletching_xp_r") - getPlayerScore(player, "fletching_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp`)
    player.sendMessage(`\n\uE12F \u00A7d%herblore.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "herblore_level")} ${getPlayerScore(player, "herblore_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_herblore_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "herblore_xp_r") - getPlayerScore(player, "herblore_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp
\uE10c \u00A7d%mining.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "mining_level")} ${getPlayerScore(player, "mining_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_mining_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "mining_xp_r") - getPlayerScore(player, "mining_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE110 \u00A7d%prayer.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "prayer_level")} ${getPlayerScore(player, "prayer_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_prayer_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "prayer_xp_r") - getPlayerScore(player, "prayer_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE114 \u00A7d%ranged.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "ranged_level")} ${getPlayerScore(player, "ranged_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_ranged_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "ranged_xp_r") - getPlayerScore(player, "ranged_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE130 \u00A7d%smithing.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "smithing_level")} ${getPlayerScore(player, "smithing_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_smithing_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "smithing_xp_r") - getPlayerScore(player, "smithing_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE111 \u00A7d%thieving.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "thieving_level")} ${getPlayerScore(player, "thieving_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_thieving_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "thieving_xp_r") - getPlayerScore(player, "thieving_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp 
\uE10d \u00A7d%woodcutting.name:\u00A73 %stats.level§7.§6${getPlayerScore(player, "woodcut_level")} ${getPlayerScore(player, "woodcut_level") == 120 ? `§7%stats.total:§a ${getPlayerScore(player, "tot_woodcut_xp").toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` : `§7%stats.to_next: §a${(getPlayerScore(player, "woodcutting_xp_r") - getPlayerScore(player, "woodcutting_xp_c")).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`} §d%stats.xp`)
}

export const teamJoinCommand = {
    name: "rc:teamjoin",
    description: "Joins a team to prevent taking damage from team team members.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any,
    mandatoryParameters: [
        {
            type: CustomCommandParamType.Enum, name: "rc:team"
        }
    ]
}

const joinableTeams = [
    { team: 'red', name: '%teamsMain.red', code: 0, color: '§4' },
    { team: 'orange', name: '%teamsMain.orange', code: 1, color: '§6' },
    { team: 'yellow', name: '%teamsMain.yellow', code: 2, color: '§e' },
    { team: 'green', name: '%teamsMain.green', code: 3, color: '§q' },
    { team: 'blue', name: '%teamsMain.blue', code: 4, color: '§9' }
]

function leaveTeam(player) {
    for (const entry of joinableTeams) {
        const team = entry.team;
        if (player.hasTag(team)) {
            system.run(() => {
                player.removeTag(team);
                setPlayerNameTag(player);
            })
            player.sendMessage(`§o§7%teamsMain.teamLeave ${entry.name}§7 %teamsMain.team§7.`)
        }
    }
}

export function teamJoinFunction(source, team) {
    const player = source.sourceEntity;
    const teamOption = joinableTeams.find(entry => entry.team === team);

    leaveTeam(player);
    system.run(() => {
        player.addTag(teamOption.team);
        player.setDynamicProperty('teams_option', teamOption.code);
        setPlayerNameTag(player);
    })
    player.sendMessage(`§o§7%teamsMain.teamSet ${teamOption.name}§7 %teamsMain.team§7.`);
}

export const teamLeaveCommand = {
    name: "rc:teamleave",
    description: "Leave your current team,",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function teamLeaveFunction(source) {
    leaveTeam(source.sourceEntity);
}

export const resourcesCommand = {
    name: "rc:resources",
    description: "Provides links to the Wiki, RuneCraft discord server, and my Youtube channel.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function resourcesPage(source) {
    source.sourceEntity.sendMessage(`%resources.page1`)
}

export const creditsCommand = {
    name: "rc:credits",
    description: "Provides information about users who have contributed to the development of RuneCraft.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function creditsPage(source) {
    source.sourceEntity.sendMessage(`%credits.page1`)
}

export const deathsCommand = {
    name: "rc:deaths",
    description: "Provides player death amount.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function deathsPage(source) {
    const player = source.sourceEntity;
    player.sendMessage(`%deaths.text §c${player.getDynamicProperty('deaths')}`)
}

export const toggleStatsCommand = {
    name: "rc:togglestats",
    description: "Toggles the stats display panel on the HUD.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function toggleStats(source) {
    const player = source.sourceEntity;
    if (player.getDynamicProperty('skill_interface') == 1) {
        player.sendMessage(`%commands.stats.disabled`);
        player.setDynamicProperty('skill_interface', 0);
    }
    else {
        player.sendMessage(`%commands.stats.enabled`);
        player.setDynamicProperty('skill_interface', 1);
    }
}

export const toggleExpCommand = {
    name: "rc:toggleexp",
    description: "Toggles the experience display.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function toggleExp(source) {
    const player = source.sourceEntity;
    if (player.getDynamicProperty('experience_hud_filter')) {
        player.sendMessage(`%commands.exp.enabled`);
        player.setDynamicProperty('experience_hud_filter', false);
    }
    else {
        player.sendMessage(`%commands.exp.disabled`);
        player.setDynamicProperty('experience_hud_filter', true);
    }
}

export const resetStatsCommand = {
    name: "rc:resetstats",
    description: "Resets all player stat values.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function resetStatsPage(source) {
    system.run(async () => {
        const player = source.sourceEntity;
        const resetCode = Math.round(Math.random() * 1e6);
        const form = new ModalFormData()
        form.title(`%settings.reset_skills.title`)
        form.textField(`%settings.reset_skills.question\n\n${resetCode}\n\n§c%settings.reset_skills.warning`, 'Enter Code Here');
        const response = await form.show(player)
        if (!response.canceled) {
            if (response.formValues == resetCode) {
                player.sendMessage(`§7§o%settings.reset_skills.confirm`);
                resetDynamicProperties(player);
                resetScoreboards(player);
                player.triggerEvent('runecraft:constitution_0')
            }
            else {
                player.sendMessage(`§7§o%settings.reset_skills.failed`);
            }
        }
    })
}

export const skillcapeShopCommand = {
    name: "rc:skillcapeshop",
    description: "Purchase a skillcape.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function skillcapeShopPage(source) {
    const player = source.sourceEntity;
    const shopItems = [
        ["runecraft:agility_skillcape", "textures/items/skillcapes/agi.png", "agility_level"],
        ["runecraft:attack_skillcape", "textures/items/skillcapes/ati.png", "attack_level"],
        ["runecraft:constitution_skillcape", "textures/items/skillcapes/coi.png", "const_level"],
        ["runecraft:defense_skillcape", "textures/items/skillcapes/dei.png", "def_level"],
        ["runecraft:digging_skillcape", "textures/items/skillcapes/aii.png", "digging_level"],
        ["runecraft:farming_skillcape", "textures/items/skillcapes/fai.png", "farming_level"],
        ["runecraft:herblore_skillcape", "textures/items/skillcapes/her.png", "herblore_level"],
        ["runecraft:mining_skillcape", "textures/items/skillcapes/mii.png", "mining_level"],
        ["runecraft:prayer_skillcape", "textures/items/skillcapes/pri.png", "prayer_level"],
        ["runecraft:ranged_skillcape", "textures/items/skillcapes/rai.png", "ranged_level"],
        ["runecraft:smithing_skillcape", "textures/items/skillcapes/smi.png", "smithing_level"],
        ["runecraft:thieving_skillcape", "textures/items/skillcapes/thi.png", "thieving_level"],
        ["runecraft:woodcutting_skillcape", "textures/items/skillcapes/woi.png", "woodcut_level"],
    ]

    system.run(async () => {

        let filteredMastery = [];
        const form = new ActionFormData()
            .title(`%settings.skillcapeShop`)
        for (let i = 0; i < shopItems.length; i++) {
            if (getPlayerScore(player, shopItems[i][2]) >= 99) {
                filteredMastery.push(shopItems[i][0])
                form.button(`%item.${shopItems[i][0].substring(10, shopItems[i][0].length)}`, shopItems[i][1])
            }
        }
        if (filteredMastery.length == 0) {
            player.sendMessage(`%skillcapeShop.noRequirements`)
        }
        else {
            form.body("%skillcapeShop.body\n\n%skillcapeShop.cost")
            form.button("%general.back")
            const response = await form.show(player)
            if (response.selection < filteredMastery.length) {
                const playerInventory = player.getComponent("minecraft:inventory").container
                let count = 0;
                for (let i = 0; i < playerInventory.size && count < 64; i++) {
                    //get current slot item
                    let currentItem = playerInventory.getItem(i)
                    if (currentItem) {
                        //check if current slot contains the needed currency
                        if (currentItem.typeId == "runecraft:diamond_gem") {
                            //adds the amount of emeralds to count
                            count += currentItem.amount;
                            if (count > 64) {
                                count = 64
                            }
                        }
                    }
                };
                if (count == 64) {
                    for (let i = 0; i < playerInventory.size && count != 0; i++) {
                        let currentItem = playerInventory.getItem(i)
                        if (currentItem) {
                            //TWO CASES
                            //CASE 1: 15-10 = count of 5
                            //CASE 2: 15-20 = count of -5, need to set subtractAmount to count instead
                            if (currentItem.typeId == "runecraft:diamond_gem") {
                                let subtractAmount = currentItem.amount;
                                if (subtractAmount > count) {
                                    let remainingItems = new ItemStack('runecraft:diamond_gem', (subtractAmount - count));
                                    subtractAmount = count;
                                    playerInventory.setItem(i, remainingItems)
                                }
                                else {
                                    playerInventory.setItem(i, null)
                                }
                                count -= subtractAmount
                            }
                        }
                    }
                    playerInventory.addItem(new ItemStack(filteredMastery[response.selection], 1))
                    player.sendMessage(`§7§o%skillcapeShop.confirmOne %item.${filteredMastery[response.selection].substring(10, filteredMastery[response.selection].length)}§7 %skillcapeShop.confirmTwo`)
                }
                else {
                    player.sendMessage(`§7§o%skillcapeShop.notEnoughOne §c${64 - count} §7%skillcapeShop.notEnoughTwo %item.${filteredMastery[response.selection].substring(10, filteredMastery[response.selection].length)}§7.`)
                }
            }
            else mainMenu(player);
        }
    })
}

const skills = [
    {
        id: 'agility',
        name: '%skill.agility.name',
        level: 'agility_level',
        currentExperience: 'agility_xp_c',
        requiredExperience: 'agility_xp_r',
        totalExperience: 'tot_agility_xp'
    },
    {
        id: 'attack',
        name: '%skill.attack.name',
        level: 'attack_level',
        currentExperience: 'attack_xp_c',
        requiredExperience: 'attack_xp_r',
        totalExperience: 'tot_attack_xp'
    },
    {
        id: 'defense',
        name: '%skill.defense.name',
        level: 'def_level',
        currentExperience: 'def_xp_c',
        requiredExperience: 'def_xp_r',
        totalExperience: 'tot_def_xp'
    },
    {
        id: 'ranged',
        name: '%skill.ranged.name',
        level: 'ranged_level',
        currentExperience: 'ranged_xp_c',
        requiredExperience: 'ranged_xp_r',
        totalExperience: 'tot_ranged_xp'
    },
    {
        id: 'constitution',
        name: '%skill.constitution.name',
        level: 'const_level',
        currentExperience: 'const_xp_c',
        requiredExperience: 'const_xp_r',
        totalExperience: 'tot_const_xp'
    },
    {
        id: 'herblore',
        name: '%skill.herblore.name',
        level: 'herblore_level',
        currentExperience: 'herblore_xp_c',
        requiredExperience: 'herblore_xp_r',
        totalExperience: 'tot_herblore_xp'
    },
    {
        id: 'thieving',
        name: '%skill.thieving.name',
        level: 'thieving_level',
        currentExperience: 'thieving_xp_c',
        requiredExperience: 'thieving_xp_r',
        totalExperience: 'tot_thieving_xp'
    },
    {
        id: 'mining',
        name: '%skill.mining.name',
        level: 'mining_level',
        currentExperience: 'mining_xp_c',
        requiredExperience: 'mining_xp_r',
        totalExperience: 'tot_mining_xp'
    },
    {
        id: 'farming',
        name: '%skill.farming.name',
        level: 'farming_level',
        currentExperience: 'farming_xp_c',
        requiredExperience: 'farming_xp_r',
        totalExperience: 'tot_farming_xp'
    },
    {
        id: 'digging',
        name: '%skill.digging.name',
        level: 'digging_level',
        currentExperience: 'digging_xp_c',
        requiredExperience: 'digging_xp_r',
        totalExperience: 'tot_digging_xp'
    },
    {
        id: 'woodcutting',
        name: '%skill.woodcutting.name',
        level: 'woodcut_level',
        currentExperience: 'woodcutting_xp_c',
        requiredExperience: 'woodcutting_xp_r',
        totalExperience: 'tot_woodcut_xp'
    },
    {
        id: 'prayer',
        name: '%skill.prayer.name',
        level: 'prayer_level',
        currentExperience: 'prayer_xp_c',
        requiredExperience: 'prayer_xp_r',
        totalExperience: 'tot_prayer_xp'
    },
    {
        id: 'smithing',
        name: '%skill.smithing.name',
        level: 'smithing_level',
        currentExperience: 'smithing_xp_c',
        requiredExperience: 'smithing_xp_r',
        totalExperience: 'tot_smithing_xp'
    },
    {
        id: 'fletching',
        name: '%skill.fletching.name',
        level: 'fletching_level',
        currentExperience: 'fletching_xp_c',
        requiredExperience: 'fletching_xp_r',
        totalExperience: 'tot_fletching_xp'
    }
]

export const setSkillLevelCommand = {
    name: "rc:setskilllevel",
    description: "Sets player(s) skill level by adding the amount of XP needed to reach that level.",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.GameDirectors,
    mandatoryParameters: [
        {
            type: CustomCommandParamType.PlayerSelector, name: "player"
        },
        {
            type: CustomCommandParamType.Enum, name: "rc:skills"
        },
        {
            type: CustomCommandParamType.Integer, name: "level (1-120)"
        }
    ]
}

function calculateTotalExperience(incrementAmount) {
    let totalXpToAdd = 0;
    for (let i = 1; i < (incrementAmount); i++) {
        totalXpToAdd += Math.round(0.084 * Math.pow(i, 3) + (1.5 * Math.pow(i, 2)) + (10 * i) + 500);
    }
    return totalXpToAdd;
}

//return if player is already at that level
//tell player that their skill level was changed
//tell user that they changed someones skill level
//if the user is the same as the person enacting the command, only send one of them
//check for stats that have underlying effects when leveling up (prayer, constitution) -> INITIALIZEPLAYER from scoreboards
//change property values as well
export function setSkillLevel(source, playerArray, skillName, selectedLevel) {
    selectedLevel = Math.min(120, Math.max(1, selectedLevel));
    const player = source.sourceEntity;
    const selectedSkill = allSkills.find(entry => entry.id === skillName);
    if(!selectedSkill) return;
    const totalXpToAdd = calculateTotalExperience(selectedLevel);
    if(selectedLevel <= 0 || selectedLevel > 120) return player.sendMessage(`%setSkillLevel.page1`)
    for (let i = 0; i < playerArray.length; i++) {
        const selectedPlayer = playerArray[i];
        const experienceFilter = selectedPlayer.getDynamicProperty('experience_hud_filter');
        system.run(() => {
            if(!experienceFilter) {
                const totalExp = getPlayerScore(selectedPlayer, selectedSkill.totalExperience)
                if(totalExp > 0) selectedPlayer.sendMessage(`\uE1FD§o§7-§c${totalExp} ${selectedSkill.glyph} §r%general.xp`);
                if(totalXpToAdd > 0) selectedPlayer.sendMessage(`\uE1FD§o§7+§a${totalXpToAdd} ${selectedSkill.glyph} §r%general.xp`)
            }
            //decrement the values being modified
            setPlayerScore(selectedPlayer, 'total_xp', (getPlayerScore(selectedPlayer, 'total_xp') - getPlayerScore(selectedPlayer, selectedSkill.totalExperience)));
            setPlayerScore(selectedPlayer, 'total_level', (getPlayerScore(selectedPlayer, 'total_level') - getPlayerScore(selectedPlayer, selectedSkill.level)));

            //increment the values being modified
            setPlayerScore(selectedPlayer, selectedSkill.totalExperience, totalXpToAdd);
            setPlayerScore(selectedPlayer, 'total_xp', (getPlayerScore(selectedPlayer, 'total_xp') + totalXpToAdd));
            setPlayerScore(selectedPlayer, 'total_level', (getPlayerScore(selectedPlayer, 'total_level') + selectedLevel));
            setPlayerScore(selectedPlayer, selectedSkill.level, selectedLevel);
            setPlayerScore(selectedPlayer, selectedSkill.requiredExperience, Math.round(0.084 * Math.pow(selectedLevel, 3) + (1.5 * Math.pow(selectedLevel, 2)) + (10 * (selectedLevel)) + 500));
            setPlayerScore(selectedPlayer, selectedSkill.currentExperience, 0);
            setPlayerNameTag(selectedPlayer);
            initializePlayer(selectedPlayer);
            if(player.name === selectedPlayer.name) {
                player.sendMessage(`§d${selectedSkill.name} %setSkillLevel.message §6${selectedLevel}§r.`);
            }
            else {
                player.sendMessage(`§6${selectedPlayer.name} §d${selectedSkill.name} %setSkillLevel.message §6${selectedLevel}§7.`);
                selectedPlayer.sendMessage(`§d${selectedSkill.name} %setSkillLevel.message §6${selectedLevel}§7.`);
            }
        })
    }
}

//add experience, run checkForLevelUp
export const addExperienceCommand = {
    name: "rc:addexperience",
    description: "Adds experience to the selected skill for chosen player(s)",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.GameDirectors,
    mandatoryParameters: [
        {
            type: CustomCommandParamType.PlayerSelector, name: "player"
        },
        {
            type: CustomCommandParamType.Enum, name: "rc:skills"
        },
        {
            type: CustomCommandParamType.Integer, name: "experience"
        }
    ]
}

export function addExperience(source, playerArray, skillName, experienceAmount) {
    const player = source.sourceEntity;
    const selectedSkill = allSkills.find(entry => entry.id === skillName);
    if(experienceAmount <= 0) player.sendMessage(`%addExperience.page1`)
    for(let i = 0; i < playerArray.length; i++) {
        const selectedPlayer = playerArray[i];
        const experienceFilter = selectedPlayer.getDynamicProperty('experience_hud_filter');
        system.run(() => {
            if(!experienceFilter) selectedPlayer.sendMessage(`\uE1FD§o§7+§a${experienceAmount} ${selectedSkill.glyph} §r%general.xp`)
            giveSkillExperience(selectedPlayer, [selectedSkill.currentExperience, selectedSkill.totalExperience, 'total_xp'], experienceAmount);
            if(player?.name === selectedPlayer.name) player.sendMessage(`%addExperience.page2 §a${experienceAmount} §6${selectedSkill.name} %addExperience.page3`)
            else {
            player?.sendMessage(`%addExperience.page4 §a${experienceAmount} §6${selectedSkill.name} %addExperience.page5 §6${selectedPlayer.name}§7.`)
            selectedPlayer.sendMessage(`%addExperience.page2 §a${experienceAmount} §6${selectedSkill.name} %addExperience.page3`)
            }
            checkForLevelUp(selectedPlayer, [selectedSkill]);
        })
    }
}

export const toggleSkillcapeMasteryCommand = {
    name: "rc:toggleskillcapemastery",
    description: "Toggles the visual change on skillcapes when the associated skill level is at 120",
    cheatsRequired: false,
    permissionLevel: CommandPermissionLevel.Any
}

export function toggleSkillcapeMastery(source) {
    const player = source.sourceEntity;
    if(player.getDynamicProperty('show_mastery')) {
        player.setDynamicProperty('show_mastery', false);
    }
    else {
        player.setDynamicProperty('show_mastery', true);
    }
}