import { ItemStack, system, world } from "@minecraft/server";

/*
Disclaimer: While this allows you to simulate the important features of a vanilla jukebox, certain capabilities that are still limited that cannot be recreated are described below
1.Cannot cancel piston push (I have implemented a new behavior to pop out the music disc if the jukebox is pushed)
2.If two jukeboxes are both playing the same soundtrack, the soundtrack will only be stopped if the most RECENTLY placed jukebox was destroyed (all others continue to play particles, but will no longer be the source of the sound)
3.Does not support redstone 
4.Does not support Allay duplication
5.Cannot support Note block functionality
6.Does not support parrot and allay dancing
7.furnace fuel is currently not supported as a component or via scripting and cannot be replicated
8.Now playing text is not at the same offset as the vanilla jukebox
9.Now playing color is not the same as vanilla

re #4, it is possible to support it via dynamic properties and an interval system, but this would take significantly more work than what I would like to showcase
re #6, it is possible to support parrot and allay dancing, but for the same reason as above, I did not implement this feature.

To add your own music disc, add it to the tracks object array at the bottom of the file. To ensure that your custom disc is recognized, you must give it the custom tag "minecraft:music_disc"
quick reference if you want to change the block identifier, highlight this and click ctrl+l and change it to your identifier : 'runecraft:jukebox'
*/

export function jukeboxInteract(player, block, dimension) {
    const permutation = block.permutation;
    const location = block.location;

    const currentMusicDisc =  getCurrentTrackIndex(permutation); //current music disc in jukebox (-1 if none)

    //music disc was in jukebox at the time of interact and is dropped
    if(currentMusicDisc > 0) {
        dropDisc(dimension, tracks[(currentMusicDisc - 1)].itemIdentifier, {x:location.x + 0.5, y:location.y + 1.4, z:location.z + 0.5}); 
        setTrack(block, permutation, 0);
        stopMusic(dimension, location, tracks[(currentMusicDisc - 1)].sound);
        return;
    }

    const inventory = player.getComponent('minecraft:inventory').container;
    const heldItem = inventory.getItem(player.selectedSlotIndex);
    if(!heldItem?.hasTag('minecraft:music_disc')) return; //player is not holding a music disc


    //loop through tracks until we find the music disc we have in our hand
    const heldItemTypeId = heldItem.typeId;
    for(const track of tracks) {

        //track found, take item from held slot, play sound, start particle
        if(heldItemTypeId == track.itemIdentifier) {
            if(player.getGameMode() != 'Creative') inventory.setItem(player.selectedSlotIndex, null);
            dimension.playSound(track.sound, location)
            setTrack(block, permutation, track.id);
            startParticleTimer(dimension, location, track.tickDuration);
            player.onScreenDisplay.setActionBar({translate: `§d${track.actionbarText}\n\n\n\n\n\n`});
        }
    }
    return;
}

export function jukeboxDestroy(destroyedBlock, location, dimension) {
    const currentMusicDisc =  getCurrentTrackIndex(destroyedBlock); //current music disc in jukebox (-1 if none)

    //music disc was in jukebox at the time of interact and is dropped
    if(currentMusicDisc > 0) {
        dropDisc(dimension, tracks[(currentMusicDisc - 1)].itemIdentifier, {x:location.x + 0.5, y:location.y + 1.4, z:location.z + 0.5}); 
        stopMusic(dimension, location, tracks[(currentMusicDisc - 1)].sound);
        return;
    }
}

//drops music disc
function dropDisc(dimension, item, location) {
    system.run(() => {
        return dimension.spawnItem(new ItemStack(`${item}`, 1), location);
    })
}

//returns the index of the current track/record in the jukebox
function getCurrentTrackIndex(permutation) {
    return permutation.getState('runecraft:onesValue') + permutation.getState('runecraft:tensValue') * 10;
}

//sets the onesValue and tensValue block states to their respective values
function setTrack(block, permutation, track) {
    return block.setPermutation(permutation.withState('runecraft:onesValue', track % 10).withState('runecraft:tensValue', Math.floor(track / 10) % 10))
}

//stops the music that was being played in the jukebox for all nearby players
function stopMusic(dimension, location, sound) {
    
    //playSound does not accept a volume of 0, so we set it to an arbitrarily but incredibly small number so that it is inaudible to all but the superhuman
    system.run(() => {
        return dimension.playSound(sound, location, { volume: 0.00000001 })
    })
}

