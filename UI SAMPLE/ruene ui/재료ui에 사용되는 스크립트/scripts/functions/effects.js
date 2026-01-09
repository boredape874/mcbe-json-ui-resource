import {world, MolangVariableMap, AimAssistCategory} from '@minecraft/server'

export function downtickEffects(player, healthComponent, currentHealth, maxHealth) {

    //every effect in RuneCraft
    for (const effect of effectList) {
        let duration = player?.getDynamicProperty(effect.duration);
        if(!duration || duration == 0) continue;
        //effect is already turned off
        //decrease duration by 1 tick
        duration--;
        player.setDynamicProperty(effect.duration, duration);
        const location = player.location;
        const particleConfig = new MolangVariableMap;
        const particleColor = effect?.particleColor;
        const particleLocation = {x: location.x - 0.4 + (Math.random() * 0.8), y: location.y + Math.random() * 0.5, z: location.z - 0.4 + (Math.random() * 0.8)}
        if(particleColor) {
            particleConfig.setColorRGB("variable.color", {red: particleColor?.r, green: particleColor?.g, blue:particleColor?.b});
            if(duration > 4 && duration % 5 == 0) player.dimension.spawnParticle('minecraft:mobspell_emitter', particleLocation, particleConfig);
        }
        if(effect.id == 'transformation' && player.getDynamicProperty(effect.amplifier) > 0) {
            if(Math.random() * 100 > 99.7) player.dimension.playSound(transformationSoundsArray[player.getProperty('runecraft:transformation') - 1][0], location)
        }
        //"destroy" the effect (set it's amplifier to 0 as the off state)
        if (duration == 0) {
            if(typeof effect.resetEvent == 'function') {
                effect.resetEvent(player, effect); 
            }
            else {
                player.triggerEvent(effect.resetEvent)
            };
            player.setDynamicProperty(effect.amplifier, 0);

        };
    }

    //PASIVE HEALTH REGENERATION

    //player is not at full health
    if(currentHealth != maxHealth) {
        
        //player does not have property created or it is less than 0
        if(!player.__passiveHealthRegeneration || player.__passiveHealthRegeneration < 0) player.__passiveHealthRegeneration = (player.getDynamicProperty('Head') == 'runecraft:constitution_skillcape' ? 200 : 400);
        player.__passiveHealthRegeneration -= player.getDynamicProperty('health_regeneration_amount');
        if(player.__passiveHealthRegeneration <= 0) {
            currentHealth + 1 > maxHealth ? healthComponent.setCurrentValue(maxHealth) : healthComponent.setCurrentValue(currentHealth + 1)
        }
    }

    //other times
    for(const timer of timerList) {
        let duration = player.getDynamicProperty(timer.id);
        if(!duration) continue;

        duration -= 1;
        player.setDynamicProperty(timer.id, duration);
        if(duration == 0 && timer.function) {
            timer.function(player);
        }
    }
    return;
}

const prayerProperties = [
    "prayer_one",
    "prayer_two",
    "prayer_three"
]

const prayerList = [
    {
        id: 1,
        custom: false,
        effect: 'jump_boost',
        amplifier: 0
    },
    {
        id: 4,
        custom: false,
        effect: 'speed',
        amplifier: 0
    },
    {
        id: 5,
        custom: false,
        effect: 'strength',
        amplifier: 0
    },
    {
        id: 6,
        custom: false,
        effect: 'resistance',
        amplifier: 0
    },
    {
        id: 7,
        custom: false,
        effect: 'levitation',
        amplifier: 0
    },
    {
        id: 8,
        custom: false,
        effect: 'slow_falling',
        amplifier: 0
    },
    {
        id: 9,
        custom: false,
        effect: 'water_breathing',
        amplifier: 0
    },
    {
        id: 10,
        custom: false,
        effect: 'invisibility',
        amplifier: 0
    },
    {
        id: 11,
        custom: false,
        effect: 'fire_resistance',
        amplifier: 0
    },
    {
        id: 12,
        custom: false,
        effect: 'jump_boost',
        amplifier: 1
    },
    {
        id: 15,
        custom: false,
        effect: 'speed',
        amplifier: 1
    },
    {
        id: 16,
        custom: false,
        effect: 'strength',
        amplifier: 1
    },
    {
        id: 17,
        custom: false,
        effect: 'resistance',
        amplifier: 1
    },
    {
        id: 18,
        custom: false,
        effect: 'haste',
        amplifier: 0
    }
]

//list of all custom effects
const effectList = [
    {
        id: 'size_change',
        custom: true,
        amplifier: 'size_change_amplifier',
        duration: 'size_change_duration',
        resetEvent: 'runecraft:size_0',
        particleColor: { r: 0.43, g: 0.83, b: 0.59 },

    },
    {
        id: 'transformation',
        custom: true,
        amplifier: 'transformation_amplifier',
        duration: 'transformation_duration',
        resetEvent: resetTransformation
    }
];

const timerList = [
    {
        id:'team_timeout',
        duration: 'team_change_lockout_duration'
    },
    {
        id:'thieving_cooldown',
        function: clearThieving
    }
]
const transformationSoundsArray = [
    ['mob.chicken.hurt', 'mob.chicken.say'],
    ['mob.cow.hurt', 'mob.cow.say'],
    ['mob.pig.say', 'mob.pig.say', 'mob.pig.death'],
    ['mob.fish.hurt', 'mob.fish.flop'],
    ['mob.creeper.say', 'random.fuse', 'mob.creeper.death']
]


export function playTransformationSound(player, currentTransformation) {
    return player.playSound(`${transformationSoundsArray[currentTransformation][0]}`)
}
function clearThieving(player) {
    player.__isThieving = false;
    player.setDynamicProperty(`ths1`, 4);
    player.setDynamicProperty(`ths2`, 4);
    player.setDynamicProperty(`ths3`, 4);
    return;
}

function resetTransformation(player, effect) {
    player.setDynamicProperty(effect.amplifier, 0);
        player.setDynamicProperty(effect.duration, 0);
        player.setProperty('runecraft:transformation', 0);
        player.triggerEvent('runecraft:transformation_0');
        player.dimension.spawnParticle("runecraft:transformation", { x: player.location.x, y: player.location.y, z: player.location.z }, new MolangVariableMap());
        player.playSound("poof");
    return;
}
export function resetEffects(player, isDead) {
    for(const effect of effectList) {
        if(effect.id == 'size_change') {
            
            player.triggerEvent(effect.resetEvent)
        }
        if(effect.id == 'transformation' && !isDead) {
            if(player.getDynamicProperty(effect.amplifier) == 0) return;
            player.setProperty('runecraft:transformation', 0);
            player.triggerEvent('runecraft:transformation_0');
            player.dimension.spawnParticle("runecraft:transformation", { x: player.location.x, y: player.location.y, z: player.location.z }, new MolangVariableMap());
            player.playSound("poof");
        }
        player.setDynamicProperty(effect.amplifier, 0);
        player.setDynamicProperty(effect.duration, 0);
    }
    return;
}