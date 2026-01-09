import { MolangVariableMap, world } from "@minecraft/server";
import *  as Potions from './potions';

const fanIncludeList = [
    "minecraft:air",
    "minecraft:water",
    "minecraft:flowing_water",
    "minecraft:lava",
    "minecraft:flowing_lava",
    "minecraft:scaffolding",
    "minecraft:redstone",
    "minecraft:redstone_torch",
    "minecraft:torch"
]

function getBlocks(block, range, direction) {

    let fanDetails = {
        particleStartOffset: 0,
        blocks: []
    };
    switch (direction) {
        case 1: {
            for (let i = 0; i < range; i++) {
                const nextBlock = block.above(1);
                const id = nextBlock.typeId;
                if (fanIncludeList.includes(id)) {
                    fanDetails.particleStartOffset = ++i;
                    return fanDetails;
                }
                if (!nextBlock.hasTag('sponge') && id != 'minecraft:air') return false;
                const blockDetail = fanDetails.blocks.find(block => block[0] === id);
                if (blockDetail) blockDetail[1] += 1;
                else fanDetails.blocks.push([id, 1]);
                block = nextBlock;
            }
        }
            break;
        case 2: {
            for (let i = 0; i < range; i++) {
                const nextBlock = block.below(1);
                const id = nextBlock.typeId;
                if (fanIncludeList.includes(id)) {
                    fanDetails.particleStartOffset = ++i;
                    return fanDetails;
                }
                if (!nextBlock.hasTag('sponge') && id != 'minecraft:air') return false;
                const blockDetail = fanDetails.blocks.find(block => block[0] === id);
                if (blockDetail) blockDetail[1] += 1;
                else fanDetails.blocks.push([id, 1]);
                block = nextBlock;
            }
        }
            break;
        case 3: {
            for (let i = 0; i < range; i++) {
                const nextBlock = block.south(1);
                const id = nextBlock.typeId;
                if (fanIncludeList.includes(id)) {
                    fanDetails.particleStartOffset = ++i;
                    return fanDetails;
                }
                if (!nextBlock.hasTag('sponge') && id != 'minecraft:air') {
                    return false;
                }
                const blockDetail = fanDetails.blocks.find(block => block[0] === id);
                if (blockDetail) blockDetail[1] += 1;
                else fanDetails.blocks.push([id, 1]);
                block = nextBlock;
            }
        }
            break;
        case 4: {
            for (let i = 0; i < range; i++) {
                const nextBlock = block.north(1);
                const id = nextBlock.typeId;
                if (fanIncludeList.includes(id)) {
                    fanDetails.particleStartOffset = ++i;
                    return fanDetails;
                }
                if (!nextBlock.hasTag('sponge') && id != 'minecraft:air') return false;
                const blockDetail = fanDetails.blocks.find(block => block[0] === id);
                if (blockDetail) blockDetail[1] += 1;
                else fanDetails.blocks.push([id, 1]);
                block = nextBlock;
            }
        }
            break;
        case 5: {
            for (let i = 0; i < range; i++) {
                const nextBlock = block.west(1);
                const id = nextBlock.typeId;
                if (fanIncludeList.includes(id)) {
                    fanDetails.particleStartOffset = ++i;
                    return fanDetails;
                }
                if (!nextBlock.hasTag('sponge') && id != 'minecraft:air') return false;
                const blockDetail = fanDetails.blocks.find(block => block[0] === id);
                if (blockDetail) blockDetail[1] += 1;
                else fanDetails.blocks.push([id, 1]);
                block = nextBlock;
            }
        }
            break;
        case 6: {
            for (let i = 0; i < range; i++) {
                const nextBlock = block.east(1);
                const id = nextBlock.typeId;
                if (fanIncludeList.includes(id)) {
                    fanDetails.particleStartOffset = ++i;
                    return fanDetails;
                }
                if (!nextBlock.hasTag('sponge') && id != 'minecraft:air') return false;
                const blockDetail = fanDetails.blocks.find(block => block[0] === id);
                if (blockDetail) blockDetail[1] += 1;
                else fanDetails.blocks.push([id, 1]);
                block = nextBlock;
            }
        }
            break;
    }
    return fanDetails;
}

