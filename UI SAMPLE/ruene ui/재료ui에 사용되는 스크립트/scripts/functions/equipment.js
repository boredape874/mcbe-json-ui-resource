import { system, EquipmentSlot } from "@minecraft/server"
import { getPlayerScore } from './scoreboardsAndProperties';

//gets list of all currently equipped items
export function getArmor(equipment) {
    return [
        {
            slot: 'Head',
            item: equipment.getEquipment(EquipmentSlot['Head'])
        },
        {
            slot: 'Chest',
            item: equipment.getEquipment(EquipmentSlot['Chest'])
        },
        {
            slot: 'Legs',
            item: equipment.getEquipment(EquipmentSlot['Legs'])
        },
        {
            slot: 'Feet',
            item: equipment.getEquipment(EquipmentSlot['Feet'])
        },
        {
            slot: 'Offhand',
            item: equipment.getEquipment(EquipmentSlot['Offhand'])
        }
    ];
}

//checks equipment for armor that player doesn't meet the requirements for and plays an equip sound when armor is equipped
export function checkArmor(player, equipment, equippedArmor, isCreative) {
    const inventory = player.getComponent('minecraft:inventory').container;
    for (const currentlyEquipped of equippedArmor) {
        const slot = currentlyEquipped.slot;
        const item = currentlyEquipped.item;
        if (!currentlyEquipped.item) {
            player.setDynamicProperty(slot, undefined);
            continue;
        }
        const itemId = item.typeId;
        const playerLocation = player.location;
        const itemInList = armorList.find((entry) => entry.id === itemId);
        if (!itemInList) {
            if(player.getDynamicProperty(slot) !== itemId) {
                player.setDynamicProperty(slot, itemId);
                if (slot != 'Offhand') player.dimension.playSound('armor.equip_leather', playerLocation);
            }
            return;
        }
        else {
            const requirements = itemInList.requirements;
            //const armorSlot = itemInList.slot;
            const armorId = itemInList.id;
            for (let i = 0; i < requirements.length; i++) {
                if (getPlayerScore(player, requirements[i][0]) < requirements[i][1] && !isCreative) {
                    const nameTag = item.nameTag;
                    nameTag == undefined ? player.sendMessage(`%item.${armorId.substring(10)} ${itemInList.warnMessage}`) : player.sendMessage(`§5${nameTag} ${itemInList.warnMessage}`);
                    player.playSound('random.pop', { pitch: 0.1 });
                    equipment.setEquipment(EquipmentSlot[slot], null);
                    if (inventory.addItem(item)) {
                        player.sendMessage(`%armor.inventoryFull`);
                        player.dimension.spawnItem(item, playerLocation);
                    }
                    return;
                }
                else if (armorId.includes('skillcape')) {
                    if(getPlayerScore(player, requirements[0][0]) == 120 && player.getDynamicProperty('show_mastery')) {
                        player.setProperty('runecraft:skillcape_mastery', true);
                    }
                    else {
                        player.setProperty('runecraft:skillcape_mastery', false);
                    }
                }
            }
            if (player.getDynamicProperty(slot) !== itemId) {
                player.setDynamicProperty(slot, itemId);
                player.dimension.playSound(itemInList.equipSound, playerLocation);
            }
        }
    }
    return;
}

//all tools other than ones used for combat
function disableTool(player) {
    return (player.addEffect('mining_fatigue', 60, { amplifier: 3, showParticles: false }))

}

//all combat tools
function disableWeapon(player) {
    return (player.addEffect('mining_fatigue', 60, { amplifier: 3, showParticles: false }), player.addEffect('weakness', 60, { amplifier: 19, showParticles: false }))
}

