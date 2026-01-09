import { world, MolangVariableMap } from '@minecraft/server'
import { checkForLevelUp, attack, constitution, defense, ranged } from './experience';
import { setPlayerScore, getPlayerScore, giveSkillExperience } from './scoreboardsAndProperties';

export function calculateCombatExperience(player, hurtEntity, cause, actualDamage) {
    //make sure they are elligible to receive xp
    if (player.getGameMode() == 'Creative') return player.sendMessage(`%combat.experienceWarning`);
    //only give the player xp if they are fighting a mob
    if (hurtEntity.typeId != "minecraft:player") {
        const overallXp = Math.round(actualDamage * 7);
        const constitutionXp = Math.round(actualDamage * 3);
        const experienceFilter = player.getDynamicProperty('experience_hud_filter');

        if (cause == 'entityAttack') {
            //const meleeOption = player.getDynamicProperty('melee_option')
            giveSkillExperience(player, ['const_xp_c', 'tot_const_xp'], constitutionXp);
            giveSkillExperience(player, ['attack_xp_c', 'tot_attack_xp', 'def_xp_c', 'tot_def_xp'], overallXp / 2);
            setPlayerScore(player, 'total_xp', getPlayerScore(player, 'total_xp') + overallXp + constitutionXp);
            if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${Math.round(overallXp / 2)} §r\uE113 §o%general.xp §7+§a${Math.round(overallXp / 2)} §r\uE10A §o%general.xp §7+§a${constitutionXp} §r\uE112 §o%general.xp`)
            checkForLevelUp(player, [attack, constitution, defense]);
            /*if (meleeOption == 0) {
                giveSkillExperience(player, ['attack_xp_c', 'tot_attack_xp'], overallXp);
                if (player.getDynamicProperty('experience')) player.sendMessage(`§o§7+§a${overallXp} §r\uE113 §o%general.xp §7+§a${constitutionXp} §r\uE112 §o%general.xp`);
                checkForLevelUp(player, [attack, constitution]);
            }
            else if (meleeOption == 1) {
                giveSkillExperience(player, ['def_xp_c', 'tot_def_xp'], overallXp);
                if (player.getDynamicProperty('experience')) player.sendMessage(`§o§7+§a${overallXp} §r\uE10A §o%general.xp §7+§a${constitutionXp} §r\uE112 §o%general.xp`);
                checkForLevelUp(player, [constitution, defense]);
            }
            else {
                giveSkillExperience(player, ['attack_xp_c', 'tot_attack_xp', 'def_xp_c', 'tot_def_xp'], overallXp / 2);
                if (player.getDynamicProperty('experience')) player.sendMessage(`§o§7+§a${Math.round(overallXp / 2)} §r\uE113 §o%general.xp §7+§a${Math.round(overallXp / 2)} §r\uE10A §o%general.xp §7+§a${constitutionXp} §r\uE112 §o%general.xp`)
                checkForLevelUp(player, [attack, constitution, defense]);
            }*/
        }
        else if (cause == 'projectile') {
            giveSkillExperience(player, ['const_xp_c', 'tot_const_xp'], constitutionXp);
            giveSkillExperience(player, ['ranged_xp_c', 'tot_ranged_xp', 'def_xp_c', 'tot_def_xp'], overallXp / 2);
            setPlayerScore(player, 'total_xp', getPlayerScore(player, 'total_xp') + overallXp + constitutionXp);
            if (!experienceFilter) player.sendMessage(`\uE1FD§o§7+§a${Math.round(overallXp / 2)} §r\uE114 §o%general.xp §o§7+§a${Math.round(overallXp / 2)} §r\uE10A §o%general.xp §7+§a${constitutionXp} §r\uE112 §o%general.xp`);
            checkForLevelUp(player, [constitution, defense, ranged]);

            /*if (player.getDynamicProperty('ranged_option') == 0) {
                giveSkillExperience(player, ['ranged_xp_c', 'tot_ranged_xp'], overallXp);
                if (player.getDynamicProperty('experience')) player.sendMessage(`§o§7+§a${overallXp} §r\uE114 §o%general.xp §7+§a${constitutionXp} §r\uE112 §o%general.xp`);
                checkForLevelUp(player, [constitution, ranged]);
            }
            else {
                giveSkillExperience(player, ['ranged_xp_c', 'tot_ranged_xp', 'def_xp_c', 'tot_def_xp'], overallXp / 2);
                if (player.getDynamicProperty('experience')) player.sendMessage(`§o§7+§a${Math.round(overallXp / 2)} §r\uE114 §o%general.xp §o§7+§a${Math.round(overallXp / 2)} §r\uE10A §o%general.xp §7+§a${constitutionXp} §r\uE112 §o%general.xp`);
                checkForLevelUp(player, [constitution, defense, ranged]);
            }*/
        }
    }
}

export function hurtParticle(hurtEntity, damagingEntity, cause, health, damage, actualDamage) {

    const hurtEntityLocation = hurtEntity?.location;
    const hurtEntityDimension = hurtEntity?.dimension;
    if (hurtEntity.dimension.getBlock(hurtEntityLocation) == undefined) return;
    if (hurtEntity.typeId == "runecraft:bag_full_of_gems" || !hurtEntity.isValid) return;
    if (cause == "void") return;
    const location = ({ x: (hurtEntityLocation.x - 0.4) + Math.random() * 0.8, y: hurtEntity.getHeadLocation().y + 1.0, z: (hurtEntityLocation.z - 0.4) + Math.random() * 0.8 });

    //set particle info to move to correct UV position
    const particleConfig = new MolangVariableMap();
    particleConfig.setFloat('uv', (Math.ceil(health == 0 ? actualDamage : damage) - 1) * 24);
    if (cause == "entityAttack") {
        if (damagingEntity?.getVelocity().y < 0 && damagingEntity.typeId == 'minecraft:player') hurtEntityDimension.spawnParticle(`runecraft:crit_splat`, location, particleConfig);
        else if (actualDamage > 1 && ["zombie", "husk", "zombie_villagerV2", "zombie_pigman"].includes(hurtEntity.typeId.replace('minecraft:', ''))) hurtEntityDimension.spawnParticle(`runecraft:attack_splat`, location, particleConfig);
        else if (actualDamage > 0) hurtEntityDimension.spawnParticle(`runecraft:attack_splat`, location, particleConfig);
        else hurtEntityDimension.spawnParticle('runecraft:block_hitsplat', location);
    }
    else if (cause == "projectile") hurtEntityDimension.spawnParticle(`runecraft:ranged_splat`, location, particleConfig);
    else if (cause == "magic" || cause == "blockExplosion") hurtEntityDimension.spawnParticle(`runecraft:magic_splat`, location, particleConfig);
    else if (damage > 0) hurtEntityDimension.spawnParticle(`runecraft:generic_splat`, location, particleConfig);
    else if (damagingEntity?.typeId != "minecraft:player") hurtEntityDimension.spawnParticle('runecraft:block_hitsplat', location);
    return;
}

const vec2YSub = (a, b) => {return a.y - b.y}
export function checkForShieldParticle(player, entity, currentHealth) {
    if(!player.isSneaking) return;
    const equipment = player.getComponent("minecraft:equippable");
    const mainhand = equipment?.getEquipmentSlot(`Mainhand`)?.getItem();
    const offhand = equipment?.getEquipmentSlot(`Offhand`)?.getItem();
    if(mainhand?.typeId != 'minecraft:shield' && offhand?.typeId != 'minecraft:shield') return;
    const playerRotation = player.getRotation();
    const entityRotation = entity.getRotation();
    const YDeferent = vec2YSub(playerRotation, entityRotation)
    if(YDeferent <= 90 && YDeferent >= -90 && player.getDynamicProperty('health') != currentHealth) return;
    const location = ({ x: player.location.x, y: player.getHeadLocation().y + 1.0, z: player.location.z });
    return player.dimension.spawnParticle('runecraft:block_hitsplat', location);
}