function startParticleTimer(dimension, location, duration) {
    let timePassed = 0;
    let ticksPassedAfterMoving = 0;
    const particleLocation = {x:location.x + 0.5, y:location.y + 1.2, z: location.z + 0.5};
    const musicParticle = system.runInterval(() => {
        const blockAtLocation = dimension.getBlock(location);

        //block was moved via piston
        if(blockAtLocation.typeId != 'runecraft:jukebox') {
            const nearbyBlocks = [blockAtLocation.above(), blockAtLocation.below(), blockAtLocation.north(), blockAtLocation.east(), blockAtLocation.south(), blockAtLocation.west()];
            ticksPassedAfterMoving++;
            for(const block of nearbyBlocks) {
                if(block.typeId != 'runecraft:jukebox') continue;
                jukeboxDestroy(block.permutation, block.location, dimension); 
                setTrack(block, block.permutation, 0);
                system.clearRun(musicParticle);
            }
        }

        if(ticksPassedAfterMoving > 3 || getCurrentTrackIndex(blockAtLocation?.permutation) <= 0 || timePassed == duration) (system.clearRun(musicParticle)); //stops playing particles if 1.The jukebox has been emptied, 2.the jukebox was moved, or 3.the music disc has finished playing
        if(timePassed % 20 == 0) dimension.spawnParticle('runecraft:music_note', particleLocation); //play particle every 20 ticks
        timePassed++;
    }, 1)
    return;
}

