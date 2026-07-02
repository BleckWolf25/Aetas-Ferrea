/*
 * @file master_crafting.js
 *
 * @version 1.0.0
 * @author Bleckwolf25
 * @license MIT
 *
 * @summary Aetas Ferrea - Unified Crafting & Logistics Controller
 *
 * @description BEHAVIOR:
 * - Centralizes all recipe modifications and removals into a single data-load event.
 * - Architecture: Implements sawmill-style efficiency and heavy door costs.
 * - Agriculture: Increases nutritional friction (e.g., complex bread).
 * - Survival: Mandates raw logs for structural items, manual cordage, and primitive hearths.
 * - Thermal: Overhauls basic, culinary, and industrial smelting components, forcing pre-existing thermal units.
 * - Automatically strips vanilla crafting logic for overhauled items to prevent exploits.
 *
 * @since 10/05/2026
 * @updated 07/06/2026
 */
(function () {
    // ---------- MAIN RECIPE CONTROLLER
    ServerEvents.recipes((event) => {
        // ==========================================
        // 0. GLOBAL RECIPE REMOVALS
        // ==========================================
        const removeRecipeOutputs = [
            "minecraft:bread",
            "minecraft:campfire",
            "minecraft:stick",
            "minecraft:chest",
            "minecraft:lantern",
            "minecraft:bucket",
            "minecraft:paper",
            "minecraft:book",
            "minecraft:white_bed",
            "minecraft:grindstone",
            "minecraft:shears",
            "minecraft:shield",
            "minecraft:iron_door",
            "minecraft:arrow",
            "farmersdelight:rope",
            "minecraft:furnace",
            "minecraft:smoker",
            "minecraft:blast_furnace",
            "minecraft:ender_eye",
            "legendarysurvivaloverhaul:canteen",
            "legendarysurvivaloverhaul:large_canteen",
            "legendarysurvivaloverhaul:cooler",
            "legendarysurvivaloverhaul:heater",
            "legendarysurvivaloverhaul:sewing_table"
        ];

        removeRecipeOutputs.forEach((itemId) => {
            event.remove({ output: itemId });
        });

        const woodTypes = [
            "oak", "spruce", "birch", "jungle", "acacia",
            "dark_oak", "mangrove", "cherry", "bamboo",
            "crimson", "warped"
        ];

        woodTypes.forEach((wood) => {
            // Remove vanilla door recipes dynamically
            event.remove({ output: `minecraft:${wood}_door` });
        });

        // ==========================================
        // 1. ARCHITECTURE & CONSTRUCTION
        // ==========================================
        woodTypes.forEach((type) => {
            // Sawmill Efficiency: Planks to Stairs (1:1 Ratio)
            event.stonecutting(`minecraft:${type}_stairs`, `minecraft:${type}_planks`)
                .id(`aetasferrea:efficient_${type}_stairs_stonecutting`);

            // Sawmill Efficiency: Planks to Slabs (1:2 Ratio)
            event.stonecutting(`2x minecraft:${type}_slab`, `minecraft:${type}_planks`)
                .id(`aetasferrea:efficient_${type}_slabs_stonecutting`);

            // Slab Recycling: Rebind slabs into full planks
            event.shaped(`minecraft:${type}_planks`, ["S", "S"], {
                S: `minecraft:${type}_slab`,
            }).id(`aetasferrea:recycled_${type}_planks`);

            // Heavy Timber Doors: Requires 6 full planks for a single door
            event.shaped(`1x minecraft:${type}_door`, [
                "PP ",
                "PP ",
                "PP "
            ], {
                P: `minecraft:${type}_planks`
            }).id(`aetasferrea:heavy_${type}_door`);
        });

        // Heavy Iron Portcullis
        event.shaped("1x minecraft:iron_door", [
            "II ",
            "II ",
            "II "
        ], {
            I: "minecraft:iron_ingot"
        }).id("aetasferrea:heavy_iron_door");

        // ==========================================
        // 2. NUTRITION & AGRICULTURE
        // ==========================================
        // Large Loaf Recipe
        event.shaped("minecraft:bread", ["WWW", "S  "], {
            W: "minecraft:wheat",
            S: "minecraft:sugar",
        }).id("aetasferrea:large_loaf");

        // Small Loaf / Bun Recipe
        event.shaped("minecraft:bread", ["WW", "SW"], {
            W: "minecraft:wheat",
            S: "minecraft:sugar",
        }).id("aetasferrea:small_loaf");


        // ==========================================
        // 3. PRIMITIVE SURVIVAL
        // ==========================================
        // Cordage
        event.shaped("1x farmersdelight:rope", ["S", "S"], {
            S: "farmersdelight:straw"
        }).id("aetasferrea:primitive_rope");

        // Carving string from straw (Damages the knife)
        event.shapeless("minecraft:string", ["farmersdelight:straw", "#forge:tools/knives"])
            .damageIngredient("#forge:tools/knives", 1)
            .id("aetasferrea:string_from_straw");

        // Primitive Hearth (Requires manual kindling and log bases)
        event.shaped("minecraft:campfire", ["SSS", "FTF", "LLL"], {
            S: "minecraft:stick",
            F: "minecraft:flint",
            T: "farmersdelight:straw",
            L: "#minecraft:logs",
        }).id("aetasferrea:primitive_hearth");

        // Flint Knapping
        event.shaped("minecraft:flint", ["G", "G", "G"], { G: "minecraft:gravel" }).id("aetasferrea:knapping_vertical");
        event.shaped("minecraft:flint", ["GGG"], { G: "minecraft:gravel" }).id("aetasferrea:knapping_horizontal");

        // ==========================================
        // 4. LOGISTICS & HEAVY COMPONENTS
        // ==========================================
        // Structural items demand solid logs, bypassing planks.
        event.shaped("16x minecraft:stick", ["L", "L"], {
            L: "#minecraft:logs"
        }).id("aetasferrea:heavy_sticks");

        // Standard Sticks (Restored: 2 planks = 4 sticks)
        event.shaped("4x minecraft:stick", ["P", "P"], {
            P: "#minecraft:planks"
        }).id("minecraft:stick");

        event.shaped("4x minecraft:chest", ["LLL", "L L", "LLL"], {
            L: "#minecraft:logs"
        }).id("aetasferrea:heavy_chest");

        // Re-routing hopper recycling
        event.smelting("6x minecraft:iron_nugget", "minecraft:hopper").id("aetasferrea:smelt_hopper");
        event.blasting("6x minecraft:iron_nugget", "minecraft:hopper").id("aetasferrea:blast_hopper");

        event.shaped("minecraft:lantern", [
            "NNN",
            "GTG",
            "NNN"
        ], {
            N: "minecraft:iron_nugget",
            G: "minecraft:glass_pane",
            T: "minecraft:torch"
        }).id("aetasferrea:reinforced_lantern");

        event.shaped("minecraft:bucket", [
            "I I",
            "P P",
            "PPP"
        ], {
            I: "minecraft:iron_ingot",
            P: "#minecraft:planks"
        }).id("aetasferrea:wood_braced_bucket");

        // Sewing table
        // Optimized: Wiped the unused 'B' key from map signature to satisfy pattern parser requirements
        event.shaped("legendarysurvivaloverhaul:sewing_table", [
            "IIP",
            "C I",
            "PPP"
        ], {
            C: "minecraft:chain",
            I: "minecraft:iron_ingot",
            P: "#minecraft:planks"
        }).id("aetasferrea:sewing_table");

        // ==========================================
        // 5. SCHOLARSHIP & COMFORTS
        // ==========================================
        // Dense paper processing
        event.shaped("4x minecraft:paper", ["SS", "SS"], {
            S: "minecraft:sugar_cane"
        }).id("aetasferrea:dense_paper");

        // Heavy leather binding
        event.shapeless("minecraft:book", ["minecraft:leather", "3x minecraft:paper"])
            .id("aetasferrea:bound_book");

        // Craftable Name Tag (Ink/Charcoal)
        event.shaped("minecraft:name_tag", [
            "S  ",
            " L ",
            "  I"
        ], {
            S: "minecraft:string",
            L: "minecraft:leather",
            I: ["minecraft:ink_sac", "minecraft:charcoal"]
        }).id("aetasferrea:craftable_name_tag");

        // Canvas Bedding
        event.shaped("minecraft:white_bed", ["CCC", "PPP"], {
            C: "farmersdelight:canvas",
            P: "#minecraft:planks",
        }).id("aetasferrea:canvas_bed");

        event.shaped("minecraft:grindstone", [
            " S ",
            "LIL",
            "L L"
        ], {
            S: "minecraft:smooth_stone",
            I: "minecraft:iron_ingot",
            L: "#minecraft:logs"
        }).id("aetasferrea:heavy_grindstone");

        event.shaped("minecraft:shears", [
            " I ",
            "N L",
            "   "
        ], {
            I: "minecraft:iron_ingot",
            N: "minecraft:iron_nugget",
            L: "minecraft:leather"
        }).id("aetasferrea:leather_grip_shears");

        // ==========================================
        // 6. DEFENSE
        // ==========================================
        event.shaped("minecraft:shield", [
            "INI",
            "PPP",
            "L L"
        ], {
            I: "minecraft:iron_ingot",
            N: "minecraft:iron_nugget",
            P: "#minecraft:logs",
            L: "minecraft:leather"
        }).id("aetasferrea:heavy_infantry_shield");


        // ==========================================
        // 7. THERMAL PROCESSING & METALLURGY
        // ==========================================
        // The Masonry Furnace
        event.shaped("minecraft:furnace", [
            "CCC",
            "CFC",
            "MMM"
        ], {
            C: "minecraft:cobblestone",
            F: "minecraft:campfire",
            M: "minecraft:clay_ball"
        }).id("minecraft:furnace");

        // The Smokehouse (Smoker)
        event.shaped("minecraft:smoker", [
            "WWW",
            "WFW",
            "GGG"
        ], {
            W: "#minecraft:logs",
            F: "minecraft:furnace",
            G: "minecraft:iron_nugget"
        }).id("minecraft:smoker");

        // The Refractory Blast Furnace
        event.shaped("minecraft:blast_furnace", [
            "III",
            "BFB",
            "SMS"
        ], {
            I: "minecraft:iron_ingot",
            B: "minecraft:bricks",
            F: "minecraft:furnace",
            M: "minecraft:charcoal",
            S: "minecraft:smooth_stone"
        }).id("minecraft:blast_furnace");

        // ==========================================
        // 8. HYDRATION CONTAINERS
        // ==========================================
        // The Leather Costrel (Small Canteen)
        event.shaped("legendarysurvivaloverhaul:canteen", [
            " L ",
            "LCL",
            " R "
        ], {
            L: "minecraft:leather",
            C: "minecraft:charcoal",
            R: "farmersdelight:rope"
        }).id("aetasferrea:canteen");

        // The Coopered Traveler's Cask (Large Canteen)
        event.shaped("legendarysurvivaloverhaul:large_canteen", [
            " N ",
            "SCS",
            " L "
        ], {
            N: "minecraft:iron_nugget",
            S: "#minecraft:wooden_slabs",
            L: "minecraft:leather",
            C: "legendarysurvivaloverhaul:canteen"
        }).id("aetasferrea:large_canteen");
    });
})();