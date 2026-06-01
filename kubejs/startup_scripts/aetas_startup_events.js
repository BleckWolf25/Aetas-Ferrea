// Priority: 100
ForgeEvents.onEvent('net.minecraftforge.event.entity.living.LivingConversionEvent$Pre', event => {
    let entity = event.getEntity();
    if (entity.type == 'minecraft:zombie') {
        // global is shared between startup and server
        if (global.aetas && global.aetas.getServerDays) {
            const days = global.aetas.getServerDays(entity.level);
            if (days <= 4) {
                event.setCanceled(true);
                // Drown damage instead of converting
                let damageSource = entity.damageSources().drown();
                entity.attack(damageSource, 100);
            }
        }
    }
});