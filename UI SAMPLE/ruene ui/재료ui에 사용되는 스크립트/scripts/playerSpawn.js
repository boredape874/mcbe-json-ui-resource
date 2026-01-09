import { system, world } from '@minecraft/server';
import { initializePlayer } from './functions/scoreboardsAndProperties';
world.afterEvents.playerSpawn.subscribe((eventData) => {
    const player = eventData.player;
    const initialSpawn = eventData.initialSpawn;
    //reset passive health regen
    player.__passiveHealthRegeneration = 400;
    player.setDynamicProperty('health', player.getComponent('minecraft:health').currentValue);
    player.setDynamicProperty('stealing', false);
    if(initialSpawn) {
        player.runCommand('gamerule naturalregeneration false');
        player.onScreenDisplay.setActionBar('');
        player.setDynamicProperty('cooldown', 0);
        player.setDynamicProperty('entity_id', player.id);
        player.setDynamicProperty(`ths1`, 4);
        player.setDynamicProperty(`ths2`, 4);
        player.setDynamicProperty(`ths3`, 4);

        initializePlayer(player);

        const welcomeMessage = system.runInterval(() => {
            const velocity = player?.getVelocity();
            if(!player.isValid) return;
            if(velocity.x > 0 || velocity.y > 0 || velocity.z > 0) {
                player.sendMessage(`§o§7%message.welcome1 §6${player.name}§7. %message.welcome2`);
                system.clearRun(welcomeMessage);
            }
        }, 1)

        system.runInterval(() => {
            if(player?.getDynamicProperty('world_messages')) player?.sendMessage(`§o§7%system.message${Math.round(Math.random() * 7) + 1}`);
        }, 36000)
    }
})