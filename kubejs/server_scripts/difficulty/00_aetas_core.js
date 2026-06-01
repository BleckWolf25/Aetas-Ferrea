// Priority: 100
global.aetas = {
    getServerDays: function(level) {
        return Math.floor(level.getDayTime() / 24000);
    },
    isHostileHumanoid: function(type) {
        return type === "minecraft:zombie" || type === "minecraft:skeleton" || type === "minecraft:drowned" || type === "minecraft:husk" || type === "minecraft:vindicator";
    }
};