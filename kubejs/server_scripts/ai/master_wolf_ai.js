/*
 * @file master_wolf_ai.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Master Wolf AI Controller
 *
 * @description BEHAVIOR:
 * - Overhauls wolf logic, creating intelligent pack predators and loyal hounds.
 * - Employs localized bounding-box queries for pack rally and threat assessment.
 * - Enforces a strict 2-wolf tame limit; excess wolves are rejected and turn hostile.
 * - Implements tactical retreat (Fleeing), Stun bites, and Stealth follow mechanics.
 * - Extracted global entity sweeps to preserve server TPS.
 *
 * @since 20/05/2026
 * @updated 30/05/2026
 */
(function() {
// ---------- IMPORTS & CONSTANTS
const $Wolf = Java.loadClass("net.minecraft.world.entity.animal.Wolf");
const $Monster = Java.loadClass("net.minecraft.world.entity.monster.Monster");
const $FollowOwnerGoal = Java.loadClass("net.minecraft.world.entity.ai.goal.FollowOwnerGoal");
const $LeapAtTargetGoal = Java.loadClass("net.minecraft.world.entity.ai.goal.LeapAtTargetGoal");

const PACK_ALERT_RADIUS = 16;
const FLEE_HEALTH_RATIO = 0.3;

/** 
 * Helper: Rapid Distance Squared Calculation 
 * Prevents expensive Math.sqrt calls in high-frequency loops.
 */
const distSq = (a, b) => {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = a.z - b.z;
    return dx * dx + dy * dy + dz * dz;
};

// ---------- 1. GLOBAL INITIALIZATION HOOK
EntityEvents.spawned((event) => {
    const { entity, server } = event;

    if (entity.type !== "minecraft:wolf") return;

    // Run initialization once per entity lifecycle
    if (!entity.tags.contains("aetas_initialized")) {
        entity.addTag("aetas_initialized");

        server.scheduleInTicks(1, () => {
            if (!entity.isAlive()) return;

            // Enforce Pehkui scale natively
            server.runCommandSilent(`scale set 1.5 ${entity.uuid.toString()}`);

            // Strict 25% isolated aggression roll (No universal anger broadcast)
            if (!entity.isTame() && Math.random() < 0.25) {
                entity.addTag("aggressive_predator");
            }
        });
    }
});

// ---------- 2. COMBAT & PACK INTERACTIONS
EntityEvents.hurt((event) => {
    const { entity, source, level } = event;
    const attacker = source.actual || source.entity;

    if (!attacker) return;

    // ---------- CASE A: THE WOLF IS THE TARGET
    if (entity.type === "minecraft:wolf") {

        // Friendly Fire Protection (Player -> Own Wolf)
        if (entity.isTame() && attacker.isPlayer() && !attacker.isCrouching()) {
            const ownerUUID = entity.getOwnerUUID();
            if (ownerUUID != null && ownerUUID.toString() === attacker.uuid.toString()) {
                event.cancel();
                return;
            }
        }

        // Friendly Fire Protection (Wolf -> Wolf, Same Owner)
        if (entity.isTame() && attacker.isTame() && attacker.type === "minecraft:wolf") {
            const ownerA = entity.getOwnerUUID();
            const ownerB = attacker.getOwnerUUID();
            if (ownerA && ownerB && ownerA.toString() === ownerB.toString()) {
                event.cancel();
                return;
            }
        }

        // Pack Rally Logic (Acoustic Query)
        level.getEntitiesOfClass($Wolf, entity.boundingBox.inflate(PACK_ALERT_RADIUS), (w) =>
            w.uuid.toString() !== entity.uuid && w.getTarget() == null && w.health / w.maxHealth >= FLEE_HEALTH_RATIO
        ).forEach((packMember) => {
            const bothWild = !packMember.isTame() && !entity.isTame();
            let samePack = false;

            if (packMember.isTame() && entity.isTame()) {
                const oA = packMember.getOwnerUUID();
                const oB = entity.getOwnerUUID();
                samePack = oA != null && oB != null && oA.toString() === oB.toString();
            }

            if ((bothWild || samePack) && !packMember.isOrderedToSit()) {
                // SELF-DEFENSE CLAUSE: Do not rally neutral wolves to defend a man-eater
                if (bothWild && entity.tags.contains("aggressive_predator") && attacker.isPlayer()) {
                    return;
                }
                packMember.setTarget(attacker);
            }
        });

        // Tactical Retreat logic
        if (entity.health / entity.maxHealth < FLEE_HEALTH_RATIO) {
            entity.potionEffects.add("minecraft:speed", 200, 2);
            entity.setTarget(null);
            if (entity.isOrderedToSit()) entity.setOrderedToSit(false);

            if (attacker) {
                if (entity.isTame()) {
                    const owner = entity.getOwner();
                    if (owner && attacker.isLiving() && attacker.isMob()) attacker.setTarget(owner);
                } else if (attacker.isLiving() && attacker.isMob() && attacker.getTarget() === entity) {
                    attacker.setTarget(null);
                }

                const dx = entity.x - attacker.x;
                const dz = entity.z - attacker.z;
                const dist = Math.sqrt(dx * dx + dz * dz);
                if (dist > 0.1) {
                    entity.getNavigation().moveTo(entity.x + (dx / dist) * 24, entity.y, entity.z + (dz / dist) * 24, 1.6);
                }
            }
        }
    }

    // ---------- CASE B: THE WOLF IS THE ATTACKER
    if (attacker.type === "minecraft:wolf" && entity.isLiving()) {

        // CREATIVE IMMUNITY
        if (entity.isPlayer() && (entity.isCreative() || entity.isSpectator())) return;

        entity.potionEffects.add("minecraft:slowness", 40, 1);

        // Stun Application Toggle
        let canStun = attacker.persistentData.getBoolean("can_stun");
        if (!attacker.persistentData.contains("can_stun")) canStun = true;

        if (canStun) {
            entity.potionEffects.add("shield_overhaul:stun", 20);
            attacker.persistentData.putBoolean("can_stun", false);
        } else {
            attacker.persistentData.putBoolean("can_stun", true);
        }

        // Tamed Wolf Pre-Emptive Attack Cancel
        if (attacker.isTame() && entity.isAnimal() && !entity.persistentData.contains("attacked_by_owner")) {
            attacker.setTarget(null);
            event.cancel();
        }
    }

    // ---------- CASE C: OWNER PROTECTION COMMANDS
    if (entity.isPlayer() && attacker.type !== "minecraft:wolf") {
        level.getEntitiesOfClass($Wolf, entity.boundingBox.inflate(PACK_ALERT_RADIUS), (w) =>
            w.isTame() && w.getOwnerUUID() != null && w.getOwnerUUID().toString() === entity.uuid.toString() && !w.isOrderedToSit() && w.getTarget() == null && w.health / w.maxHealth >= FLEE_HEALTH_RATIO
        ).forEach(wolf => wolf.setTarget(attacker));
    }

    if (entity.isAnimal() && attacker.isPlayer()) {
        entity.persistentData.putBoolean("attacked_by_owner", true);
        level.getEntitiesOfClass($Wolf, entity.boundingBox.inflate(PACK_ALERT_RADIUS), (w) =>
            w.isTame() && w.getOwnerUUID() != null && w.getOwnerUUID().toString() === attacker.uuid.toString()
        ).forEach(wolf => wolf.setTarget(entity));
    }
});


// ---------- 3. PREY CONSUMPTION
EntityEvents.death((event) => {
    const { entity, source, level } = event;
    const killer = source.actual || source.entity;

    if (killer && killer.type === "minecraft:wolf" && entity.isAnimal()) {
        killer.potionEffects.add("minecraft:regeneration", 100, 0, false, false);
        level.spawnParticles('minecraft:heart', true, entity.x, entity.y + 0.5, entity.z, 0.2, 0.2, 0.2, 5, 0.05);
    }
});


// ---------- 4. TICK MONITOR: THREATS & PACK LIMITS
PlayerEvents.tick((event) => {
    const { player, level, server } = event;

    // Only process once per second (20 ticks) to maintain TPS.
    if (player.age % 20 !== 0 || !player.isAlive()) return;

    let allWolves = level.getEntitiesOfClass($Wolf, player.boundingBox.inflate(64));
    let ownedWolves = [];
    let hounds = [];

    allWolves.forEach((wolf) => {
        // LAZY INITIALIZATION FALLBACK
        if (!wolf.tags.contains("aetas_initialized")) {
            wolf.addTag("aetas_initialized");
            server.runCommandSilent(`scale set 1.5 ${wolf.uuid.toString()}`);

            if (!wolf.isTame() && Math.random() < 0.25) {
                wolf.addTag("aggressive_predator");
            }
        }

        const isTame = wolf.isTame();

        // DYNAMIC HEALTH ENFORCER (Tamed = 20 HP, Wild = 14 HP)
        const expectedMaxHealth = isTame ? 20.0 : 14.0;
        const healthAttr = wolf.getAttribute("minecraft:generic.max_health");

        if (healthAttr && healthAttr.getBaseValue() !== expectedMaxHealth) {
            healthAttr.setBaseValue(expectedMaxHealth);
            if (wolf.health > expectedMaxHealth) {
                wolf.health = expectedMaxHealth;
            }
        }

        const dSq = distSq(wolf, player);
        const ownerUUID = wolf.getOwnerUUID();
        const ownsThis = isTame && ownerUUID != null && ownerUUID.toString() === player.uuid.toString();

        if (ownsThis) {
            ownedWolves.push(wolf);
            // Hound qualifications: Not sitting, healthy, within 24 blocks (576 dSq)
            if (!wolf.isOrderedToSit() && wolf.health / wolf.maxHealth >= FLEE_HEALTH_RATIO && dSq <= 576.0) {
                hounds.push(wolf);
            }
        }
        // Wild Predator Sight Detection (16 blocks -> 256 dSq)
        else if (!isTame && wolf.tags.contains("aggressive_predator") && wolf.getTarget() == null && dSq <= 256.0) {
            if (!player.isCreative() && !player.isSpectator()) {
                wolf.setTarget(player);
                player.statusMessage = "§cAn aggressive wolf spots you!";
            }
        }
    });

    // ---------- PACK LIMIT ENFORCER
    if (ownedWolves.length > 2) {
        player.statusMessage = "§cYou cannot command more than 2 wolves. The pack rejects the excess.";

        // Convert excess wolves back into hostile predators
        for (let i = 2; i < ownedWolves.length; i++) {
            let extraWolf = ownedWolves[i];
            extraWolf.setTame(false);
            extraWolf.setOwnerUUID(null);
            if (extraWolf.isOrderedToSit()) extraWolf.setOrderedToSit(false);

            extraWolf.addTag("aggressive_predator");
            if (!player.isCreative() && !player.isSpectator()) {
                extraWolf.setTarget(player);
            }
        }
    }

    // ---------- HOUND THREAT TARGETING
    if (hounds.length > 0) {
        // Search for non-creeper monsters within a 10-block radius of the player
        let threats = Array.from(level.getEntitiesOfClass($Monster, player.boundingBox.inflate(10), (m) =>
            m.isAlive() && m.type !== "minecraft:creeper"
        ));

        if (threats.length > 0) {
            // Sort to find the closest threat to the player
            threats.sort((a, b) => distSq(a, player) - distSq(b, player));
            let primaryThreat = threats[0];

            hounds.forEach((wolf) => {
                let currentTarget = wolf.getTarget();

                // Drop dead or out-of-bounds targets (32 blocks -> 1024 dSq)
                if (currentTarget) {
                    if (!currentTarget.isAlive() || distSq(wolf, currentTarget) > 1024.0 || distSq(player, currentTarget) > 1024.0) {
                        wolf.setTarget(null);
                        currentTarget = null;
                    }
                }

                // Intercept logic: If no target, or new threat is significantly closer than current target
                if (!currentTarget || distSq(wolf, primaryThreat) < distSq(wolf, currentTarget) * 0.5) {
                    wolf.setTarget(primaryThreat);
                }
            });
        }
    }
});

// ---------- 5. AI GOAL OVERRIDES
EntityJSEvents.addGoalSelectors("minecraft:wolf", (event) => {
    // Strip vanilla pathfinding
    event.removeGoals((ctx) => ctx.goal instanceof $FollowOwnerGoal);
    event.removeGoals((ctx) => ctx.goal instanceof $LeapAtTargetGoal);

    // Custom Stealth & Teleport Goal
    event.customGoal("strict_follow_owner", 1,
        (mob) => {
            if (!mob.isTame() || mob.isOrderedToSit()) return false;
            const owner = mob.getOwner();
            if (!owner) return false;

            // Stealth radius vs Sprint radius
            if (owner.isCrouching()) return distSq(mob, owner) > 4.0;
            return distSq(mob, owner) > 256.0;
        },
        (mob) => {
            if (!mob.isTame() || mob.isOrderedToSit()) return false;
            const owner = mob.getOwner();
            if (!owner) return false;

            if (owner.isCrouching()) return distSq(mob, owner) > 2.0;
            return distSq(mob, owner) > 16.0;
        },
        true,
        (mob) => {
            const owner = mob.getOwner();
            if (owner) mob.getNavigation().moveTo(owner, owner.isCrouching() ? 1.0 : 1.2);
        },
        (mob) => mob.getNavigation().stop(),
        true,
        (mob) => {
            if (mob.age % 10 !== 0) return;
            const owner = mob.getOwner();
            if (!owner) return;

            const dSq = distSq(mob, owner);

            // Stealth Logic
            if (owner.isCrouching()) {
                if (dSq > 4.0) {
                    mob.getNavigation().moveTo(owner, 1.0);
                    mob.setTarget(null); // Force wolves to ignore targets when sneaking
                }
                return;
            }

            // Cross-Chunk / Anti-Stuck Teleportation
            if (dSq > 1024.0) {
                mob.teleportTo(owner.level.dimension, owner.x, owner.y, owner.z, mob.yaw, mob.pitch);
            } else if (dSq > 16.0) {
                mob.getNavigation().moveTo(owner, 1.2);
            }
        }
    );
});
})();