//put redstone dust and redstone torches in the passable filter
export function fan(block, facing, redstonePower) {
    if (!redstonePower || redstonePower == 8) return (block.setPermutation(block.permutation.withState("runecraft:fan_active", 0)));
    block.setPermutation(block.permutation.withState("runecraft:fan_active", 1))
    const particleConfig = new MolangVariableMap();
    const inverted = redstonePower < 8;
    const range = inverted ? (16 - redstonePower * 2) : (redstonePower - 8) * 2;
    particleConfig.setFloat('time', 1.4);
    particleConfig.setFloat('power', range);
    //fan faces up
    if (facing == 'down') {
        const fanDetails = getBlocks(block, range, 1);
        if (!fanDetails.particleStartOffset || fanDetails.particleStartOffset == 14) return;

        const hitBlock = block.dimension.getBlockFromRay(block.above(1).center(), { x: 0, y: 1, z: 0 }, { maxDistance: range - 1, includePassableBlocks: false, excludeTypes: ['minecraft:soul_torch', "minecraft:end_rod"] });
        const hitBlockLocation = hitBlock?.block.location.y;
        const blockLocation = block.location;
        const color = getColor(fanDetails.blocks)

        particleConfig.setVector3('emitter', { x: 1, y: 0, z: 1 });
        particleConfig.setVector3('direction', { x: 0, y: inverted ? -range : range, z: 0 });
        particleConfig.setColorRGB("variable.color", { red: color.r, green: color.g, blue: color.b });
        try {
            block.dimension.spawnParticle('runecraft:fan', { x: blockLocation.x, y: inverted ? (hitBlock ? (hitBlockLocation - 0.1) : blockLocation.y + range + 1) : blockLocation.y + fanDetails.particleStartOffset, z: blockLocation.z }, particleConfig)
        }
        catch (err) { }
        const entities = block.dimension.getEntities({ location: blockLocation, volume: { x: 0, y: range, z: 0 } });
        const spongesPresent = fanDetails.blocks;
        for (const currentEntity of entities) {

            if (spongesPresent.length == 0) {
                if (hitBlockLocation < currentEntity.location.y) continue;
                const power = Math.max(0.3, ((range - (currentEntity.location.y - blockLocation.y)) * 0.1) + Math.log10(range * 0.6));
                const velocity = currentEntity.getVelocity().y

                if (currentEntity.hasComponent('minecraft:item')) currentEntity.applyImpulse({ x: 0, y: (inverted ? -1 : 1) * ((velocity * 0.02) + (power * 0.1)), z: 0 })
                else {
                    const horizontalForce = {
                        x: 0,
                        z: 0
                    }
                    currentEntity.applyKnockback(horizontalForce, (inverted ? -1 : 1) * ((velocity * 0.3) + power))
                }
            }
            if (!currentEntity.hasComponent('minecraft:item') && !inverted) {
                for (const sponge of spongesPresent) {
                    const potion = potions.find(p => p.id === sponge[0]);
                    if (!potion) continue;
                    if (potion.stacks) potion.function(currentEntity, sponge[1], 3600);
                    else potion.function(currentEntity);
                }
            }
        }
    }
    //fan faces down
    else if (facing == 'up') {
        const fanDetails = getBlocks(block, range, 2);
        if (!fanDetails.particleStartOffset || fanDetails.particleStartOffset == 14) return;

        const hitBlock = block.dimension.getBlockFromRay(block.below(1).center(), { x: 0, y: -1, z: 0 }, { maxDistance: range - 1, includePassableBlocks: false, excludeTypes: ['minecraft:soul_torch', "minecraft:end_rod"] });
        const hitBlockLocation = hitBlock?.block.location.y;
        const blockLocation = block.location;
        const color = getColor(fanDetails.blocks)

        particleConfig.setVector3('emitter', { x: 1, y: 0, z: 1 });
        particleConfig.setVector3('direction', { x: 0, y: inverted ? range : -range, z: 0 });
        particleConfig.setColorRGB("variable.color", { red: color.r, green: color.g, blue: color.b });
        try {
            block.dimension.spawnParticle('runecraft:fan', { x: blockLocation.x, y: inverted ? (hitBlock ? (hitBlockLocation + 1) : blockLocation.y - range + 1) : blockLocation.y - fanDetails.particleStartOffset + 1, z: blockLocation.z }, particleConfig);
        }
        catch (err) { }
        const entities = block.dimension.getEntities({ location: blockLocation, volume: { x: 0, y: -range, z: 0 } });
        const spongesPresent = fanDetails.blocks;
        for (const currentEntity of entities) {

            if (spongesPresent.length == 0) {
                if (hitBlockLocation > currentEntity.location.y) continue;
                const power = Math.max(0.3, ((range - (currentEntity.location.y - blockLocation.y)) * 0.1) + Math.log10(range * 0.6));
                const velocity = currentEntity.getVelocity().y

                if (currentEntity.hasComponent('minecraft:item')) currentEntity.applyImpulse({ x: 0, y: (inverted ? 1 : -1) * ((velocity * 0.02) + (power * 0.1)), z: 0 })
                else {
                    const horizontalForce = {
                        x: 0,
                        z: 0
                    }
                    currentEntity.applyKnockback(horizontalForce, (inverted ? 1 : -1) * ((velocity * 0.3) + power))
                }
            }
            if (!currentEntity.hasComponent('minecraft:item') && !inverted) {
                for (const sponge of spongesPresent) {
                    const potion = potions.find(p => p.id === sponge[0]);
                    if (!potion) continue;
                    if (potion.stacks) potion.function(currentEntity, sponge[1], 3600);
                    else potion.function(currentEntity);
                }
            }
        }
    }
    //fan faces south
    else if (facing == 'north') {
        const fanDetails = getBlocks(block, range, 3);
        if (!fanDetails.particleStartOffset || fanDetails.particleStartOffset == 14) return;
        const hitBlock = block.dimension.getBlockFromRay(block.south(1).center(), { x: 0, y: 0, z: 1 }, { maxDistance: range - 1, includePassableBlocks: false, excludeTypes: ['minecraft:soul_torch', "minecraft:end_rod"] });
        const hitBlockLocation = hitBlock?.block.location.z;
        const blockLocation = block.location;
        const color = getColor(fanDetails.blocks)
        particleConfig.setVector3('emitter', { x: 1, y: 1, z: 0 });
        particleConfig.setVector3('direction', { x: 0, y: 0, z: inverted ? -range : range });
        particleConfig.setColorRGB("variable.color", { red: color.r, green: color.g, blue: color.b });
        try {
            block.dimension.spawnParticle('runecraft:fan', { x: blockLocation.x, y: blockLocation.y, z: inverted ? (hitBlock ? (hitBlockLocation - 0.1) : blockLocation.z + range + 1) : blockLocation.z + fanDetails.particleStartOffset }, particleConfig)
        }
        catch (error) { }
        const entities = block.dimension.getEntities({ location: { x: blockLocation.x, y: blockLocation.y, z: blockLocation.z + 1 }, volume: { x: 0, y: 0, z: range - 1 } });
        const spongesPresent = fanDetails.blocks;
        for (const currentEntity of entities) {
            if (spongesPresent.length == 0) {
                if (hitBlockLocation < currentEntity.location.z) continue;

                const power = Math.max(0.3, ((range - (currentEntity.location.z - blockLocation.z)) * 0.1) + Math.log10(range * 0.6));
                const velocity = currentEntity.getVelocity().z

                if (currentEntity.hasComponent('minecraft:item')) currentEntity.applyImpulse({ x: 0, y: 0, z: (inverted ? -1 : 1) * ((velocity * 0.02) + (power * 0.1)) })
                else {
                    const horizontalForce = {
                        x: 0,
                        z: 1 * (inverted ? -1 : 1) * ((velocity * 0.3) + power)
                    }
                    currentEntity.applyKnockback(horizontalForce, 0)
                }
            }
            if (!currentEntity.hasComponent('minecraft:item') && !inverted) {
                for (const sponge of spongesPresent) {
                    const potion = potions.find(p => p.id === sponge[0]);
                    if (!potion) continue;
                    if (potion.stacks) potion.function(currentEntity, sponge[1], 3600);
                    else potion.function(currentEntity);
                }
            }
        }
    }
    //fan faces north
    else if (facing == 'south') {
        const fanDetails = getBlocks(block, range, 4);
        if (!fanDetails.particleStartOffset || fanDetails.particleStartOffset == 14) return;
        const hitBlock = block.dimension.getBlockFromRay(block.north(1).center(), { x: 0, y: 0, z: -1 }, { maxDistance: range - 1, includePassableBlocks: false, excludeTypes: ['minecraft:soul_torch', "minecraft:end_rod"] });
        const hitBlockLocation = hitBlock?.block.location.z;
        const blockLocation = block.location;
        const color = getColor(fanDetails.blocks)

        particleConfig.setVector3('emitter', { x: 1, y: 1, z: 0 });
        particleConfig.setVector3('direction', { x: 0, y: 0, z: inverted ? range : -range });
        particleConfig.setColorRGB("variable.color", { red: color.r, green: color.g, blue: color.b });
        try {
            block.dimension.spawnParticle('runecraft:fan', { x: blockLocation.x, y: blockLocation.y, z: inverted ? (hitBlock ? (hitBlockLocation + 1) : blockLocation.z - range) : blockLocation.z - fanDetails.particleStartOffset + 1 }, particleConfig)
        }
        catch (err) { }
        const entities = block.dimension.getEntities({ location: { x: blockLocation.x, y: blockLocation.y, z: blockLocation.z - 1 }, volume: { x: 0, y: 0, z: -range + 1 } });
        const spongesPresent = fanDetails.blocks;
        for (const currentEntity of entities) {
            if (spongesPresent.length == 0) {
                if (hitBlockLocation + 1 > currentEntity.location.z) continue;
                const power = Math.max(0.3, ((range - (currentEntity.location.z - blockLocation.z)) * 0.1) + Math.log10(range * 0.6));
                const velocity = currentEntity.getVelocity().z

                if (currentEntity.hasComponent('minecraft:item')) currentEntity.applyImpulse({ x: 0, y: 0, z: (inverted ? 1 : -1) * ((velocity * 0.02) + (power * 0.1)) })
                else {
                    const horizontalForce = {
                        x: 0,
                        z: 1 * (inverted ? 1 : -1) * ((velocity * 0.3) + power)
                    }
                    currentEntity.applyKnockback(horizontalForce, 0)
                }
            }
            if (!currentEntity.hasComponent('minecraft:item') && !inverted) {
                for (const sponge of spongesPresent) {
                    const potion = potions.find(p => p.id === sponge[0]);
                    if (!potion) continue;
                    if (potion.stacks) potion.function(currentEntity, sponge[1], 3600);
                    else potion.function(currentEntity);
                }
            }
        }
    }
    //west
    else if (facing == 'east') {
        const fanDetails = getBlocks(block, range, 5);
        if (!fanDetails.particleStartOffset || fanDetails.particleStartOffset == 14) return;
        const hitBlock = block.dimension.getBlockFromRay(block.west(1).center(), { x: -1, y: 0, z: 0 }, { maxDistance: range - 1, includePassableBlocks: false, excludeTypes: ['minecraft:soul_torch', "minecraft:end_rod"] });
        const hitBlockLocation = hitBlock?.block.location.x;
        const blockLocation = block.location;
        const color = getColor(fanDetails.blocks)

        particleConfig.setVector3('emitter', { x: 1, y: 1, z: 1 });
        particleConfig.setVector3('direction', { x: inverted ? range : -range, y: 0, z: 0 });
        particleConfig.setColorRGB("variable.color", { red: color.r, green: color.g, blue: color.b });
        try {
            block.dimension.spawnParticle('runecraft:fan', { x: inverted ? (hitBlock ? (hitBlockLocation + 1) : blockLocation.x - range) : blockLocation.x - fanDetails.particleStartOffset, y: blockLocation.y, z: blockLocation.z }, particleConfig)
        }
        catch (err) { }
        const entities = block.dimension.getEntities({ location: { x: blockLocation.x - 1, y: blockLocation.y, z: blockLocation.z }, volume: { x: -range + 1, y: 0, z: 0 } });
        const spongesPresent = fanDetails.blocks;
        for (const currentEntity of entities) {

            if (spongesPresent.length == 0) {
                if (hitBlockLocation > currentEntity.location.x) continue;

                const power = Math.max(0.3, ((range - (currentEntity.location.x - blockLocation.x)) * 0.1) + Math.log10(range * 0.6));
                const velocity = currentEntity.getVelocity().x

                if (currentEntity.hasComponent('minecraft:item')) currentEntity.applyImpulse({ x: (inverted ? 1 : -1) * ((velocity * 0.02) + (power * 0.1)), y: 0, z: 0 })
                else {
                    const horizontalForce = {
                        x: 1 * (inverted ? 1 : -1) * ((velocity * 0.3) + power),
                        z: 0
                    };
                    currentEntity.applyKnockback(horizontalForce, 0);
                }
            }
            if (!currentEntity.hasComponent('minecraft:item') && !inverted) {
                for (const sponge of spongesPresent) {
                    const potion = potions.find(p => p.id === sponge[0]);
                    if (!potion) continue;
                    if (potion.stacks) potion.function(currentEntity, sponge[1], 3600);
                    else potion.function(currentEntity);
                }
            }
        }
    }
    //west
    else {
        const fanDetails = getBlocks(block, range, 6);
        if (!fanDetails.particleStartOffset || fanDetails.particleStartOffset == 14) return;
        const hitBlock = block.dimension.getBlockFromRay(block.east(1).center(), { x: 1, y: 0, z: 0 }, { maxDistance: range - 1, includePassableBlocks: false, excludeTypes: ['minecraft:soul_torch', "minecraft:end_rod"] });
        const hitBlockLocation = hitBlock?.block.location.x;
        const blockLocation = block.location;
        const color = getColor(fanDetails.blocks)

        particleConfig.setVector3('emitter', { x: 1, y: 1, z: 1 });
        particleConfig.setVector3('direction', { x: inverted ? -range : range, y: 0, z: 0 });
        particleConfig.setColorRGB("variable.color", { red: color.r, green: color.g, blue: color.b });
        try {
            block.dimension.spawnParticle('runecraft:fan', { x: inverted ? (hitBlock ? (hitBlockLocation - 0.1) : blockLocation.x + range + 1) : blockLocation.x + fanDetails.particleStartOffset, y: blockLocation.y, z: blockLocation.z }, particleConfig)
        }
        catch (err) { }
        const entities = block.dimension.getEntities({ location: { x: blockLocation.x + 1, y: blockLocation.y, z: blockLocation.z }, volume: { x: range, y: 0, z: 0 } });
        const spongesPresent = fanDetails.blocks;
        for (const currentEntity of entities) {
            if (spongesPresent.length == 0) {
                if (hitBlockLocation + 1 < currentEntity.location.x) continue;

                const power = Math.max(0.3, ((range - (currentEntity.location.x - blockLocation.x)) * 0.1) + Math.log10(range * 0.6));
                const velocity = currentEntity.getVelocity().x

                if (currentEntity.hasComponent('minecraft:item')) currentEntity.applyImpulse({ x: (inverted ? -1 : 1) * ((velocity * 0.02) + (power * 0.1)), y: 0, z: 0 })
                else {
                    const horizontalForce = {
                        x: 1 * (inverted ? -1 : 1) * ((velocity * 0.3) + power),
                        z: 0
                    };
                    currentEntity.applyKnockback(horizontalForce, 0);
                }
            }
            if (!currentEntity.hasComponent('minecraft:item') && !inverted) {
                for (const sponge of spongesPresent) {
                    const potion = potions.find(p => p.id === sponge[0]);
                    if (!potion) continue;
                    if (potion.stacks) potion.function(currentEntity, sponge[1], 3600);
                    else potion.function(currentEntity);
                }
            }
        }
    }
}

