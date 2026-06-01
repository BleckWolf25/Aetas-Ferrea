

> Minimal setups you can copy-paste to get things moving—starting with a tiny flying/floating mob you can build on.

---

## Minimal Flying/Floating Entity 🪽

#### 📜 Startup Script

```javascript
EntityJSEvents.attributes(event => {
    event.modify("kubejs:wyrm", attributes => {
        attributes.add("minecraft:generic.flying_speed", 3)
        attributes.add("minecraft:generic.movement_speed", 0.3)
    })
})
StartupEvents.registry("entity_type", event => {
    let builder = event.create('wyrm', "entityjs:mob")
    builder.setMoveControl(entity => global.setMoveControl(entity))
    builder.createNavigation(context => global.createNavigation(context))
    builder.mobCategory("ambient")
    builder.sized(1, 2)
    builder.isInvulnerableTo(context => global.isInvulnerableTo(context))
})
/**
 * 
 * @param {Internal.ContextUtils$DamageContext} context 
 * @returns 
 */
global.isInvulnerableTo = context => {
    return context.damageSource.getType() == 'fall';
}
let FlyingMoveControl = Java.loadClass("net.minecraft.world.entity.ai.control.FlyingMoveControl")
/**
 * 
 * @param {Internal.LivingEntity} entity 
 * @returns 
 */
global.setMoveControl = entity => {
    return new FlyingMoveControl(entity, 20, true)
}
/**
 * 
 * @param {Internal.ContextUtils$EntityLevelContext} context 
 * @returns 
 */
global.createNavigation = context => {
    let nav = EntityJSUtils.createFlyingPathNavigation(context.entity, context.level)
    nav.setCanFloat(true)
    nav.setCanOpenDoors(false)
    nav.setCanPassDoors(true)
    return nav
}
```

#### 📜 Server Script

```javascript
EntityJSEvents.addGoalSelectors("kubejs:wyrm", event => {
    event.waterAvoidingRandomFlying(1, 1)
    event.meleeAttack(1, 1, false)
})

let Player = Java.loadClass("net.minecraft.world.entity.player.Player")
EntityJSEvents.addGoals("kubejs:wyrm", event => {
    let mob = event.entity
    let followRange = mob.getAttribute("minecraft:generic.follow_range").value
    event.nearestAttackableTarget(1, Player, 20, true, false, mob => true, mob.boundingBox.inflate(followRange, 25, followRange))
})
```

<table>
  <tr>
    <td><strong>Move Control</strong></td>
    <td><code>FlyingMoveControl(entity, 20, true)</code> for smooth airborne steering.</td>
  </tr>
  <tr>
    <td><strong>Navigation</strong></td>
    <td>Flying path navigation with floating enabled and door-passing allowed.</td>
  </tr>
  <tr>
    <td><strong>Attributes</strong></td>
    <td>Sets <code>flying_speed</code> and <code>movement_speed</code> for responsive flight.</td>
  </tr>
  <tr>
    <td><strong>Goals</strong></td>
    <td>Random flying wander plus a basic melee attack loop.</td>
  </tr>
  <tr>
    <td><strong>Targeting</strong></td>
    <td>Targets the nearest player using the entity's follow range as a search radius.</td>
  </tr>
  <tr>
    <td><strong>Damage Immunity</strong></td>
    <td>Ignores fall damage via <code>isInvulnerableTo</code>.</td>
  </tr>
</table>

---