//need to make sure it doesn't happen several times at once. Only one instance can be active. context: if players continue to hit while this is active, it will slowly stack up.
export function checkTools(player) {
    if (player.getGameMode() == 'Creative' || player?.__toolTimeoutActive) return;
    const inventory = player.getComponent('minecraft:inventory').container;
    const item = inventory?.getItem(player.selectedSlotIndex);
    if (!item) return;
    const itemId = item.typeId;
    const itemInList = toolList.find((entry) => entry.id === itemId);
    if (!itemInList) return;
    const requirements = itemInList.requirements;
    for (let i = 0; i < requirements.length; i++) {
        if (getPlayerScore(player, requirements[i][0]) >= requirements[i][1]) return;
        itemInList.classification == 'weapon' ? disableWeapon(player) : disableTool(player);
        const nameTag = item.nameTag;
        nameTag == undefined ? player.sendMessage(`§5%item.${itemId.substring(10)} ${itemInList.warnMessage}`) : player.sendMessage(`§5${nameTag} ${itemInList.warnMessage}`);
        player.playSound('random.pop', { pitch: 0.1 });
        player.__toolTimeoutActive = true;
        system.runTimeout(() => {
            player.__toolTimeoutActive = false;
            checkTools(player);
        }, 59);
        return;
    }
}

