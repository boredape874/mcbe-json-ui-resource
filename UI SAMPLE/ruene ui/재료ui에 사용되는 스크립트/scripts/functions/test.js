const craftablePotions = [
    {
        id: 'runecraft:night_vision_potion_',
        requiredLevel: 1,
        xp: 43,
        name: '%potion.night_vision',
        description: `%potion.night_vision.description`,
        unlockedTexture: 'textures/ui/potions/night_vision_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/night_vision_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/night_vision_selected',
        tag: "night_vision",
        materials: [
            ['runecraft:visadyme', 1, `%item.visadyme`],
            ['minecraft:carrot', 1, `%item.carrot.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:darkness_potion_',
        requiredLevel: 4,
        xp: 46,
        name: '%potion.darkness',
        description: `%potion.darkness.description`,
        unlockedTexture: 'textures/ui/potions/darkness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/darkness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/darkness_selected',
        tag: "darkness",
        materials: [
            ['runecraft:visadyme', 1, `%item.visadyme`],
            ['minecraft:sculk', 1, `%item.sculk`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:blindness_potion_',
        requiredLevel: 7,
        xp: 49, 
        name: '%potion.blindness',
        description: `%potion.blindness.description`,
        unlockedTexture: 'textures/ui/potions/blindness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/blindness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/blindness_selected',
        tag: "blindness",
        materials: [
            ['runecraft:visadyme', 1, `%item.visadyme`],
            ['runecraft:shade_essence', 1, `%item.shade_essence`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:jump_boost_potion_',
        requiredLevel: 10,
        xp: 52,
        name: '%potion.jump_boost',
        description: `%potion.jump_boost.description`,
        unlockedTexture: 'textures/ui/potions/jump_boost_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/jump_boost_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/jump_boost_selected',
        tag: "jump_boost",
        materials: [
            ['runecraft:jumia', 1, `%item.jumia`],
            ['minecraft:rabbit_foot', 1, `%item.rabbit_foot.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:swiftness_potion_',
        requiredLevel: 13,
        xp: 55,
        name: '%potion.swiftness',
        description: `%potion.swiftness.description`,
        unlockedTexture: 'textures/ui/potions/swiftness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/swiftness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/swiftness_selected',
        tag: "swiftness",
        materials: [
            ['runecraft:swiftine', 1, `%item.swiftine`],
            ['minecraft:sugar', 1, `%item.sugar.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:water_breathing_potion_',
        requiredLevel: 16,
        xp: 58,
        name: '%potion.water_breathing',
        description: `%potion.water_breathing.description`,
        unlockedTexture: 'textures/ui/potions/water_breathing_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/water_breathing_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/water_breathing_selected',
        tag: "water_breathing",
        materials: [
            ['runecraft:bubblo', 1, `%item.bubblo`],
            ['minecraft:pufferfish', 1, `%item.pufferfish.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    //level 13
    {
        id: 'runecraft:enhanced_jump_boost_potion_',
        requiredLevel: 17,
        xp: 59,
        name: '%potion.enhanced_jump_boost',
        description: `%potion.enhanced_jump_boost.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_jump_boost_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_jump_boost_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_jump_boost_selected',
        tag: "enhanced_jump_boost",
        materials: [
            ['runecraft:jumia', 1, `%item.jumia`],
            ['minecraft:rabbit_foot', 1, `%item.rabbit_foot.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:slowness_potion_',
        requiredLevel: 19,
        xp: 61,
        name: '%potion.slowness',
        description: `%potion.slowness.description`,
        unlockedTexture: 'textures/ui/potions/slowness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/slowness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/slowness_selected',
        tag: "slowness",
        materials: [
            ['runecraft:slowent', 1, `%item.slowent`],
            ['minecraft:turtle_scute', 1, `%item.turtle_scute.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_swiftness_potion_',
        requiredLevel: 20,
        xp: 62,
        name: '%potion.enhanced_swiftness',
        description: `%potion.enhanced_swiftness.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_swiftness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_swiftness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_swiftness_selected',
        tag: "enhanced_swiftness",
        materials: [
            ['runecraft:swiftine', 1, `%item.swiftine`],
            ['minecraft:sugar', 1, `%item.sugar.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:weakness_potion_',
        requiredLevel: 22,
        xp: 64,
        name: '%potion.weakness',
        description: `%potion.weakness.description`,
        unlockedTexture: 'textures/ui/potions/weakness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/weakness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/weakness_selected',
        tag: "weakness",
        materials: [
            ['runecraft:strontar', 1, `%item.strontar`],
            ['runecraft:rotten_flesh', 1, `%item.rotten_flesh.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:weaving_potion_',
        requiredLevel: 25,
        xp: 67,
        name: '%potion.weaving',
        description: `%potion.weaving.description`,
        unlockedTexture: 'textures/ui/potions/weaving_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/weaving_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/weaving_selected',
        tag: "weaving",
        materials: [
            ['runecraft:windrill', 1, `%item.windrill`],
            ['minecraft:web', 1, `%item.web`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_slowness_potion_',
        requiredLevel: 26,
        xp: 68,
        name: '%potion.enhanced_slowness',
        description: `%potion.enhanced_slowness.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_slowness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_slowness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_slowness_selected',
        tag: "enhanced_slowness",
        materials: [
            ['runecraft:slowent', 1, `%item.slowent`],
            ['minecraft:turtle_scute', 1, `%item.turtle_scute.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:wind_charge_potion_',
        requiredLevel: 28,
        xp: 70,
        name: '%potion.wind_charge',
        description: `%potion.wind_charge.description`,
        unlockedTexture: 'textures/ui/potions/wind_charged_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/wind_charged_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/wind_charge_selected',
        tag: "wind_charge",
        materials: [
            ['runecraft:windrill', 1, `%item.windrill`],
            ['minecraft:breeze_rod', 1, `%item.breeze_rod.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_weakness_potion_',
        requiredLevel: 29,
        xp: 71,
        name: '%potion.enhanced_weakness',
        description: `%potion.enhanced_weakness.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_weakness_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_weakness_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_weakness_selected',
        tag: "enhanced_weakness",
        materials: [
            ['runecraft:strontar', 1, `%item.strontar`],
            ['runecraft:rotten_flesh', 1, `%item.rotten_flesh.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:oozing_potion_',
        requiredLevel: 31,
        xp: 73,
        name: '%potion.oozing',
        description: `%potion.oozing.description`,
        unlockedTexture: 'textures/ui/potions/oozing_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/oozing_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/oozing_selected',
        tag: "oozing",
        materials: [
            ['runecraft:bubblo', 1, `%item.bubblo`],
            ['minecraft:slime_ball', 1, `%item.slime_ball.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:poison_potion_',
        requiredLevel: 34,
        xp: 76,
        name: '%potion.poison',
        description: `%potion.poison.description`,
        unlockedTexture: 'textures/ui/potions/poison_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/poison_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/poison_selected',
        tag: "poison",
        materials: [
            ['runecraft:bubblo', 1, `%item.bubblo`],
            ['minecraft:spider_eye', 1, `%item.spider_eye.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:roar_potion_',
        requiredLevel: 37,
        xp: 79,
        name: '%potion.roar',
        description: `%potion.roar.description`,
        unlockedTexture: 'textures/ui/potions/roar_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/roar_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/roar_selected',
        tag: "roar",
        materials: [
            ['runecraft:windrill', 1, `%item.windrill`],
            ['minecraft:wind_charge', 1, `%item.wind_charge.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:leap_potion_',
        requiredLevel: 40,
        xp: 82,
        name: '%potion.leap',
        description: `%potion.leap.description`,
        unlockedTexture: 'textures/ui/potions/leap_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/leap_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/leap_selected',
        tag: "leap",
        materials: [
            ['runecraft:jumia', 1, `%item.jumia`],
            ['minecraft:glowstone_dust', 1, `%item.glowstone_dust.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_poison_potion_',
        requiredLevel: 41,
        xp: 83,
        name: '%potion.enhanced_poison',
        description: `%potion.enhanced_poison.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_poison_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_poison_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_poison_selected',
        tag: "enhanced_poison",
        materials: [
            ['runecraft:bubblo', 1, `%item.bubblo`],
            ['minecraft:spider_eye', 1, `%item.spider_eye.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:grow_potion_',
        requiredLevel: 43,
        xp:85,
        name: '%potion.grow',
        description: `%potion.grow.description`,
        unlockedTexture: 'textures/ui/potions/grow_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/grow_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/grow_selected',
        tag: "grow",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:red_mushroom', 1, `%item.red_mushroom.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:shrink_potion_',
        requiredLevel: 43,
        xp: 85,
        name: '%potion.shrink',
        description: `%potion.shrink.description`,
        unlockedTexture: 'textures/ui/potions/shrink_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/shrink_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/shrink_selected',
        tag: "shrink",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:brown_mushroom', 1, `%item.brown_mushroom.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_roar_potion_',
        requiredLevel: 44,
        xp: 86,
        name: '%potion.enhanced_roar',
        description: `%potion.enhanced_roar.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_roar_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_roar_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_roar_selected',
        tag: "enhanced_roar",
        materials: [
            ['runecraft:windrill', 1, `%item.windrill`],
            ['minecraft:wind_charge', 1, `%item.wind_charge.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:slow_falling_potion_',
        requiredLevel: 46,
        xp: 88,
        name: '%potion.slow_falling',
        description: `%potion.slow_falling.description`,
        unlockedTexture: 'textures/ui/potions/slow_falling_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/slow_falling_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/slow_falling_selected',
        tag: "slow_falling",
        materials: [
            ['runecraft:slowent', 1, `%item.slowent`],
            ['minecraft:phantom_membrane', 1, `%item.phantom_membrane.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_leap_potion_',
        requiredLevel: 47,
        xp: 89,
        name: '%potion.enhanced_leap',
        description: `%potion.enhanced_leap.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_leap_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_leap_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_leap_selected',
        tag: "enhanced_leap",
        materials: [
            ['runecraft:jumia', 1, `%item.jumia`],
            ['minecraft:glowstone_dust', 1, `%item.glowstone_dust.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:infested_potion_',
        requiredLevel: 49,
        xp: 91,
        name: '%potion.infested',
        description: `%potion.infested.description`,
        unlockedTexture: 'textures/ui/potions/infested_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/infested_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/infested_selected',
        tag: "infested",
        materials: [
            ['runecraft:bubblo', 1, `%item.bubblo`],
            ['minecraft:stone', 1, `%item.stone`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_grow_potion_',
        requiredLevel: 50,
        xp: 92,
        name: '%potion.enhanced_grow',
        description: `%potion.enhanced_grow.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_grow_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_grow_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_grow_selected',
        tag: "enhanced_grow",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:red_mushroom', 1, `%item.red_mushroom.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_shrink_potion_',
        requiredLevel: 50,
        xp: 92,
        name: '%potion.enhanced_shrink',
        description: `%potion.enhanced_shrink.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_shrink_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_shrink_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_shrink_selected',
        tag: "enhanced_shrink",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:brown_mushroom', 1, `%item.brown_mushroom.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:levitation_potion_',
        requiredLevel: 52,
        xp: 94,
        name: '%potion.levitation',
        description: `%potion.levitation.description`,
        unlockedTexture: 'textures/ui/potions/levitation_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/levitation_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_shrink_selected',
        tag: "enhanced_shrink",
        materials: [
            ['runecraft:telerit', 1, `%item.telerit`],
            ['minecraft:shulker_shell', 1, `%item.shulker_shell.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:stamina_potion_',
        requiredLevel: 55,
        xp: 97,
        name: '%potion.stamina',
        description: `%potion.stamina.description`,
        unlockedTexture: 'textures/ui/potions/stamina_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/stamina_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/stamina_selected',
        tag: "stamina",
        materials: [
            ['runecraft:endurill', 1, `%item.endurill`],
            ['minecraft:glistering_melon_slice', 1, `%item.glistering_melon.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:prayer_potion_',
        requiredLevel: 58,
        xp: 100,
        name: '%potion.prayer',
        description: `%potion.prayer.description`,
        unlockedTexture: 'textures/ui/potions/prayer_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/prayer_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/prayer_selected',
        tag: "prayer",
        materials: [
            ['runecraft:reveril', 1, `%item.reveril`],
            ['minecraft:ghast_tear', 1, `%item.ghast_tear.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_levitation_potion_',
        requiredLevel: 59,
        xp: 101,
        name: '%potion.enhanced_levitation',
        description: `%potion.enhanced_levitation.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_levitation_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_levitation_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_levitation_selected',
        tag: "enhanced_levitation",
        materials: [
            ['runecraft:telerit', 1, `%item.telerit`],
            ['minecraft:shulker_shell', 1, `%item.shulker_shell.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:cure_potion_',
        requiredLevel: 61,
        xp: 103,
        name: '%potion.cure',
        description: `%potion.cure.description`,
        unlockedTexture: 'textures/ui/potions/cure_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/cure_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/cure_selected',
        tag: "cure",
        materials: [
            ['runecraft:reveril', 1, `%item.reveril`],
            ['minecraft:golden_apple', 1, `%item.golden_apple.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_stamina_potion_',
        requiredLevel: 62,
        xp: 104,
        name: '%potion.enhanced_stamina',
        description: `%potion.enhanced_stamina.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_stamina_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_stamina_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_stamina_selected',
        tag: "enhanced_stamina",
        materials: [
            ['runecraft:endurill', 1, `%item.endurill`],
            ['minecraft:glistering_melon_slice', 1, `%item.glistering_melon.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:fire_resistance_potion_',
        requiredLevel: 64,
        xp: 106,
        name: '%potion.fire_resistance',
        description: `%potion.fire_resistance.description`,
        unlockedTexture: 'textures/ui/potions/fire_resistance_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/fire_resistance_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/fire_resistance_selected',
        tag: "fire_resistance",
        materials: [
            ['runecraft:endurill', 1, `%item.endurill`],
            ['minecraft:magma_cream', 1, `%item.magma_cream.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_prayer_potion_',
        requiredLevel: 65,
        xp: 107,
        name: '%potion.enhanced_prayer',
        description: `%potion.enhanced_prayer.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_prayer_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_prayer_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_prayer_selected',
        tag: "enhanced_prayer",
        materials: [
            ['runecraft:reveril', 1, `%item.reveril`],
            ['minecraft:ghast_tear', 1, `%item.ghast_tear.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:invisibility_potion_',
        requiredLevel: 67,
        xp: 109,
        name: '%potion.invisibility',
        description: `%potion.invisibility.description`,
        unlockedTexture: 'textures/ui/potions/invisibility_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/invisibility_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/invisibility_selected',
        tag: "invisibility",
        materials: [
            ['runecraft:visadyme', 1, `%item.visadyme`],
            ['minecraft:nether_wart', 1, `%item.nether_wart`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },

    //BROKEN?
    {
        id: 'runecraft:enhanced_cure_potion_',
        requiredLevel: 68,
        xp: 110,
        name: '%potion.enhanced_cure',
        description: `%potion.enhanced_cure.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_cure_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_cure_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_cure_selected',
        tag: "enhanced_cure",
        materials: [
            ['runecraft:reveril', 1, `%item.reveril`],
            ['minecraft:glistering_melon_slice', 1, `%item.glistering_melon.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:strength_potion_',
        requiredLevel: 70,
        xp: 112,
        name: '%potion.strength',
        description: `%potion.strength.description`,
        unlockedTexture: 'textures/ui/potions/strength_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/strength_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/strength_selected',
        tag: "strength",
        materials: [
            ['runecraft:strontar', 1, `%item.strontar`],
            ['minecraft:blaze_powder', 1, `%item.blaze_powder.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
   
    {
        id: 'runecraft:player_teleport_potion_',
        requiredLevel: 73,
        xp: 115,
        name: '%potion.player_teleport',
        description: `%potion.player_teleport.description`,
        unlockedTexture: 'textures/ui/potions/player_teleport_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/player_teleport_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/player_teleport_selected',
        tag: "player_teleport",
        materials: [
            ['runecraft:telerit', 1, `%item.telerit`],
            ['minecraft:ender_pearl', 1, `%item.ender_pearl.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:cow_transformation_potion_',
        requiredLevel: 76,
        xp: 118,
        name: '%potion.cow_transformation',
        description: `%potion.cow_transformation.description`,
        unlockedTexture: 'textures/ui/potions/cow_transformation_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/cow_transformation_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/cow_transformation_selected',
        tag: "cow_transformation",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:beef', 1, `%item.beef.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:pig_transformation_potion_',
        requiredLevel: 76,
        xp: 118,
        name: '%potion.pig_transformation',
        description: `%potion.pig_transformation.description`,
        unlockedTexture: 'textures/ui/potions/pig_transformation_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/pig_transformation_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/pig_transformation_selected',
        tag: "pig_transformation",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:porkchop', 1, `%item.porkchop.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:creeper_transformation_potion_',
        requiredLevel: 76,
        xp: 118,
        name: '%potion.creeper_transformation',
        description: `%potion.creeper_transformation.description`,
        unlockedTexture: 'textures/ui/potions/creeper_transformation_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/creeper_transformation_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/creeper_transformation_selected',
        tag: "creeper_transformation",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:gunpowder', 1, `%item.gunpowder.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:chicken_transformation_potion_',
        requiredLevel: 76,
        xp: 118,
        name: '%potion.chicken_transformation',
        description: `%potion.chicken_transformation.description`,
        unlockedTexture: 'textures/ui/potions/chicken_transformation_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/chicken_transformation_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/chicken_transformation_selected',
        tag: "chicken_transformation",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:feather', 1, `%item.feather.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:salmon_transformation_potion_',
        requiredLevel: 76,
        xp: 118,
        name: '%potion.salmon_transformation',
        description: `%potion.salmon_transformation.description`,
        unlockedTexture: 'textures/ui/potions/salmon_transformation_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/salmon_transformation_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/salmon_transformation_selected',
        tag: "salmon_transformation",
        materials: [
            ['runecraft:shapis', 1, `%item.shapis`],
            ['minecraft:salmon', 1, `%item.salmon.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_strength_potion_',
        requiredLevel: 77,
        xp: 119,
        name: '%potion.enhanced_strength',
        description: `%potion.enhanced_strength.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_strength_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_strength_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_strength_selected',
        tag: "enhanced_strength",
        materials: [
            ['runecraft:strontar', 1, `%item.strontar`],
            ['minecraft:blaze_powder', 1, `%item.blaze_powder.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:self_destruct_potion_',
        requiredLevel: 79,
        xp: 121,
        name: '%potion.self_destruct',
        description: `%potion.self_destruct.description`,
        unlockedTexture: 'textures/ui/potions/self_destruct_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/self_destruct_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/self_destruct_selected',
        tag: "self_destruct",
        materials: [
            ['runecraft:windrill', 1, `%item.windrill`],
            ['minecraft:gunpowder', 1, `%item.gunpowder.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_player_teleport_potion_',
        requiredLevel: 80,
        xp: 122,
        name: '%potion.enhanced_player_teleport',
        description: `%potion.enhanced_player_teleport.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_player_teleport_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_player_teleport_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_player_teleport_selected',
        tag: "enhanced_player_teleport",
        materials: [
            ['runecraft:telerit', 1, `%item.telerit`],
            ['minecraft:ender_pearl', 1, `%item.ender_pearl.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:below_teleport_potion_',
        requiredLevel: 82,
        xp: 124,
        name: '%potion.below_teleport',
        description: `%potion.below_teleport.description`,
        unlockedTexture: 'textures/ui/potions/below_teleport_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/below_teleport_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/below_teleport_selected',
        tag: "below_teleport",
        materials: [
            ['runecraft:telerit', 1, `%item.telerit`],
            ['minecraft:ender_eye', 1, `%item.ender_eye.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:surface_teleport_potion_',
        requiredLevel: 82,
        xp: 124,
        name: '%potion.surface_teleport',
        description: `%potion.surface_teleport.description`,
        unlockedTexture: 'textures/ui/potions/surface_teleport_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/surface_teleport_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/surface_teleport_selected',
        tag: "surface_teleport",
        materials: [
            ['runecraft:telerit', 1, `%item.telerit`],
            ['minecraft:ender_eye', 1, `%item.ender_eye.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:haste_potion_',
        requiredLevel: 85,
        xp: 127,
        name: '%potion.haste',
        description: `%potion.haste.description`,
        unlockedTexture: 'textures/ui/potions/haste_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/haste_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/haste_selected',
        tag: "haste",
        materials: [
            ['runecraft:endurill', 1, `%item.endurill`],
            ['runecraft:swiftine', 1, `%item.swiftine`],
            ['minecraft:golden_carrot', 1, `%item.golden_carrot.name`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_self_destruct_potion_',
        requiredLevel: 86,
        xp: 128,
        name: '%potion.enhanced_self_destruct',
        description: `%potion.enhanced_self_destruct.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_self_destruct_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_self_destruct_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_self_destruct_selected',
        tag: "enhanced_self_destruct",
        materials: [
            ['runecraft:windrill', 1, `%item.windrill`],
            ['minecraft:gunpowder', 1, `%item.gunpowder.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    },
    {
        id: 'runecraft:enhanced_haste_potion_',
        requiredLevel: 92,
        xp: 134,
        name: '%potion.enhanced_haste',
        description: `%potion.enhanced_haste.description`,
        unlockedTexture: 'textures/ui/potions/enhanced_haste_potion',
        notEnoughMaterialsTexture: 'textures/ui/potions/enhanced_haste_potion_not_enough_materials',
        lockedTexture: 'textures/ui/potions/locked_potion',
        selected: 'textures/ui/potions/enhanced_haste_selected',
        tag: "enhanced_haste",
        materials: [
            ['runecraft:endurill', 1, `%item.endurill`],
            ['runecraft:swiftine', 1, `%item.swiftine`],
            ['minecraft:golden_carrot', 1, `%item.golden_carrot.name`],
            ['runecraft:enhantoe', 1, `%item.enhantoe`],
            ['minecraft:potion', 1, `%potion.emptyPotion.name`]
        ]
    }
]