function getBlocks2(block, range, direction) {
    let fanDetails = {
        air: 0,
        blocks: []
    };
    for (let i = 0; i < range; i++) {
        const currentBlockLocation = block.location;
        const nextBlock = block.dimension.getBlock({ x: currentBlockLocation.x + direction.x, y: currentBlockLocation.y + direction.y, z: currentBlockLocation.z + direction.z });
        const id = nextBlock.typeId;
        if (id == 'minecraft:air' || id == 'minecraft:water' || id == 'minecraft:flowing_water' || id == 'minecraft:lava' || id == 'minecraft:flowing_lava' || id == 'minecraft:scaffolding') {
            fanDetails.air = ++i;
            return fanDetails;
        }
        if (!nextBlock.hasTag('sponge') && nextBlock.typeId != 'minecraft:air') return false;
        //check if that block is already present
        let isPresent = false;
        for (let i = 0; i < fanDetails.blocks.length; i++) {
            if (fanDetails.blocks[i][0] == nextBlock.typeId) {
                fanDetails.blocks[i][1] += 1;
                isPresent = true;
            }
        }
        if (!isPresent) fanDetails.blocks.push([nextBlock.typeId, 1]);
        block = nextBlock;
    }
    return false;


    /*for (let i = 0; i < range; i++) {
        const above = block.above(1);
        const id = above.typeId;
        if (id == 'minecraft:air' || id == 'minecraft:water' || id == 'minecraft:flowing_water' || id == 'minecraft:lava' || id == 'minecraft:flowing_lava' || id == 'minecraft:scaffolding') {
            fanDetails.air = ++i;
            return fanDetails;
        }
        if (!above.hasTag('sponge') && above.typeId != 'minecraft:air') return false;
        //check if that block is already present
        let isPresent = false;
        for (let i = 0; i < fanDetails.blocks.length; i++) {
            if (fanDetails.blocks[i][0] == above.typeId) {
                fanDetails.blocks[i][1] += 1;
                isPresent = true;
            }
        }
        if (!isPresent) fanDetails.blocks.push([above.typeId, 1]);
        block = above;

    }*/
}