//list of all tracks (Supports up to 98)
//minecraft runs at 20 ticks per second, tickDuration is used for managing the particle
const tracks = [
    {
        id: 1,
        itemIdentifier: 'minecraft:music_disc_11',
        tickDuration: 1420,
        sound: 'record.11',
        actionbarText: `%record.playing11`
    },
    {
        id: 2,
        itemIdentifier: 'minecraft:music_disc_13',
        tickDuration: 3560,
        sound: 'record.13',
        actionbarText: `%record.playing13`
    },
    {
        id: 3,
        itemIdentifier: 'minecraft:music_disc_5',
        tickDuration: 3560,
        sound: 'record.5',
        actionbarText: `%record.playing5`
    },
    {
        id: 4,
        itemIdentifier: 'minecraft:music_disc_blocks',
        tickDuration: 6900,
        sound: 'record.blocks',
        actionbarText: `%record.playingBlocks`
    },
    {
        id: 5,
        itemIdentifier: 'minecraft:music_disc_cat',
        tickDuration: 3700,
        sound: 'record.cat'
    },
    {
        id: 6,
        itemIdentifier: 'minecraft:music_disc_chirp',
        tickDuration: 3700,
        sound: 'record.chirp',
        actionbarText: `%record.playingChirp`
    },
    {
        id: 7,
        itemIdentifier: 'minecraft:music_disc_creator',
        tickDuration: 3520,
        sound: 'record.creator',
        actionbarText: `%record.playingCreator`
    },
    {
        id: 8,
        itemIdentifier: 'minecraft:music_disc_creator_music_box',
        tickDuration: 1460,
        sound: 'record.creator_music_box',
        actionbarText: `%record.playingCreatorMusicBox`
    },
    {
        id: 9,
        itemIdentifier: 'minecraft:music_disc_far',
        tickDuration: 3480,
        sound: 'record.far',
        actionbarText: `%record.playingFar`
    },
    {
        id: 10,
        itemIdentifier: 'minecraft:music_disc_mall',
        tickDuration: 3940,
        sound: 'record.mall',
        actionbarText: `%record.playingMall`
    },
    {
        id: 11,
        itemIdentifier: 'minecraft:music_disc_mellohi',
        tickDuration: 1920,
        sound: 'record.mellohi',
        actionbarText: `%record.playingMellohi`
    },
    {
        id: 12,
        itemIdentifier: 'minecraft:music_disc_otherside',
        tickDuration: 3900,
        sound: 'record.otherside',
        actionbarText: `%record.playingOtherside`
    },
    {
        id: 13,
        itemIdentifier: 'minecraft:music_disc_pigstep',
        tickDuration: 2960,
        sound: 'record.pigstep',
        actionbarText: `%record.playingPigstep`
    },
    {
        id: 14,
        itemIdentifier: 'minecraft:music_disc_precipice',
        tickDuration: 5980,
        sound: 'record.precipice',
        actionbarText: `%record.playingPrecipice`
    },
    {
        id: 15,
        itemIdentifier: 'minecraft:music_disc_relic',
        tickDuration: 4360,
        sound: 'record.relic',
        actionbarText: `%record.playingRelic`
    },
    {
        id: 16,
        itemIdentifier: 'minecraft:music_disc_stal',
        tickDuration: 3000,
        sound: 'record.stal',
        actionbarText: `%record.playingStal`
    },
    {
        id: 17,
        itemIdentifier: 'minecraft:music_disc_strad',
        tickDuration: 3760,
        sound: 'record.strad',
        actionbarText: `%record.playingStrad`
    },
    {
        id: 18,
        itemIdentifier: 'minecraft:music_disc_wait',
        tickDuration: 4740,
        sound: 'record.wait',
        actionbarText: `%record.playingWait`
    },
    {
        id: 19,
        itemIdentifier: 'minecraft:music_disc_ward',
        tickDuration: 5020,
        sound: 'record.ward',
        actionbarText: `%record.playingWard`
    },
    {
        id: 20,
        itemIdentifier: 'runecraft:adventure',
        tickDuration: 3080,
        sound: 'record.adventure',
        actionbarText: `%record.playingAdventure`
    },
    {
        id: 21,
        itemIdentifier: 'runecraft:barbarianism',
        tickDuration: 5460,
        sound: 'record.barbarianism',
        actionbarText: `%record.playingBarbarianism`
    },
    {
        id: 22,
        itemIdentifier: 'runecraft:beneath_the_stronghold',
        tickDuration: 3360,
        sound: 'record.beneath_the_stronghold',
        actionbarText: `%record.playingBeneathTheStronghold`
    },
    {
        id: 23,
        itemIdentifier: 'runecraft:dogs_of_war',
        tickDuration: 6920,
        sound: 'record.dogs_of_war',
        actionbarText: `%record.playingDogsOfWar`
    },
    {
        id: 24,
        itemIdentifier: 'runecraft:end',
        tickDuration: 3820,
        sound: 'record.end',
        actionbarText: `%record.playingEnd`
    },
    {
        id: 25,
        itemIdentifier: 'runecraft:jungle_trouble',
        tickDuration: 4640,
        sound: 'record.jungle_trouble',
        actionbarText: `%record.playingJungleTrouble`
    },
    {
        id: 26,
        itemIdentifier: 'runecraft:medieval',
        tickDuration: 4820,
        sound: 'record.medieval',
        actionbarText: `%record.playingMedieval`
    },
    {
        id: 27,
        itemIdentifier: 'runecraft:nether_realm',
        tickDuration: 3900,
        sound: 'record.nether_realm',
        actionbarText: `%record.playingNetherRealm`
    },
    {
        id: 28,
        itemIdentifier: 'runecraft:out_at_the_mines',
        tickDuration: 3960,
        sound: 'record.out_at_the_mines',
        actionbarText: `%record.playingOutAtTheMines`
    },
    {
        id: 29,
        itemIdentifier: 'runecraft:pharaoh_tomb',
        tickDuration: 4420,
        sound: 'record.pharaoh_tomb',
        actionbarText: `%record.playingPharaohTomb`
    },
    {
        id: 30,
        itemIdentifier: 'runecraft:sea_shanty',
        tickDuration: 2540,
        sound: 'record.sea_shanty',
        actionbarText: `%record.playingSeaShanty`
    },
    {
        id: 31,
        itemIdentifier: 'runecraft:spooky',
        tickDuration: 4440,
        sound: 'record.spooky',
        actionbarText: `%record.playingSpooky`
    },
    {
        id: 32,
        itemIdentifier: 'runecraft:stratosphere',
        tickDuration: 4640,
        sound: 'record.stratosphere',
        actionbarText: `%record.playingStratosphere`
    },
    {
        id: 33,
        itemIdentifier: 'runecraft:village',
        tickDuration: 4300,
        sound: 'record.village',
        actionbarText: `%record.playingVillage`
    },
    {
        id: 34,
        itemIdentifier: 'runecraft:zamorak_zoo',
        tickDuration: 3620,
        sound: 'record.zamorak_zoo',
        actionbarText: `%record.playingZamorakZoo`
    },
    {
        id: 35,
        itemIdentifier: 'minecraft:music_disc_tears',
        tickDuration: 3500,
        sound: 'record.tears',
        actionbarText: `%record.playingTears`
    },
    {
        id: 36,
        itemIdentifier: 'minecraft:music_disc_lava_chicken',
        tickDuration: 2700,
        sound: 'record.lava_chicken',
        actionbarText: `%record.lavaChicken`
    }
]



/* 

PUT THIS IN YOUR LANG FILE - actionbarText

record.playingCreatorMusicBox=Now Playing: Lena Raine - Creator (Music Box)
record.playingCreator=Now Playing: Lena Raine - Creator
record.playingOtherside=Now Playing: Lena Raine - Otherside
record.playingPigstep=Now Playing: Lena Raine - Pigstep
record.playingPrecipice=Now Playing: Aaron Cherof - Precipice
record.playingRelic=Now Playing: Aaron Cherof - Relic
record.playing11=Now Playing: C418 - 11
record.playing13=Now Playing: C418 - 13
record.playing5=Now Playing: C418 - 5
record.playingStal=Now Playing: C418 - Stal
record.playingWait=Now Playing: C418 - Wait
record.playingStrad=Now Playing: C418 - Strad
record.playingFar=Now Playing: C418 - Far
record.playingMall=Now Playing: C418 - Mall
record.playingBlocks=Now Playing: C418 - Blocks
record.playingCat=Now Playing: C418 - Cat
record.playingChirp=Now Playing: C418 - Chirp
record.playingMellohi=Now Playing: C418 - Mellohi
record.playingWard=Now Playing: C418 - Ward
*/