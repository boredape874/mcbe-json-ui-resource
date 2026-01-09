import { system, world } from '@minecraft/server';
import { calculateAgilityExperience } from './functions/agility';
import { calculateCombatExperience, hurtParticle } from './functions/combat';
import { playTransformationSound } from './functions/effects';
import { smite } from './functions/prayer';
import { checkForDamagingEntityEffects } from './functions/entityEffectsOnHit';

world.afterEvents.entityHurt.subscribe((eventData) => {
    const damageSource = eventData.damageSource;
    const damagingEntity = damageSource?.damagingEntity;
    const cause = damageSource.cause;
    const hurtEntity = eventData.hurtEntity;
    const damage = eventData.damage;
    const health = hurtEntity.getComponent('minecraft:health').currentValue;
    let actualDamage = 0;
    health == 0 ? actualDamage = Math.ceil(hurtEntity.getDynamicProperty('health')) : actualDamage = Math.ceil(damage);
    if (hurtEntity.typeId == 'minecraft:player') {

        //agility
        if (cause == 'fall' && health > 0) calculateAgilityExperience(hurtEntity, damage);

        //player is transformed
        if (hurtEntity.getProperty('runecraft:transformation') != 0) playTransformationSound(hurtEntity, [hurtEntity.getProperty('runecraft:transformation') - 1]);

        //player is fighting another player
        if (damagingEntity?.typeId == "minecraft:player") {
            damagingEntity.setDynamicProperty('team_timeout', 200);
            hurtEntity.setDynamicProperty('team_timeout', 200);

            //smite prayer
            if (hurtEntity.getDynamicProperty('prayers_active')) {
                const prayerIds = [hurtEntity.getDynamicProperty('prayer_one'), hurtEntity.getDynamicProperty('prayer_two'), hurtEntity.getDynamicProperty('prayer_three')];
                if (prayerIds.includes(11)) {
                    smite(hurtEntity, damage);
                }
            }
        }
    }

    //player is fighting any non player
    if (damagingEntity?.typeId == "minecraft:player" && !damagingEntity.__toolTimeoutActive) {
        calculateCombatExperience(damagingEntity, hurtEntity, cause, actualDamage);
        if (damagingEntity.getDynamicProperty('Head') == 'runecraft:attack_skillcape' && cause == 'entityAttack') {
            const bonusDamage = actualDamage * 0.25;
            hurtEntity.applyDamage(bonusDamage, { cause: 'entityAttack', damagingEntity: damagingEntity });
            hurtParticle(hurtEntity, damagingEntity, 'entityAttack', hurtEntity.getComponent('minecraft:health').currentValue, bonusDamage, bonusDamage);
        }
        else if (damagingEntity.getDynamicProperty('Head') == 'runecraft:ranged_skillcape' && cause == 'projectile') {
            const bonusDamage = actualDamage * 0.25;
            hurtEntity.applyDamage(bonusDamage, { damagingProjectile: damagingEntity, damagingEntity: damagingEntity });
            hurtParticle(hurtEntity, damagingEntity, 'projectile', hurtEntity.getComponent('minecraft:health').currentValue, bonusDamage, bonusDamage);
        }
    }

    //damage particle
    hurtParticle(hurtEntity, damagingEntity, cause, health, damage, actualDamage);

    //set health property to existing health value
    hurtEntity.setDynamicProperty('health', health);

    checkForDamagingEntityEffects(damagingEntity?.typeId, hurtEntity)
})