const armorList = [
    {
        id: 'runecraft:woodcutting_skillcape',
        slot: 'Head',
        requirements: [
            ['woodcut_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.woodcutting99'
    },
    {
        id: 'runecraft:ranged_skillcape',
        slot: 'Head',
        requirements: [
            ['ranged_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.ranged99'
    },
    {
        id: 'runecraft:prayer_skillcape',
        slot: 'Head',
        requirements: [
            ['prayer_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.prayer99'
    },
    {
        id: 'runecraft:mining_skillcape',
        slot: 'Head',
        requirements: [
            ['mining_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.mining99'
    },
    {
        id: 'runecraft:farming_skillcape',
        slot: 'Head',
        requirements: [
            ['farming_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.farming99'
    },
    {
        id: 'runecraft:digging_skillcape',
        slot: 'Head',
        requirements: [
            ['digging_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.digging99'
    },
    {
        id: 'runecraft:herblore_skillcape',
        slot: 'Head',
        requirements: [
            ['herblore_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.herblore99'
    },
    {
        id: 'runecraft:constitution_skillcape',
        slot: 'Head',
        requirements: [
            ['const_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.constitution99'
    },
    {
        id: 'runecraft:attack_skillcape',
        slot: 'Head',
        requirements: [
            ['attack_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.attack99'
    },
    {
        id: 'runecraft:defense_skillcape',
        slot: 'Head',
        requirements: [
            ['def_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.defense99'
    },
    {
        id: 'runecraft:thieving_skillcape',
        slot: 'Head',
        requirements: [
            ['thieving_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.thieving99'
    },
    {
        id: 'runecraft:agility_skillcape',
        slot: 'Head',
        requirements: [
            ['agility_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.agility99'
    },
    {
        id: 'runecraft:smithing_skillcape',
        slot: 'Head',
        requirements: [
            ['smithing_level', 99]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.smithing99'
    },
    {
        id: 'runecraft:graceful_hood',
        slot: 'Head',
        requirements: [
            ['agility_level', 31]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.agility31'
    },
    {
        id: 'runecraft:graceful_top',
        slot: 'Chest',
        requirements: [
            ['agility_level', 59]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.agility59'
    },
    {
        id: 'runecraft:graceful_leggings',
        slot: 'Legs',
        requirements: [
            ['agility_level', 45]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.agility45'
    },
    {
        id: 'runecraft:graceful_boots',
        slot: 'Feet',
        requirements: [
            ['agility_level', 17]
        ],
        equipSound: 'armor.equip_leather',
        warnMessage: '%armorCheck.agility17'
    },
    {
        id: 'runecraft:leather_cap',
        slot: 'Head',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_leather'
    },
    {
        id: 'runecraft:leather_body',
        slot: 'Chest',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_leather'
    },
    {
        id: 'runecraft:leather_leggings',
        slot: 'Legs',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_leather'
    },
    {
        id: 'runecraft:leather_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_leather'
    },
    {
        id: 'runecraft:copper_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_iron'
    },
    {
        id: 'runecraft:copper_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_iron'
    },
    {
        id: 'runecraft:copper_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_iron'
    },
    {
        id: 'runecraft:copper_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 1]
        ],
        equipSound: 'armor.equip_iron'
    },
    {
        id: 'runecraft:gold_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 15]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense15'
    },
    {
        id: 'runecraft:gold_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 15]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense15'
    },
    {
        id: 'runecraft:gold_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 15]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense15'
    },
    {
        id: 'runecraft:gold_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 15]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense15'
    },
    {
        id: 'minecraft:shield',
        slot: 'Offhand',
        requirements: [
            ['def_level', 15]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense15'
    },
    {
        id: 'runecraft:black_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 25]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense25'
    },
    {
        id: 'runecraft:black_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 25]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense25'
    },
    {
        id: 'runecraft:black_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 25]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense25'
    },
    {
        id: 'runecraft:black_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 25]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense25'
    },
    {
        id: 'runecraft:iron_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 10]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense10'
    },
    {
        id: 'runecraft:iron_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 10]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense10'
    },
    {
        id: 'runecraft:iron_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 10]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense10'
    },
    {
        id: 'runecraft:iron_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 10]
        ],
        equipSound: 'armor.equip_iron',
        warnMessage: '%armorCheck.defense10'
    },
    {
        id: 'runecraft:steel_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 20]
        ],
        equipSound: 'armor.equip_diamond',
        warnMessage: '%armorCheck.defense20'
    },
    {
        id: 'runecraft:steel_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 20]
        ],
        equipSound: 'armor.equip_diamond',
        warnMessage: '%armorCheck.defense20'
    },
    {
        id: 'runecraft:steel_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 20]
        ],
        equipSound: 'armor.equip_diamond',
        warnMessage: '%armorCheck.defense20'
    },
    {
        id: 'runecraft:steel_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 20]
        ],
        equipSound: 'armor.equip_diamond',
        warnMessage: '%armorCheck.defense20'
    },
    {
        id: 'runecraft:mithril_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 30]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense30'
    },
    {
        id: 'runecraft:mithril_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 30]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense30'
    },
    {
        id: 'runecraft:mithril_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 30]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense30'
    },
    {
        id: 'runecraft:mithril_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 30]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense30'
    },
    {
        id: 'runecraft:adamant_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 40]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense40'
    },
    {
        id: 'runecraft:adamant_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 40]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense40'
    },
    {
        id: 'runecraft:adamant_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 40]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense40'
    },
    {
        id: 'runecraft:adamant_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 40]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense40'
    },
    {
        id: 'runecraft:rune_helm',
        slot: 'Head',
        requirements: [
            ['def_level', 50]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense50'
    },
    {
        id: 'runecraft:rune_platebody',
        slot: 'Chest',
        requirements: [
            ['def_level', 50]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense50'
    },
    {
        id: 'runecraft:rune_platelegs',
        slot: 'Legs',
        requirements: [
            ['def_level', 50]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense50'
    },
    {
        id: 'runecraft:rune_boots',
        slot: 'Feet',
        requirements: [
            ['def_level', 50]
        ],
        equipSound: 'armor.equip_netherite',
        warnMessage: '%armorCheck.defense50'
    }
]

const toolList = [
    {
        id: 'runecraft:iron_sword',
        classification: 'weapon',
        requirements: [
            ['attack_level', 10]
        ],
        warnMessage: '%toolCheck.attack10'
    },
    {
        id: 'runecraft:iron_spear',
        classification: 'weapon',
        requirements: [
            ['attack_level', 10]
        ],
        warnMessage: '%toolCheck.attack10'
    },
    {
        id: 'runecraft:gold_sword',
        classification: 'weapon',
        requirements: [
            ['attack_level', 15]
        ],
        warnMessage: '%toolCheck.attack15'
    },
    {
        id: 'runecraft:gold_spear',
        classification: 'weapon',
        requirements: [
            ['attack_level', 10]
        ],
        warnMessage: '%toolCheck.attack15'
    },
    {
        id: 'runecraft:black_sword',
        classification: 'weapon',
        requirements: [
            ['attack_level', 25]
        ],
        warnMessage: '%toolCheck.attack25'
    },
    {
        id: 'runecraft:black_spear',
        classification: 'weapon',
        requirements: [
            ['attack_level', 25]
        ],
        warnMessage: '%toolCheck.attack25'
    },
    {
        id: 'runecraft:steel_sword',
        classification: 'weapon',
        requirements: [
            ['attack_level', 20]
        ],
        warnMessage: '%toolCheck.attack20'
    },
    {
        id: 'runecraft:steel_spear',
        classification: 'weapon',
        requirements: [
            ['attack_level', 20]
        ],
        warnMessage: '%toolCheck.attack20'
    },
    {
        id: 'runecraft:mithril_sword',
        classification: 'weapon',
        requirements: [
            ['attack_level', 30]
        ],
        warnMessage: '%toolCheck.attack30'
    },
    {
        id: 'runecraft:mithril_spear',
        classification: 'weapon',
        requirements: [
            ['attack_level', 30]
        ],
        warnMessage: '%toolCheck.attack10'
    },
    {
        id: 'runecraft:adamant_sword',
        classification: 'weapon',
        requirements: [
            ['attack_level', 40]
        ],
        warnMessage: '%toolCheck.attack40'
    },
    {
        id: 'runecraft:adamant_spear',
        classification: 'weapon',
        requirements: [
            ['attack_level', 40]
        ],
        warnMessage: '%toolCheck.attack10'
    },
    {
        id: 'runecraft:rune_sword',
        classification: 'weapon',
        requirements: [
            ['attack_level', 50]
        ],
        warnMessage: '%toolCheck.attack50'
    },
    {
        id: 'runecraft:rune_spear',
        classification: 'weapon',
        requirements: [
            ['attack_level', 50]
        ],
        warnMessage: '%toolCheck.attack50'
    },
    {
        id: 'runecraft:iron_pickaxe',
        classification: 'tool',
        requirements: [
            ['mining_level', 10]
        ],
        warnMessage: '%toolCheck.mining10'
    },
    {
        id: 'runecraft:gold_pickaxe',
        classification: 'tool',
        requirements: [
            ['mining_level', 15]
        ],
        warnMessage: '%toolCheck.mining15'
    },
    {
        id: 'runecraft:black_pickaxe',
        classification: 'tool',
        requirements: [
            ['mining_level', 25]
        ],
        warnMessage: '%toolCheck.mining25'
    },
    {
        id: 'runecraft:steel_pickaxe',
        classification: 'tool',
        requirements: [
            ['mining_level', 20]
        ],
        warnMessage: '%toolCheck.mining20'
    },
    {
        id: 'runecraft:mithril_pickaxe',
        classification: 'tool',
        requirements: [
            ['mining_level', 30]
        ],
        warnMessage: '%toolCheck.mining30'
    },
    {
        id: 'runecraft:adamant_pickaxe',
        classification: 'tool',
        requirements: [
            ['mining_level', 40]
        ],
        warnMessage: '%toolCheck.mining40'
    },
    {
        id: 'runecraft:rune_pickaxe',
        classification: 'tool',
        requirements: [
            ['mining_level', 50]
        ],
        warnMessage: '%toolCheck.mining50'
    },
    {
        id: 'runecraft:iron_axe',
        classification: 'tool',
        requirements: [
            ['woodcut_level', 10]
        ],
        warnMessage: '%toolCheck.woodcutting10'
    },
    {
        id: 'runecraft:gold_axe',
        classification: 'tool',
        requirements: [
            ['woodcut_level', 15]
        ],
        warnMessage: '%toolCheck.woodcutting15'
    },
    {
        id: 'runecraft:black_axe',
        classification: 'tool',
        requirements: [
            ['woodcut_level', 25]
        ],
        warnMessage: '%toolCheck.woodcutting25'
    },
    {
        id: 'runecraft:steel_axe',
        classification: 'tool',
        requirements: [
            ['woodcut_level', 20]
        ],
        warnMessage: '%toolCheck.woodcutting20'
    },
    {
        id: 'runecraft:mithril_axe',
        classification: 'tool',
        requirements: [
            ['woodcut_level', 30]
        ],
        warnMessage: '%toolCheck.woodcutting30'
    },
    {
        id: 'runecraft:adamant_axe',
        classification: 'tool',
        requirements: [
            ['woodcut_level', 40]
        ],
        warnMessage: '%toolCheck.woodcutting40'
    },
    {
        id: 'runecraft:rune_axe',
        classification: 'tool',
        requirements: [
            ['woodcut_level', 50]
        ],
        warnMessage: '%toolCheck.woodcutting50'
    },
    {
        id: 'runecraft:iron_shovel',
        classification: 'tool',
        requirements: [
            ['digging_level', 10]
        ],
        warnMessage: '%toolCheck.digging10'
    },
    {
        id: 'runecraft:gold_shovel',
        classification: 'tool',
        requirements: [
            ['digging_level', 15]
        ],
        warnMessage: '%toolCheck.digging15'
    },
    {
        id: 'runecraft:black_shovel',
        classification: 'tool',
        requirements: [
            ['digging_level', 25]
        ],
        warnMessage: '%toolCheck.digging25'
    },
    {
        id: 'runecraft:steel_shovel',
        classification: 'tool',
        requirements: [
            ['digging_level', 20]
        ],
        warnMessage: '%toolCheck.digging20'
    },
    {
        id: 'runecraft:mithril_shovel',
        classification: 'tool',
        requirements: [
            ['digging_level', 30]
        ],
        warnMessage: '%toolCheck.digging30'
    },
    {
        id: 'runecraft:adamant_shovel',
        classification: 'tool',
        requirements: [
            ['digging_level', 40]
        ],
        warnMessage: '%toolCheck.digging40'
    },
    {
        id: 'runecraft:rune_shovel',
        classification: 'tool',
        requirements: [
            ['digging_level', 50]
        ],
        warnMessage: '%toolCheck.digging50'
    },
    {
        id: 'runecraft:iron_hoe',
        classification: 'tool',
        requirements: [
            ['farming_level', 10]
        ],
        warnMessage: '%toolCheck.farming10'
    },
    {
        id: 'runecraft:gold_hoe',
        classification: 'tool',
        requirements: [
            ['farming_level', 15]
        ],
        warnMessage: '%toolCheck.farming15'
    },
    {
        id: 'runecraft:black_hoe',
        classification: 'tool',
        requirements: [
            ['farming_level', 25]
        ],
        warnMessage: '%toolCheck.farming25'
    },
    {
        id: 'runecraft:steel_hoe',
        classification: 'tool',
        requirements: [
            ['farming_level', 20]
        ],
        warnMessage: '%toolCheck.farming20'
    },
    {
        id: 'runecraft:mithril_hoe',
        classification: 'tool',
        requirements: [
            ['farming_level', 30]
        ],
        warnMessage: '%toolCheck.farming30'
    },
    {
        id: 'runecraft:adamant_hoe',
        classification: 'tool',
        requirements: [
            ['farming_level', 40]
        ],
        warnMessage: '%toolCheck.farming40'
    },
    {
        id: 'runecraft:rune_hoe',
        classification: 'tool',
        requirements: [
            ['farming_level', 50]
        ],
        warnMessage: '%toolCheck.farming50'
    },
    {
        id: 'minecraft:trident',
        classification: 'weapon',
        requirements: [
            ['attack_level', 30],
            ['ranged', 30],
        ],
        warnMessage: '%toolCheck.trident'
    },
    {
        id: 'minecraft:mace',
        classification: 'weapon',
        requirements: [
            ['attack_level', 40],
        ],
        warnMessage: '%toolCheck.attack40'
    }
]