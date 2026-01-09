import { system, world } from "@minecraft/server";

export function systemMessages() {
    system.runInterval(() => {
        let players = world.getPlayers();
        for(const currentPlayer of players) {
            currentPlayer.sendMessage(`\uE1FE§o§7%system.message${Math.round(Math.random() * 7) + 1}`)
        }
    }, 36000)
    return;
}

export function welcomeMessage(player) {
    const welcomeMessage = system.runInterval(() => {
        if(player.getVelocity().x > 0 || player.getVelocity().y > 0 || player.getVelocity().z > 0) {
            player.sendMessage(`§o§7%message.welcome1§6 ${player.name}§7. %message.welcome2`);
            system.clearRun(welcomeMessage);
        }
    }, 1)
    return;
}
