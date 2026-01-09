export const fletchingList = [
    {
        id: "runecraft:beginner_bow",
        requiredLevel: 1,
        xp: 36,
        name: "%item.beginner_bow.name",
        description: "%item.beginner_bow.details",
        unlockedTexture: "textures/ui/fletching/beginner_bow_unselected",
        selectedTexture: "textures/ui/fletching/beginner_bow_selected",
        notEnoughMaterialsTexture: "textures/ui/fletching/beginner_bow_nem",
        lockedTexture: "textures/ui/fletching/generic_bow_locked",
        tags: ['bow'],
        craftableAmount: 9999,
        requiredMaterials: [
            {
                type: "material",
                amountNeeded: 3,
                amountAvailable: 0,
                altName: 'Planks (Oak/Spruce/Birch/Bamboo/Jungle)',
                possibleMaterials: [
                    {id: "minecraft:oak_planks", texture: "textures/ui/placeholder"},
                    {id: "minecraft:spruce_planks", texture: "textures/ui/placeholder"},
                    {id: "minecraft:birch_planks", texture: "textures/ui/placeholder"},
                    {id: "minecraft:bamboo_planks", texture: "textures/ui/placeholder"},
                    {id: "minecraft:jungle_planks", texture: "textures/ui/placeholder"},
                    
                ]
            },
            {
                type: "material",
                amountNeeded: 3,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "minecraft:string", texture: "textures/ui/placeholder"}
                ]
            }
        ]
    },
    {
        id: "runecraft:copper_arrow",
        requiredLevel: 1,
        xp: 36,
        name: "%item.copper_arrow.name",
        description: "%item.copper_arrow.details",
        unlockedTexture: "textures/ui/fletching/copper_arrow_unselected",
        selectedTexture: "textures/ui/fletching/copper_arrow_selected",
        notEnoughMaterialsTexture: "textures/ui/fletching/copper_arrow_nem",
        lockedTexture: "textures/ui/fletching/copper_arrow_locked",
        tags: ['arrow'],
        craftableAmount: 9999,
        requiredMaterials: [
            {
                type: "material",
                amountNeeded: 1,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "runecraft:copper_arrowhead", texture: "textures/ui/placeholder"}
                ]
            },
            {
                type: "material",
                amountNeeded: 1,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "minecraft:stick", texture: "textures/ui/placeholder"}
                ]
            },
            {
                type: "material",
                amountNeeded: 1,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "minecraft:feather", texture: "textures/ui/placeholder"}
                ]
            }
        ]
    },
    {
        id: "runecraft:dark_oak_bow",
        requiredLevel: 10,
        xp: 36,
        name: "%item.dark_oak_bow.name",
        description: "%item.dark_oak_bow.details",
        unlockedTexture: "textures/ui/fletching/dark_oak_bow_unselected",
        selectedTexture: "textures/ui/fletching/dark_oak_bow_selected",
        notEnoughMaterialsTexture: "textures/ui/fletching/dark_oak_bow_nem",
        lockedTexture: "textures/ui/fletching/generic_bow_locked",
        tags: ['bow'],
        craftableAmount: 9999,
        requiredMaterials: [
            {
                type: "material",
                amountNeeded: 3,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "minecraft:dark_oak_planks", texture: "textures/ui/placeholder"}
                ]
            },
            {
                type: "material",
                amountNeeded: 3,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "minecraft:string", texture: "textures/ui/placeholder"}
                ]
            }
        ]
    },
    {
        id: "runecraft:iron_arrow",
        requiredLevel: 10,
        xp: 36,
        name: "%item.iron_arrow.name",
        description: "%item.iron_arrow.details",
        unlockedTexture: "textures/ui/fletching/iron_arrow_unselected",
        selectedTexture: "textures/ui/fletching/iron_arrow_selected",
        notEnoughMaterialsTexture: "textures/ui/fletching/iron_arrow_nem",
        lockedTexture: "textures/ui/fletching/iron_arrow_locked",
        tags: ['arrow'],
        craftableAmount: 9999,
        requiredMaterials: [
            {
                type: "material",
                amountNeeded: 1,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "runecraft:copper_arrowhead", texture: "textures/ui/placeholder"}
                ]
            },
            {
                type: "material",
                amountNeeded: 1,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "minecraft:stick", texture: "textures/ui/placeholder"}
                ]
            },
            {
                type: "material",
                amountNeeded: 1,
                amountAvailable: 0,
                possibleMaterials: [
                    {id: "minecraft:feather", texture: "textures/ui/placeholder"}
                ]
            }
            /*{
                fuel: true,
                amount: 10,
                possibleFuel: {
                    id: "minecraft:coal", fuelValue: 1
                }
            }*/
        ]
    }
]

//contains all materials used for fletching, this reduces the number of searches through the inventory we will have to perform
export const fletchingMaterialList = [
    {id: "minecraft:oak_planks", amount: 0}, 
    {id: "minecraft:spruce_planks", amount: 0},
    {id: "minecraft:birch_planks", amount: 0},
    {id: "minecraft:bamboo_planks", amount: 0},
    {id: "minecraft:jungle_planks", amount: 0},
    {id: "minecraft:acacia_planks", amount: 0},
    {id: "minecraft:dark_oak_planks", amount: 0},
    {id: "minecraft:crimson_stem", amount: 0},
    {id: "minecraft:warped_stem", amount: 0},
    {id: "minecraft:stick", amount: 0},
    {id: "minecraft:feather", amount: 0},
    {id: "minecraft:string", amount: 0},
    {id: "runecraft:copper_arrowhead", amount: 0},
    {id: "runecraft:iron_arrowhead", amount: 0},
    {id: "runecraft:steel_arrowhead", amount: 0},
    {id: "runecraft:mithril_arrowhead", amount: 0},
    {id: "runecraft:adamant_arrowhead", amount: 0},
    {id: "runecraft:rune_arrowhead", amount: 0},
    
]

//ADD THE ITEM TEXTURE PATHS IN THE MATERIAL LIST AND REQUIRED MATERIALS
export const fletchingTableInfo = {
    craftingId: 5,
    craftingBlockId: "minecraft:fletching_table",
    title: `PLACEHOLDER`,
    body: `PLACEHOLDER`,
    craftItems: fletchingList, //all items that can be crafted and their information
    materialList: fletchingMaterialList, //all materials, saves processing time
    skill: "fletching_level",
    filterProperty: "__fletchingFilters", 
    filters: ["unlocked", "craftable", "bow", "arrow"] //filters
}