function getColor(blocks) {
    if (blocks.length == 0) return { r: 1, g: 1, b: 1 };

    let length = 0;
    const color = blocks.reduce((acc, block) => {
        const potion = potions.find(p => p.id === block[0]);
        const amount = block[1];
        acc.r += potion.color.r * amount;
        acc.g += potion.color.g * amount;
        acc.b += potion.color.b * amount;
        length += amount;
        return acc;
    }, { r: 0, g: 0, b: 0 });

    color.r /= length;
    color.g /= length;
    color.b /= length;

    return color
}

//add something to determine if it affects items
//lastly need to do color
//account for all directions afterwards, potion soaked sponges are not affected by blocks after the first air one, and are not affected by inverse pull
const potions = [
    {
        id: "runecraft:below_soaked_sponge",
        stacks: false,
        color: { r: 0.33, g: 0.15, b: 0.015 },
        function: Potions.below
    },
    {
        id: "runecraft:haste_soaked_sponge",
        stacks: true,
        color: { r: 0.96, g: 0.73, b: 0.37 },
        function: Potions.haste
    },
    {
        id: "runecraft:enhanced_haste_soaked_sponge",
        stacks: true,
        color: { r: 0.96, g: 0.73, b: 0.37 },
        function: Potions.enhancedHaste
    },
    {
        id: "runecraft:chicken_transformation_soaked_sponge",
        stacks: true,
        color: { r: 0.95, g: 0.50, b: 1.0 },
        function: Potions.chickenTransformation
    },
    {
        id: "runecraft:cow_transformation_soaked_sponge",
        stacks: true,
        color: { r: 0.95, g: 0.50, b: 1.0 },
        function: Potions.cowTransformation
    },
    {
        id: "runecraft:creeper_transformation_soaked_sponge",
        stacks: true,
        color: { r: 0.95, g: 0.50, b: 1.0 },
        function: Potions.creeperTransformation
    },
    {
        id: "runecraft:cure_soaked_sponge",
        stacks: false,
        color: { r: 0.33, g: 0.38, b: 0.17 },
        function: Potions.cure
    },
    {
        id: "runecraft:darkness_soaked_sponge",
        stacks: true,
        color: { r: 0.16, g: 0.16, b: 0.16 },
        function: Potions.darkness
    },
    {
        id: "runecraft:blindness_soaked_sponge",
        stacks: true,
        color: { r: 0.26, g: 0.24, b: 0.29 },
        function: Potions.blindness
    },
    //NEED TO SET UP ENHANCED CURE
    {
        id: "runecraft:enhanced_cure_soaked_sponge",
        stacks: true,
        color: { r: 0.33, g: 0.38, b: 0.17 },
        function: Potions.cure
    },
    {
        id: "runecraft:enhanced_grow_soaked_sponge",
        stacks: true,
        color: { r: 0.89, g: 0.70, b: 0.97 },
        function: Potions.enhancedGrow
    },
    {
        id: "runecraft:enhanced_jump_soaked_sponge",
        stacks: true,
        color: { r: 0.52, g: 1, b: 0.65 },
        function: Potions.enhancedJumpBoost
    },
    {
        id: "runecraft:enhanced_leap_soaked_sponge",
        stacks: false,
        color: { r: 0.51, g: 1, b: 0.87 },
        function: Potions.enhancedLeap
    },
    {
        id: "runecraft:enhanced_levitation_soaked_sponge",
        stacks: true,
        color: { r: 0.71, g: 0.42, b: 0.96 },
        function: Potions.enhancedLevitation
    },
    {
        id: "runecraft:enhanced_prayer_soaked_sponge",
        stacks: true,
        color: { r: 0.49, g: 0.82, b: 0.96 },
        function: Potions.enhancedPrayer
    },
    {
        id: "runecraft:enhanced_self_destruct_soaked_sponge",
        stacks: false,
        color: { r: 0.71, g: 0.4, b: 0.36 },
        function: Potions.enhancedSelfDestruct
    },
    {
        id: "runecraft:enhanced_shrink_soaked_sponge",
        stacks: true,
        color: { r: 0.51, g: 0.95, b: 0.63 },
        function: Potions.enhancedShrink
    },
    {
        id: "runecraft:enhanced_stamina_soaked_sponge",
        stacks: true,
        color: { r: 1.0, g: 0.96, b: 0.55 },
        function: Potions.enhancedStamina
    },
    {
        id: "runecraft:enhanced_strength_soaked_sponge",
        stacks: true,
        color: { r: 0.97, g: 0.47, b: 0.47 },
        function: Potions.enhancedStrength
    },
    {
        id: "runecraft:enhanced_swiftness_soaked_sponge",
        stacks: true,
        color: { r: 0.73, g: 0.96, b: 0.94 },
        function: Potions.enhancedSwiftness
    },
    {
        id: "runecraft:enhanced_teleportation_soaked_sponge",
        stacks: false,
        color: { r: 0.79, g: 0.48, b: 0.95 },
        function: Potions.enhancedTeleport
    },
    {
        id: "runecraft:fire_resistance_soaked_sponge",
        stacks: true,
        color: { r: 0.98, g: 0.67, b: 0.38 },
        function: Potions.fireResistance
    },
    {
        id: "runecraft:grow_soaked_sponge",
        stacks: true,
        color: { r: 0.89, g: 0.70, b: 0.97 },
        function: Potions.grow
    },
    {
        id: "runecraft:infested_soaked_sponge",
        stacks: true,
        color: { r: 0.62, g: 0.62, b: 0.62 },
        function: Potions.infested
    },
    {
        id: "runecraft:invisibility_soaked_sponge",
        stacks: true,
        color: { r: 0.54, g: 0.58, b: 0.54 },
        function: Potions.invisibility
    },
    {
        id: "runecraft:jump_soaked_sponge",
        stacks: true,
        color: { r: 0.52, g: 1, b: 0.65 },
        function: Potions.jumpBoost
    },
    {
        id: "runecraft:leap_soaked_sponge",
        stacks: false,
        color: { r: 0.51, g: 1, b: 0.87 },
        function: Potions.leap
    },
    {
        id: "runecraft:levitation_soaked_sponge",
        stacks: true,
        color: { r: 0.71, g: 0.42, b: 0.96 },
        function: Potions.levitation
    },
    {
        id: "runecraft:night_vision_soaked_sponge",
        stacks: true,
        color: { r: 0.31, g: 0.29, b: 0.59 },
        function: Potions.nightVision
    },
    {
        id: "runecraft:oozing_soaked_sponge",
        stacks: true,
        color: { r: 0.44, g: 0.87, b: 0.43 },
        function: Potions.oozing
    },
    {
        id: "runecraft:pig_transformation_soaked_sponge",
        stacks: true,
        color: { r: 0.95, g: 0.50, b: 1.0 },
        function: Potions.pigTransformation
    },
    {
        id: "runecraft:poison_soaked_sponge",
        stacks: true,
        color: { r: 0.39, g: 0.51, b: 0.36 },
        function: Potions.poison
    },
    {
        id: "runecraft:prayer_soaked_sponge",
        stacks: true,
        color: { r: 0.49, g: 0.82, b: 0.96 },
        function: Potions.prayer
    },
    {
        id: "runecraft:salmon_transformation_soaked_sponge",
        stacks: true,
        color: { r: 0.95, g: 0.50, b: 1.0 },
        function: Potions.salmonTransformation
    },
    {
        id: "runecraft:self_destruct_soaked_sponge",
        stacks: false,
        color: { r: 0.71, g: 0.4, b: 0.36 },
        function: Potions.selfDestruct
    },
    {
        id: "runecraft:shrink_soaked_sponge",
        stacks: true,
        color: { r: 0.51, g: 0.95, b: 0.63 },
        function: Potions.shrink
    },
    {
        id: "runecraft:slow_falling_soaked_sponge",
        stacks: true,
        color: { r: 0.78, g: 0.78, b: 0.70 },
        function: Potions.slowFalling
    },
    {
        id: "runecraft:slowness_soaked_sponge",
        stacks: true,
        color: { r: 0.38, g: 0.4, b: 0.49 },
        function: Potions.slowness
    },
    {
        id: "runecraft:stamina_soaked_sponge",
        stacks: true,
        color: { r: 1.0, g: 0.96, b: 0.55 },
        function: Potions.stamina
    },
    {
        id: "runecraft:strength_soaked_sponge",
        stacks: true,
        color: { r: 0.97, g: 0.47, b: 0.47 },
        function: Potions.strength
    },
    {
        id: "runecraft:surface_soaked_sponge",
        stacks: false,
        color: { r: 0.34, g: 0.34, b: 0.28 },
        function: Potions.surface
    },
    {
        id: "runecraft:swiftness_soaked_sponge",
        stacks: true,
        color: { r: 0.73, g: 0.96, b: 0.94 },
        function: Potions.swiftness
    },
    {
        id: "runecraft:teleportation_soaked_sponge",
        stacks: false,
        color: { r: 0.79, g: 0.48, b: 0.95 },
        function: Potions.teleport
    },
    {
        id: "runecraft:water_breathing_soaked_sponge",
        stacks: true,
        color: { r: 0.49, g: 0.65, b: 0.88 },
        function: Potions.waterBreathing
    },
    {
        id: "runecraft:weakness_soaked_sponge",
        stacks: true,
        color: { r: 0.42, g: 0.36, b: 0.48 },
        function: Potions.weakness
    },
    {
        id: "runecraft:weaving_soaked_sponge",
        stacks: true,
        color: { r: 0.48, g: 0.36, b: 0.36 },
        function: Potions.weaving
    },
    {
        id: "runecraft:wind_soaked_sponge",
        stacks: true,
        color: { r: 0.58, g: 0.65, b: 0.78 },
        function: Potions.windCharged
    }
]