import { world, system, ItemStack } from "@minecraft/server";
import { ActionFormData, ModalFormData } from "@minecraft/server-ui";
import { addItemStack, removeItemStack, getItemCount } from "../inventoryHelperFunctions";
/*
List of items that can be noted and their noted identifier.

We use hasDurability and hasEnchantments to determine whether we will check if the item is enchanted or not. Items that are enchanted or are not at full durability cannot be converted to noted items.

If an item was named, it will lose its name when noted.

*/
const notableItems = [
    
 { notableItem: "minecraft:acacia_chest_boat", notedItem: "runecraft:acacia_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/acacia_chest_boat_note" },
  { notableItem: "runecraft:adamant_axe", notedItem: "runecraft:adamant_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_axe_note" },
  { notableItem: "runecraft:adamant_boots", notedItem: "runecraft:adamant_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_boots_note" },
  { notableItem: "runecraft:adamant_helm", notedItem: "runecraft:adamant_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_helm_note" },
  { notableItem: "runecraft:adamant_hoe", notedItem: "runecraft:adamant_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_hoe_note" },
  { notableItem: "runecraft:adamant_horse_armor", notedItem: "runecraft:adamant_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_horse_armor_note" },
  { notableItem: "runecraft:adamant_pickaxe", notedItem: "runecraft:adamant_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_pickaxe_note" },
  { notableItem: "runecraft:adamant_platebody", notedItem: "runecraft:adamant_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_platebody_note" },
  { notableItem: "runecraft:adamant_platelegs", notedItem: "runecraft:adamant_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_platelegs_note" },
  { notableItem: "runecraft:adamant_shovel", notedItem: "runecraft:adamant_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_shovel_note" },
  { notableItem: "runecraft:adamant_sword", notedItem: "runecraft:adamant_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_sword_note" },
  { notableItem: "runecraft:adamant_spear", notedItem: "runecraft:adamant_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adamant_spear_note" },
  { notableItem: "runecraft:adventure", notedItem: "runecraft:adventure_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/adventure_note" },
  { notableItem: "runecraft:agility_skillcape", notedItem: "runecraft:agility_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/agility_skillcape_note" },
  { notableItem: "runecraft:attack_skillcape", notedItem: "runecraft:attack_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/attack_skillcape_note" },
  { notableItem: "minecraft:bamboo_chest_raft", notedItem: "runecraft:bamboo_chest_raft_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/bamboo_chest_raft_note" },
  { notableItem: "minecraft:bamboo_raft", notedItem: "runecraft:bamboo_raft_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/bamboo_raft_note" },
  { notableItem: "runecraft:barbarianism", notedItem: "runecraft:barbarianism_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/barbarianism_note" },
  { notableItem: "runecraft:below_potion_1", notedItem: "runecraft:below_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/below_potion_1_note" },
  { notableItem: "runecraft:below_potion_2", notedItem: "runecraft:below_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/below_potion_2_note" },
  { notableItem: "runecraft:below_potion_3", notedItem: "runecraft:below_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/below_potion_3_note" },
  { notableItem: "runecraft:below_potion_4", notedItem: "runecraft:below_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/below_potion_4_note" },
  { notableItem: "runecraft:beneath_the_stronghold", notedItem: "runecraft:beneath_the_stronghold_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/beneath_the_stronghold_note" },
  { notableItem: "minecraft:birch_chest_boat", notedItem: "runecraft:birch_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/birch_chest_boat_note" },
  { notableItem: "runecraft:black_axe", notedItem: "runecraft:black_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_axe_note" },
  { notableItem: "runecraft:black_boots", notedItem: "runecraft:black_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_boots_note" },
  { notableItem: "runecraft:black_helm", notedItem: "runecraft:black_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_helm_note" },
  { notableItem: "runecraft:black_hoe", notedItem: "runecraft:black_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_hoe_note" },
  { notableItem: "runecraft:black_horse_armor", notedItem: "runecraft:black_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_horse_armor_note" },
  { notableItem: "runecraft:black_pickaxe", notedItem: "runecraft:black_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_pickaxe_note" },
  { notableItem: "runecraft:black_platebody", notedItem: "runecraft:black_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_platebody_note" },
  { notableItem: "runecraft:black_platelegs", notedItem: "runecraft:black_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_platelegs_note" },
  { notableItem: "runecraft:black_shovel", notedItem: "runecraft:black_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_shovel_note" },
  { notableItem: "runecraft:black_spear", notedItem: "runecraft:black_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_spear_note" },
  { notableItem: "runecraft:black_sword", notedItem: "runecraft:black_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/black_sword_note" },
  { notableItem: "runecraft:blindness_potion_1", notedItem: "runecraft:blindness_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/blindness_potion_1_note" },
  { notableItem: "runecraft:blindness_potion_2", notedItem: "runecraft:blindness_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/blindness_potion_2_note" },
  { notableItem: "runecraft:blindness_potion_3", notedItem: "runecraft:blindness_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/blindness_potion_3_note" },
  { notableItem: "runecraft:blindness_potion_4", notedItem: "runecraft:blindness_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/blindness_potion_4_note" },
  { notableItem: "runecraft:blood_red_party_hat", notedItem: "runecraft:blood_red_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/blood_red_party_hat_note" },
  { notableItem: "minecraft:acacia_boat", notedItem: "runecraft:boat_acacia_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/boat_acacia_note" },
  { notableItem: "minecraft:birch_boat", notedItem: "runecraft:boat_birch_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/boat_birch_note" },
  { notableItem: "minecraft:dark_oak_boat", notedItem: "runecraft:boat_dark_oak_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/boat_dark_oak_note" },
  { notableItem: "minecraft:jungle_boat", notedItem: "runecraft:boat_jungle_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/boat_jungle_note" },
  { notableItem: "minecraft:oak_boat", notedItem: "runecraft:boat_oak_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/boat_oak_note" },
  { notableItem: "minecraft:spruce_boat", notedItem: "runecraft:boat_spruce_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/boat_spruce_note" },
  { notableItem: "minecraft:bordure_indented_banner_pattern", notedItem: "runecraft:bordure_indented_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/bordure_indented_banner_pattern_note" },
  { notableItem: "minecraft:bow", notedItem: "runecraft:bow_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/bow_note" },
  { notableItem: "runecraft:bronze_horse_armor", notedItem: "runecraft:bronze_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/bronze_horse_armor_note" },
  { notableItem: "runecraft:charged_wither_core", notedItem: "runecraft:charged_wither_core_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/charged_wither_core_note" },
  { notableItem: "minecraft:cherry_boat", notedItem: "runecraft:cherry_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/cherry_boat_note" },
  { notableItem: "minecraft:cherry_chest_boat", notedItem: "runecraft:cherry_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/cherry_chest_boat_note" },
  { notableItem: "minecraft:cod_bucket", notedItem: "runecraft:cod_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/cod_bucket_note" },
  { notableItem: "runecraft:constitution_skillcape", notedItem: "runecraft:constitution_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/constitution_skillcape_note" },
  { notableItem: "runecraft:copper_axe", notedItem: "runecraft:copper_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_axe_note" },
  { notableItem: "runecraft:copper_boots", notedItem: "runecraft:copper_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_boots_note" },
  { notableItem: "runecraft:copper_helm", notedItem: "runecraft:copper_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_helm_note" },
  { notableItem: "runecraft:copper_hoe", notedItem: "runecraft:copper_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_hoe_note" },
  { notableItem: "runecraft:copper_pickaxe", notedItem: "runecraft:copper_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_pickaxe_note" },
  { notableItem: "runecraft:copper_platebody", notedItem: "runecraft:copper_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_platebody_note" },
  { notableItem: "runecraft:copper_platelegs", notedItem: "runecraft:copper_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_platelegs_note" },
  { notableItem: "runecraft:copper_shovel", notedItem: "runecraft:copper_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_shovel_note" },
  { notableItem: "runecraft:copper_spear", notedItem: "runecraft:copper_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_spear_note" },
  { notableItem: "runecraft:copper_sword", notedItem: "runecraft:copper_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/copper_sword_note" },
  { notableItem: "minecraft:creeper_banner_pattern", notedItem: "runecraft:creeper_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/creeper_banner_pattern_note" },
  { notableItem: "minecraft:crossbow", notedItem: "runecraft:crossbow_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/crossbow_note" },
  { notableItem: "runecraft:cure_potion_1", notedItem: "runecraft:cure_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/cure_potion_1_note" },
  { notableItem: "runecraft:cure_potion_2", notedItem: "runecraft:cure_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/cure_potion_2_note" },
  { notableItem: "runecraft:cure_potion_3", notedItem: "runecraft:cure_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/cure_potion_3_note" },
  { notableItem: "runecraft:cure_potion_4", notedItem: "runecraft:cure_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/cure_potion_4_note" },
  { notableItem: "runecraft:darkness_potion_1", notedItem: "runecraft:darkness_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/darkness_potion_1_note" },
  { notableItem: "runecraft:darkness_potion_2", notedItem: "runecraft:darkness_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/darkness_potion_2_note" },
  { notableItem: "runecraft:darkness_potion_3", notedItem: "runecraft:darkness_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/darkness_potion_3_note" },
  { notableItem: "runecraft:darkness_potion_4", notedItem: "runecraft:darkness_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/darkness_potion_4_note" },
  { notableItem: "runecraft:dark_green_party_hat", notedItem: "runecraft:dark_green_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/dark_green_party_hat_note" },
  { notableItem: "runecraft:dark_oak_chest_boat", notedItem: "runecraft:dark_oak_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/dark_oak_chest_boat_note" },
  { notableItem: "runecraft:defense_skillcape", notedItem: "runecraft:defense_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/defense_skillcape_note" },
  { notableItem: "runecraft:digging_skillcape", notedItem: "runecraft:digging_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/digging_skillcape_note" },
  { notableItem: "runecraft:dirt_party_hat", notedItem: "runecraft:dirt_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/dirt_party_hat_note" },
  { notableItem: "runecraft:dogs_of_war", notedItem: "runecraft:dogs_of_war_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/dogs_of_war_note" },
  { notableItem: "minecraft:elytra", notedItem: "runecraft:elytra_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/elytra_note" },
  { notableItem: "runecraft:end", notedItem: "runecraft:end_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/end_note" },
  { notableItem: "runecraft:fancy_boots", notedItem: "runecraft:fancy_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/fancy_boots_note" },
  { notableItem: "runecraft:farming_skillcape", notedItem: "runecraft:farming_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/farming_skillcape_note" },
  { notableItem: "runecraft:field_masoned_banner_pattern", notedItem: "runecraft:field_masoned_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/field_masoned_banner_pattern_note" },
  { notableItem: "runecraft:fighting_boots", notedItem: "runecraft:fighting_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/fighting_boots_note" },
  { notableItem: "runecraft:fire_resistance_potion_1", notedItem: "runecraft:fire_resistance_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/fire_resistance_potion_1_note" },
  { notableItem: "runecraft:fire_resistance_potion_2", notedItem: "runecraft:fire_resistance_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/fire_resistance_potion_2_note" },
  { notableItem: "runecraft:fire_resistance_potion_3", notedItem: "runecraft:fire_resistance_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/fire_resistance_potion_3_note" },
  { notableItem: "runecraft:fire_resistance_potion_4", notedItem: "runecraft:fire_resistance_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/fire_resistance_potion_4_note" },
  { notableItem: "minecraft:fishing_rod", notedItem: "runecraft:fishing_rod_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/fishing_rod_note" },
  { notableItem: "minecraft:flint_and_steel", notedItem: "runecraft:flint_and_steel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/flint_and_steel_note" },
  { notableItem: "minecraft:flower_banner_pattern", notedItem: "runecraft:flower_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/flower_banner_pattern_note" },
  { notableItem: "minecraft:flow_banner_pattern", notedItem: "runecraft:flow_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/flow_banner_pattern_note" },
  { notableItem: "runecraft:forest_green_party_hat", notedItem: "runecraft:forest_green_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/forest_green_party_hat_note" },
  { notableItem: "minecraft:globe_banner_pattern", notedItem: "runecraft:globe_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/globe_banner_pattern_note" },
  { notableItem: "runecraft:gold_axe", notedItem: "runecraft:gold_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_axe_note" },
  { notableItem: "runecraft:gold_boots", notedItem: "runecraft:gold_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_boots_note" },
  { notableItem: "runecraft:gold_helm", notedItem: "runecraft:gold_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_helm_note" },
  { notableItem: "runecraft:gold_hoe", notedItem: "runecraft:gold_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_hoe_note" },
  { notableItem: "runecraft:gold_horse_armor", notedItem: "runecraft:gold_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_horse_armor_note" },
  { notableItem: "runecraft:gold_pickaxe", notedItem: "runecraft:gold_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_pickaxe_note" },
  { notableItem: "runecraft:gold_platebody", notedItem: "runecraft:gold_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_platebody_note" },
  { notableItem: "runecraft:gold_platelegs", notedItem: "runecraft:gold_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_platelegs_note" },
  { notableItem: "runecraft:gold_shovel", notedItem: "runecraft:gold_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_shovel_note" },
  { notableItem: "runecraft:gold_spear", notedItem: "runecraft:gold_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_spear_note" },
  { notableItem: "runecraft:gold_sword", notedItem: "runecraft:gold_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/gold_sword_note" },
  { notableItem: "runecraft:graceful_boots", notedItem: "runecraft:graceful_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/graceful_boots_note" },
  { notableItem: "runecraft:graceful_hood", notedItem: "runecraft:graceful_hood_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/graceful_hood_note" },
  { notableItem: "runecraft:graceful_leggings", notedItem: "runecraft:graceful_leggings_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/graceful_leggings_note" },
  { notableItem: "runecraft:graceful_top", notedItem: "runecraft:graceful_top_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/graceful_top_note" },
  { notableItem: "runecraft:grow_potion_1", notedItem: "runecraft:grow_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/grow_potion_1_note" },
  { notableItem: "runecraft:grow_potion_2", notedItem: "runecraft:grow_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/grow_potion_2_note" },
  { notableItem: "runecraft:grow_potion_3", notedItem: "runecraft:grow_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/grow_potion_3_note" },
  { notableItem: "runecraft:grow_potion_4", notedItem: "runecraft:grow_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/grow_potion_4_note" },
  { notableItem: "runecraft:guster_banner_pattern", notedItem: "runecraft:guster_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/guster_banner_pattern_note" },
  { notableItem: "runecraft:haste_potion_1", notedItem: "runecraft:haste_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/haste_potion_1_note" },
  { notableItem: "runecraft:haste_potion_2", notedItem: "runecraft:haste_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/haste_potion_2_note" },
  { notableItem: "runecraft:haste_potion_3", notedItem: "runecraft:haste_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/haste_potion_3_note" },
  { notableItem: "runecraft:haste_potion_4", notedItem: "runecraft:haste_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/haste_potion_4_note" },
  { notableItem: "runecraft:health_regeneration_potion_1", notedItem: "runecraft:health_regeneration_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/health_regeneration_potion_1_note" },
  { notableItem: "runecraft:health_regeneration_potion_2", notedItem: "runecraft:health_regeneration_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/health_regeneration_potion_2_note" },
  { notableItem: "runecraft:health_regeneration_potion_3", notedItem: "runecraft:health_regeneration_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/health_regeneration_potion_3_note" },
  { notableItem: "runecraft:health_regeneration_potion_4", notedItem: "runecraft:health_regeneration_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/health_regeneration_potion_4_note" },
  { notableItem: "runecraft:herblore_skillcape", notedItem: "runecraft:herblore_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/herblore_skillcape_note" },
  { notableItem: "runecraft:infested_potion_1", notedItem: "runecraft:infested_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/infested_potion_1_note" },
  { notableItem: "runecraft:infested_potion_2", notedItem: "runecraft:infested_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/infested_potion_2_note" },
  { notableItem: "runecraft:infested_potion_3", notedItem: "runecraft:infested_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/infested_potion_3_note" },
  { notableItem: "runecraft:infested_potion_4", notedItem: "runecraft:infested_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/infested_potion_4_note" },
  { notableItem: "runecraft:invisibility_potion_1", notedItem: "runecraft:invisibility_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/invisibility_potion_1_note" },
  { notableItem: "runecraft:invisibility_potion_2", notedItem: "runecraft:invisibility_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/invisibility_potion_2_note" },
  { notableItem: "runecraft:invisibility_potion_3", notedItem: "runecraft:invisibility_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/invisibility_potion_3_note" },
  { notableItem: "runecraft:invisibility_potion_4", notedItem: "runecraft:invisibility_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/invisibility_potion_4_note" },
  { notableItem: "runecraft:iron_axe", notedItem: "runecraft:iron_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_axe_note" },
  { notableItem: "runecraft:iron_boots", notedItem: "runecraft:iron_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_boots_note" },
  { notableItem: "runecraft:iron_helm", notedItem: "runecraft:iron_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_helm_note" },
  { notableItem: "runecraft:iron_hoe", notedItem: "runecraft:iron_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_hoe_note" },
  { notableItem: "minecraft:iron_horse_armor", notedItem: "runecraft:iron_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_horse_armor_note" },
  { notableItem: "runecraft:iron_pickaxe", notedItem: "runecraft:iron_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_pickaxe_note" },
  { notableItem: "runecraft:iron_platebody", notedItem: "runecraft:iron_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_platebody_note" },
  { notableItem: "runecraft:iron_platelegs", notedItem: "runecraft:iron_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_platelegs_note" },
  { notableItem: "runecraft:iron_shovel", notedItem: "runecraft:iron_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_shovel_note" },
  { notableItem: "runecraft:iron_sword", notedItem: "runecraft:iron_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/iron_sword_note" },
  { notableItem: "runecraft:jump_potion_1", notedItem: "runecraft:jump_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/jump_potion_1_note" },
  { notableItem: "runecraft:jump_potion_2", notedItem: "runecraft:jump_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/jump_potion_2_note" },
  { notableItem: "runecraft:jump_potion_3", notedItem: "runecraft:jump_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/jump_potion_3_note" },
  { notableItem: "runecraft:jump_potion_4", notedItem: "runecraft:jump_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/jump_potion_4_note" },
  { notableItem: "minecraft:jungle_chest_boat", notedItem: "runecraft:jungle_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/jungle_chest_boat_note" },
  { notableItem: "minecraft:jungle_trouble", notedItem: "runecraft:jungle_trouble_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/jungle_trouble_note" },
  { notableItem: "minecraft:lava_bucket", notedItem: "runecraft:lava_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/lava_bucket_note" },
  { notableItem: "runecraft:leap_potion_1", notedItem: "runecraft:leap_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/leap_potion_1_note" },
  { notableItem: "runecraft:leap_potion_2", notedItem: "runecraft:leap_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/leap_potion_2_note" },
  { notableItem: "runecraft:leap_potion_3", notedItem: "runecraft:leap_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/leap_potion_3_note" },
  { notableItem: "runecraft:leap_potion_4", notedItem: "runecraft:leap_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/leap_potion_4_note" },
  { notableItem: "runecraft:levitation_potion_1", notedItem: "runecraft:levitation_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/levitation_potion_1_note" },
  { notableItem: "runecraft:levitation_potion_2", notedItem: "runecraft:levitation_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/levitation_potion_2_note" },
  { notableItem: "runecraft:levitation_potion_3", notedItem: "runecraft:levitation_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/levitation_potion_3_note" },
  { notableItem: "runecraft:levitation_potion_4", notedItem: "runecraft:levitation_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/levitation_potion_4_note" },
  { notableItem: "minecraft:mangrove_boat", notedItem: "runecraft:mangrove_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mangrove_boat_note" },
  { notableItem: "minecraft:mangrove_chest_boat", notedItem: "runecraft:mangrove_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mangrove_chest_boat_note" },
  { notableItem: "runecraft:medieval", notedItem: "runecraft:medieval_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/medieval_note" },
  { notableItem: "minecraft:milk_bucket", notedItem: "runecraft:milk_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/milk_bucket_note" },
  { notableItem: "minecraft:minecart_chest", notedItem: "runecraft:minecart_chest_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/minecart_chest_note" },
  { notableItem: "minecraft:minecart_furnace", notedItem: "runecraft:minecart_furnace_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/minecart_furnace_note" },
  { notableItem: "minecraft:minecart_hopper", notedItem: "runecraft:minecart_hopper_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/minecart_hopper_note" },
  { notableItem: "minecraft:minecart", notedItem: "runecraft:minecart_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/minecart_note" },
  { notableItem: "runecraft:mining_skillcape", notedItem: "runecraft:mining_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mining_skillcape_note" },
  { notableItem: "runecraft:mithril_axe", notedItem: "runecraft:mithril_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_axe_note" },
  { notableItem: "runecraft:mithril_boots", notedItem: "runecraft:mithril_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_boots_note" },
  { notableItem: "runecraft:mithril_helm", notedItem: "runecraft:mithril_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_helm_note" },
  { notableItem: "runecraft:mithril_hoe", notedItem: "runecraft:mithril_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_hoe_note" },
  { notableItem: "runecraft:mithril_horse_armor", notedItem: "runecraft:mithril_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_horse_armor_note" },
  { notableItem: "runecraft:mithril_pickaxe", notedItem: "runecraft:mithril_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_pickaxe_note" },
  { notableItem: "runecraft:mithril_platebody", notedItem: "runecraft:mithril_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_platebody_note" },
  { notableItem: "runecraft:mithril_platelegs", notedItem: "runecraft:mithril_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_platelegs_note" },
  { notableItem: "runecraft:mithril_shovel", notedItem: "runecraft:mithril_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_shovel_note" },
  { notableItem: "runecraft:mithril_spear", notedItem: "runecraft:mithril_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_spear_note" },
  { notableItem: "runecraft:mithril_sword", notedItem: "runecraft:mithril_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mithril_sword_note" },
  { notableItem: "minecraft:mojang_banner_pattern", notedItem: "runecraft:mojang_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/mojang_banner_pattern_note" },
  { notableItem: "minecraft:music_disc_11", notedItem: "runecraft:music_disc_11_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_11_note" },
  { notableItem: "minecraft:music_disc_13", notedItem: "runecraft:music_disc_13_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_13_note" },
  { notableItem: "minecraft:music_disc_5", notedItem: "runecraft:music_disc_5_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_5_note" },
  { notableItem: "minecraft:music_disc_blocks", notedItem: "runecraft:music_disc_blocks_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_blocks_note" },
  { notableItem: "minecraft:music_disc_cat", notedItem: "runecraft:music_disc_cat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_cat_note" },
  { notableItem: "minecraft:music_disc_chirp", notedItem: "runecraft:music_disc_chirp_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_chirp_note" },
  { notableItem: "minecraft:music_disc_creator_music_box", notedItem: "runecraft:music_disc_creator_music_box_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_creator_music_box_note" },
  { notableItem: "minecraft:music_disc_creator", notedItem: "runecraft:music_disc_creator_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_creator_note" },
  { notableItem: "minecraft:music_disc_far", notedItem: "runecraft:music_disc_far_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_far_note" },
  { notableItem: "minecraft:music_disc_lava_chicken", notedItem: "runecraft:music_disc_lava_chicken_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_lava_chicken_note" },
  { notableItem: "minecraft:music_disc_mall", notedItem: "runecraft:music_disc_mall_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_mall_note" },
  { notableItem: "minecraft:music_disc_mellohi", notedItem: "runecraft:music_disc_mellohi_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_mellohi_note" },
  { notableItem: "minecraft:music_disc_otherside", notedItem: "runecraft:music_disc_otherside_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_otherside_note" },
  { notableItem: "minecraft:music_disc_pigstep", notedItem: "runecraft:music_disc_pigstep_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_pigstep_note" },
  { notableItem: "minecraft:music_disc_stal", notedItem: "runecraft:music_disc_stal_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_stal_note" },
  { notableItem: "minecraft:music_disc_strad", notedItem: "runecraft:music_disc_strad_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_strad_note" },
  { notableItem: "minecraft:music_disc_tears", notedItem: "runecraft:music_disc_tears_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_tears_note" },
  { notableItem: "minecraft:music_disc_wait", notedItem: "runecraft:music_disc_wait_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_wait_note" },
  { notableItem: "runecraft:music_disc_ward", notedItem: "runecraft:music_disc_ward_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/music_disc_ward_note" },
  { notableItem: "runecraft:nether_realm", notedItem: "runecraft:nether_realm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/nether_realm_note" },
  { notableItem: "minecraft:nether_star", notedItem: "runecraft:nether_star_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/nether_star_note" },
  { notableItem: "runecraft:night_vision_potion_1", notedItem: "runecraft:night_vision_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/night_vision_potion_1_note" },
  { notableItem: "runecraft:night_vision_potion_2", notedItem: "runecraft:night_vision_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/night_vision_potion_2_note" },
  { notableItem: "runecraft:night_vision_potion_3", notedItem: "runecraft:night_vision_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/night_vision_potion_3_note" },
  { notableItem: "runecraft:night_vision_potion_4", notedItem: "runecraft:night_vision_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/night_vision_potion_4_note" },
  { notableItem: "minecraft:oak_chest_boat", notedItem: "runecraft:oak_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/oak_chest_boat_note" },
  { notableItem: "runecraft:oozing_potion_1", notedItem: "runecraft:oozing_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/oozing_potion_1_note" },
  { notableItem: "runecraft:oozing_potion_2", notedItem: "runecraft:oozing_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/oozing_potion_2_note" },
  { notableItem: "runecraft:oozing_potion_3", notedItem: "runecraft:oozing_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/oozing_potion_3_note" },
  { notableItem: "runecraft:oozing_potion_4", notedItem: "runecraft:oozing_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/oozing_potion_4_note" },
  { notableItem: "runecraft:ore_party_hat", notedItem: "runecraft:ore_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/ore_party_hat_note" },
  { notableItem: "runecraft:out_at_the_mines", notedItem: "runecraft:out_at_the_mines_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/out_at_the_mines_note" },
  { notableItem: "minecraft:pale_oak_boat", notedItem: "runecraft:pale_oak_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/pale_oak_boat_note" },
  { notableItem: "minecraft:pale_oak_chest_boat", notedItem: "runecraft:pale_oak_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/pale_oak_chest_boat_note" },
  { notableItem: "runecraft:pharaoh_tomb", notedItem: "runecraft:pharaoh_tomb_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/pharaoh_tomb_note" },
  { notableItem: "minecraft:piglin_banner_pattern", notedItem: "runecraft:piglin_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/piglin_banner_pattern_note" },
  { notableItem: "runecraft:poison_potion_1", notedItem: "runecraft:poison_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/poison_potion_1_note" },
  { notableItem: "runecraft:poison_potion_2", notedItem: "runecraft:poison_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/poison_potion_2_note" },
  { notableItem: "runecraft:poison_potion_3", notedItem: "runecraft:poison_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/poison_potion_3_note" },
  { notableItem: "runecraft:poison_potion_4", notedItem: "runecraft:poison_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/poison_potion_4_note" },
  { notableItem: "minecraft:powder_snow_bucket", notedItem: "runecraft:powder_snow_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/powder_snow_bucket_note" },
  { notableItem: "runecraft:prayer_potion_1", notedItem: "runecraft:prayer_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/prayer_potion_1_note" },
  { notableItem: "runecraft:prayer_potion_2", notedItem: "runecraft:prayer_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/prayer_potion_2_note" },
  { notableItem: "runecraft:prayer_potion_3", notedItem: "runecraft:prayer_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/prayer_potion_3_note" },
  { notableItem: "runecraft:prayer_potion_4", notedItem: "runecraft:prayer_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/prayer_potion_4_note" },
  { notableItem: "runecraft:prayer_skillcape", notedItem: "runecraft:prayer_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/prayer_skillcape_note" },
  { notableItem: "minecraft:pufferfish_bucket", notedItem: "runecraft:pufferfish_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/pufferfish_bucket_note" },
  { notableItem: "runecraft:purple_party_hat", notedItem: "runecraft:purple_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/purple_party_hat_note" },
  { notableItem: "runecraft:ranged_skillcape", notedItem: "runecraft:ranged_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/ranged_skillcape_note" },
  { notableItem: "runecraft:resistance_potion_1", notedItem: "runecraft:resistance_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/resistance_potion_1_note" },
  { notableItem: "runecraft:resistance_potion_2", notedItem: "runecraft:resistance_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/resistance_potion_2_note" },
  { notableItem: "runecraft:resistance_potion_3", notedItem: "runecraft:resistance_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/resistance_potion_3_note" },
  { notableItem: "runecraft:resistance_potion_4", notedItem: "runecraft:resistance_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/resistance_potion_4_note" },
  { notableItem: "runecraft:roar_potion_1", notedItem: "runecraft:roar_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/roar_potion_1_note" },
  { notableItem: "runecraft:roar_potion_2", notedItem: "runecraft:roar_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/roar_potion_2_note" },
  { notableItem: "runecraft:roar_potion_3", notedItem: "runecraft:roar_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/roar_potion_3_note" },
  { notableItem: "runecraft:roar_potion_4", notedItem: "runecraft:roar_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/roar_potion_4_note" },
  { notableItem: "runecraft:rogue_boots", notedItem: "runecraft:rogue_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rogue_boots_note" },
  { notableItem: "runecraft:rogue_mask", notedItem: "runecraft:rogue_mask_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rogue_mask_note" },
  { notableItem: "runecraft:rogue_top", notedItem: "runecraft:rogue_top_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rogue_top_note" },
  { notableItem: "runecraft:rogue_trousers", notedItem: "runecraft:rogue_trousers_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rogue_trousers_note" },
  { notableItem: "runecraft:royal_blue_party_hat", notedItem: "runecraft:royal_blue_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/royal_blue_party_hat_note" },
  { notableItem: "runecraft:rune_axe", notedItem: "runecraft:rune_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_axe_note" },
  { notableItem: "runecraft:rune_boots", notedItem: "runecraft:rune_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_boots_note" },
  { notableItem: "runecraft:rune_helm", notedItem: "runecraft:rune_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_helm_note" },
  { notableItem: "runecraft:rune_hoe", notedItem: "runecraft:rune_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_hoe_note" },
  { notableItem: "runecraft:rune_horse_armor", notedItem: "runecraft:rune_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_horse_armor_note" },
  { notableItem: "runecraft:rune_pickaxe", notedItem: "runecraft:rune_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_pickaxe_note" },
  { notableItem: "runecraft:rune_platebody", notedItem: "runecraft:rune_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_platebody_note" },
  { notableItem: "runecraft:rune_platelegs", notedItem: "runecraft:rune_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_platelegs_note" },
  { notableItem: "runecraft:rune_shovel", notedItem: "runecraft:rune_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_shovel_note" },
  { notableItem: "runecraft:rune_spear", notedItem: "runecraft:rune_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_spear_note" },
  { notableItem: "runecraft:rune_sword", notedItem: "runecraft:rune_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/rune_sword_note" },
  { notableItem: "minecraft:saddle", notedItem: "runecraft:saddle_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/saddle_note" },
  { notableItem: "minecraft:salmon_bucket", notedItem: "runecraft:salmon_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/salmon_bucket_note" },
  { notableItem: "runecraft:sea_shanty", notedItem: "runecraft:sea_shanty_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/sea_shanty_note" },
  { notableItem: "runecraft:self_destruct_potion_1", notedItem: "runecraft:self_destruct_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/self_destruct_potion_1_note" },
  { notableItem: "runecraft:self_destruct_potion_2", notedItem: "runecraft:self_destruct_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/self_destruct_potion_2_note" },
  { notableItem: "runecraft:self_destruct_potion_3", notedItem: "runecraft:self_destruct_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/self_destruct_potion_3_note" },
  { notableItem: "runecraft:self_destruct_potion_4", notedItem: "runecraft:self_destruct_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/self_destruct_potion_4_note" },
  { notableItem: "minecraft:shears", notedItem: "runecraft:shears_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/shears_note" },
  { notableItem: "minecraft:shield", notedItem: "runecraft:shield_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/shield_note" },
  { notableItem: "runecraft:shrink_potion_1", notedItem: "runecraft:shrink_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/shrink_potion_1_note" },
  { notableItem: "runecraft:shrink_potion_2", notedItem: "runecraft:shrink_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/shrink_potion_2_note" },
  { notableItem: "runecraft:shrink_potion_3", notedItem: "runecraft:shrink_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/shrink_potion_3_note" },
  { notableItem: "runecraft:shrink_potion_4", notedItem: "runecraft:shrink_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/shrink_potion_4_note" },
  { notableItem: "runecraft:silver_party_hat", notedItem: "runecraft:silver_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/silver_party_hat_note" },
  { notableItem: "runecraft:skillmasters_sword", notedItem: "runecraft:skillmasters_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/skillmasters_sword_note" },
  { notableItem: "minecraft:skull_banner_pattern", notedItem: "runecraft:skull_banner_pattern_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/skull_banner_pattern_note" },
  { notableItem: "runecraft:slowness_potion_1", notedItem: "runecraft:slowness_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slowness_potion_1_note" },
  { notableItem: "runecraft:slowness_potion_2", notedItem: "runecraft:slowness_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slowness_potion_2_note" },
  { notableItem: "runecraft:slowness_potion_3", notedItem: "runecraft:slowness_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slowness_potion_3_note" },
  { notableItem: "runecraft:slowness_potion_4", notedItem: "runecraft:slowness_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slowness_potion_4_note" },
  { notableItem: "runecraft:slow_falling_potion_1", notedItem: "runecraft:slow_falling_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slow_falling_potion_1_note" },
  { notableItem: "runecraft:slow_falling_potion_2", notedItem: "runecraft:slow_falling_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slow_falling_potion_2_note" },
  { notableItem: "runecraft:slow_falling_potion_3", notedItem: "runecraft:slow_falling_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slow_falling_potion_3_note" },
  { notableItem: "runecraft:slow_falling_potion_4", notedItem: "runecraft:slow_falling_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/slow_falling_potion_4_note" },
  { notableItem: "runecraft:smithing_party_hat", notedItem: "runecraft:smithing_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/smithing_party_hat_note" },
  { notableItem: "runecraft:smithing_skillcape", notedItem: "runecraft:smithing_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/smithing_skillcape_note" },
  { notableItem: "runecraft:spooky", notedItem: "runecraft:spooky_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/spooky_note" },
  { notableItem: "minecraft:spruce_chest_boat", notedItem: "runecraft:spruce_chest_boat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/spruce_chest_boat_note" },
  { notableItem: "runecraft:stamina_potion_1", notedItem: "runecraft:stamina_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/stamina_potion_1_note" },
  { notableItem: "runecraft:stamina_potion_2", notedItem: "runecraft:stamina_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/stamina_potion_2_note" },
  { notableItem: "runecraft:stamina_potion_3", notedItem: "runecraft:stamina_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/stamina_potion_3_note" },
  { notableItem: "runecraft:stamina_potion_4", notedItem: "runecraft:stamina_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/stamina_potion_4_note" },
  { notableItem: "runecraft:steel_axe", notedItem: "runecraft:steel_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_axe_note" },
  { notableItem: "runecraft:steel_boots", notedItem: "runecraft:steel_boots_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_boots_note" },
  { notableItem: "runecraft:steel_helm", notedItem: "runecraft:steel_helm_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_helm_note" },
  { notableItem: "runecraft:steel_hoe", notedItem: "runecraft:steel_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_hoe_note" },
  { notableItem: "runecraft:steel_horse_armor", notedItem: "runecraft:steel_horse_armor_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_horse_armor_note" },
  { notableItem: "runecraft:steel_pickaxe", notedItem: "runecraft:steel_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_pickaxe_note" },
  { notableItem: "runecraft:steel_platebody", notedItem: "runecraft:steel_platebody_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_platebody_note" },
  { notableItem: "runecraft:steel_platelegs", notedItem: "runecraft:steel_platelegs_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_platelegs_note" },
  { notableItem: "runecraft:steel_shovel", notedItem: "runecraft:steel_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_shovel_note" },
  { notableItem: "runecraft:steel_spear", notedItem: "runecraft:steel_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_spear_note" },
  { notableItem: "runecraft:steel_sword", notedItem: "runecraft:steel_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/steel_sword_note" },
  { notableItem: "runecraft:stratosphere", notedItem: "runecraft:stratosphere_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/stratosphere_note" },
  { notableItem: "runecraft:strength_potion_1", notedItem: "runecraft:strength_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/strength_potion_1_note" },
  { notableItem: "runecraft:strength_potion_2", notedItem: "runecraft:strength_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/strength_potion_2_note" },
  { notableItem: "runecraft:strength_potion_3", notedItem: "runecraft:strength_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/strength_potion_3_note" },
  { notableItem: "runecraft:strength_potion_4", notedItem: "runecraft:strength_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/strength_potion_4_note" },
  { notableItem: "runecraft:surface_potion_1", notedItem: "runecraft:surface_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/surface_potion_1_note" },
  { notableItem: "runecraft:surface_potion_2", notedItem: "runecraft:surface_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/surface_potion_2_note" },
  { notableItem: "runecraft:surface_potion_3", notedItem: "runecraft:surface_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/surface_potion_3_note" },
  { notableItem: "runecraft:surface_potion_4", notedItem: "runecraft:surface_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/surface_potion_4_note" },
  { notableItem: "runecraft:swiftness_potion_1", notedItem: "runecraft:swiftness_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/swiftness_potion_1_note" },
  { notableItem: "runecraft:swiftness_potion_2", notedItem: "runecraft:swiftness_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/swiftness_potion_2_note" },
  { notableItem: "runecraft:swiftness_potion_3", notedItem: "runecraft:swiftness_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/swiftness_potion_3_note" },
  { notableItem: "runecraft:swiftness_potion_4", notedItem: "runecraft:swiftness_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/swiftness_potion_4_note" },
  { notableItem: "minecraft:tadpole_bucket", notedItem: "runecraft:tadpole_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/tadpole_bucket_note" },
  { notableItem: "runecraft:teleport_potion_1", notedItem: "runecraft:teleport_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/teleport_potion_1_note" },
  { notableItem: "runecraft:teleport_potion_2", notedItem: "runecraft:teleport_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/teleport_potion_2_note" },
  { notableItem: "runecraft:teleport_potion_3", notedItem: "runecraft:teleport_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/teleport_potion_3_note" },
  { notableItem: "runecraft:teleport_potion_4", notedItem: "runecraft:teleport_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/teleport_potion_4_note" },
  { notableItem: "runecraft:thieving_skillcape", notedItem: "runecraft:thieving_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/thieving_skillcape_note" },
  { notableItem: "runecraft:totem_of_undying", notedItem: "runecraft:totem_of_undying_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/totem_of_undying_note" },
  { notableItem: "runecraft:transformation_potion_1", notedItem: "runecraft:transformation_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/transformation_potion_1_note" },
  { notableItem: "runecraft:transformation_potion_2", notedItem: "runecraft:transformation_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/transformation_potion_2_note" },
  { notableItem: "runecraft:transformation_potion_3", notedItem: "runecraft:transformation_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/transformation_potion_3_note" },
  { notableItem: "runecraft:transformation_potion_4", notedItem: "runecraft:transformation_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/transformation_potion_4_note" },
  { notableItem: "runecraft:tree_party_hat", notedItem: "runecraft:tree_party_hat_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/tree_party_hat_note" },
  { notableItem: "runecraft:uncharged_wither_core", notedItem: "runecraft:uncharged_wither_core_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/uncharged_wither_core_note" },
  { notableItem: "runecraft:village", notedItem: "runecraft:village_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/village_note" },
  { notableItem: "minecraft:water_bottle", notedItem: "runecraft:water_bottle_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/water_bottle_note" },
  { notableItem: "runecraft:water_breathing_potion_1", notedItem: "runecraft:water_breathing_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/water_breathing_potion_1_note" },
  { notableItem: "runecraft:water_breathing_potion_2", notedItem: "runecraft:water_breathing_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/water_breathing_potion_2_note" },
  { notableItem: "runecraft:water_breathing_potion_3", notedItem: "runecraft:water_breathing_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/water_breathing_potion_3_note" },
  { notableItem: "runecraft:water_breathing_potion_4", notedItem: "runecraft:water_breathing_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/water_breathing_potion_4_note" },
  { notableItem: "minecraft:water_bucket", notedItem: "runecraft:water_bucket_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/water_bucket_note" },
  { notableItem: "runecraft:weakness_potion_1", notedItem: "runecraft:weakness_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weakness_potion_1_note" },
  { notableItem: "runecraft:weakness_potion_2", notedItem: "runecraft:weakness_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weakness_potion_2_note" },
  { notableItem: "runecraft:weakness_potion_3", notedItem: "runecraft:weakness_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weakness_potion_3_note" },
  { notableItem: "runecraft:weakness_potion_4", notedItem: "runecraft:weakness_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weakness_potion_4_note" },
  { notableItem: "runecraft:weaving_potion_1", notedItem: "runecraft:weaving_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weaving_potion_1_note" },
  { notableItem: "runecraft:weaving_potion_2", notedItem: "runecraft:weaving_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weaving_potion_2_note" },
  { notableItem: "runecraft:weaving_potion_3", notedItem: "runecraft:weaving_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weaving_potion_3_note" },
  { notableItem: "runecraft:weaving_potion_4", notedItem: "runecraft:weaving_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/weaving_potion_4_note" },
  { notableItem: "runecraft:wind_potion_1", notedItem: "runecraft:wind_potion_1_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wind_potion_1_note" },
  { notableItem: "runecraft:wind_potion_2", notedItem: "runecraft:wind_potion_2_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wind_potion_2_note" },
  { notableItem: "runecraft:wind_potion_3", notedItem: "runecraft:wind_potion_3_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wind_potion_3_note" },
  { notableItem: "runecraft:wind_potion_4", notedItem: "runecraft:wind_potion_4_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wind_potion_4_note" },
  { notableItem: "runecraft:woodcutting_skillcape", notedItem: "runecraft:woodcutting_skillcape_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/woodcutting_skillcape_note" },
  { notableItem: "runecraft:wooden_axe", notedItem: "runecraft:wooden_axe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wooden_axe_note" },
  { notableItem: "runecraft:wooden_hoe", notedItem: "runecraft:wooden_hoe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wooden_hoe_note" },
  { notableItem: "runecraft:wooden_pickaxe", notedItem: "runecraft:wooden_pickaxe_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wooden_pickaxe_note" },
  { notableItem: "runecraft:wooden_shovel", notedItem: "runecraft:wooden_shovel_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wooden_shovel_note" },
  { notableItem: "runecraft:wooden_spear", notedItem: "runecraft:wooden_spear_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wooden_spear_note" },
  { notableItem: "runecraft:wooden_sword", notedItem: "runecraft:wooden_sword_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/wooden_sword_note" },
  { notableItem: "runecraft:zamorak_zoo", notedItem: "runecraft:zamorak_zoo_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/zamorak_zoo_note" },
  { notableItem: "minecraft:potion", notedItem: "runecraft:water_bottle_note", notableItemTexture: "PLACEHOLDER", notedItemTexture: "textures/items/note_items/water_bottle_note" }
];

const notableList = [
    ["runecraft:graceful_boots", 0],
    ["runecraft:graceful_hood", 0],
    ["runecraft:graceful_leggings", 0],
    ["runecraft:graceful_top", 0],
    ["runecraft:fancy_boots", 0],
    ["runecraft:blood_red_party_hat", 0],
    ["runecraft:dark_green_party_hat", 0],
    ["runecraft:dirt_party_hat", 0],
    ["runecraft:forest_green_party_hat", 0],
    ["runecraft:ore_party_hat", 0],
    ["runecraft:royal_blue_party_hat", 0],
    ["runecraft:silver_party_hat", 0],
    ["runecraft:smithing_party_hat", 0],
    ["runecraft:tree_party_hat", 0],
    ["runecraft:adventure", 0],
    ["runecraft:barbarianism", 0],
    ["runecraft:beneath_the_stronghold", 0],
    ["runecraft:dogs_of_war", 0],
    ["runecraft:end", 0],
    ["runecraft:jungle_trouble", 0],
    ["runecraft:medieval", 0],
    ["runecraft:nether_realm", 0],
    ["runecraft:out_at_the_mines", 0],
    ["runecraft:pharaoh_tomb", 0],
    ["runecraft:sea_shanty", 0],
    ["runecraft:spooky", 0],
    ["runecraft:stratosphere", 0],
    ["runecraft:village", 0],
    ["runecraft:zamorak_zoo", 0],
    ["runecraft:agility_skillcape", 0],
    ["runecraft:attack_skillcape", 0],
    ["runecraft:constitution_skillcape", 0],
    ["runecraft:defense_skillcape", 0],
    ["runecraft:digging_skillcape", 0],
    ["runecraft:farming_skillcape", 0],
    ["runecraft:herblore_skillcape", 0],
    ["runecraft:mining_skillcape", 0],
    ["runecraft:prayer_skillcape", 0],
    ["runecraft:ranged_skillcape", 0],
    ["runecraft:smithing_skillcape", 0],
    ["runecraft:thieving_skillcape", 0],
    ["runecraft:woodcutting_skillcape", 0],
    ["runecraft:purple_party_hat", 0],
    ["runecraft:rogue_boots", 0],
    ["runecraft:rogue_mask", 0],
    ["runecraft:rogue_top", 0],
    ["runecraft:rogue_trousers", 0],
    ["runecraft:copper_shovel", 0],
    ["runecraft:copper_hoe", 0],
    ["minecraft:shears", 0],
    ["runecraft:copper_sword", 0],
    ["runecraft:copper_axe", 0],
    ["runecraft:copper_pickaxe", 0],
    ["runecraft:copper_boots", 0],
    ["runecraft:copper_helm", 0],
    ["runecraft:copper_platelegs", 0],
    ["runecraft:copper_platebody", 0],
    ["runecraft:iron_shovel", 0],
    ["runecraft:iron_hoe", 0],
    ["runecraft:iron_sword", 0],
    ["runecraft:iron_axe", 0],
    ["runecraft:iron_pickaxe", 0],
    ["runecraft:iron_boots", 0],
    ["runecraft:iron_helm", 0],
    ["runecraft:iron_platelegs", 0],
    ["runecraft:iron_platebody", 0],
    ["runecraft:gold_shovel", 0],
    ["runecraft:gold_hoe", 0],
    ["runecraft:gold_sword", 0],
    ["runecraft:gold_axe", 0],
    ["runecraft:gold_pickaxe", 0],
    ["runecraft:gold_boots", 0],
    ["runecraft:gold_helm", 0],
    ["runecraft:gold_platelegs", 0],
    ["runecraft:gold_platebody", 0],
    ["minecraft:shield", 0],
    ["runecraft:steel_shovel", 0],
    ["runecraft:steel_hoe", 0],
    ["runecraft:steel_sword", 0],
    ["runecraft:steel_axe", 0],
    ["runecraft:steel_pickaxe", 0],
    ["runecraft:steel_boots", 0],
    ["runecraft:steel_helm", 0],
    ["runecraft:steel_platelegs", 0],
    ["runecraft:steel_platebody", 0],
    ["runecraft:black_shovel", 0],
    ["runecraft:black_hoe", 0],
    ["runecraft:black_sword", 0],
    ["runecraft:black_axe", 0],
    ["runecraft:black_pickaxe", 0],
    ["runecraft:black_boots", 0],
    ["runecraft:black_helm", 0],
    ["runecraft:black_platelegs", 0],
    ["runecraft:black_platebody", 0],
    ["runecraft:mithril_shovel", 0],
    ["runecraft:mithril_hoe", 0],
    ["runecraft:mithril_sword", 0],
    ["runecraft:mithril_axe", 0],
    ["runecraft:mithril_pickaxe", 0],
    ["runecraft:mithril_boots", 0],
    ["runecraft:mithril_helm", 0],
    ["runecraft:mithril_platelegs", 0],
    ["runecraft:mithril_platebody", 0],
    ["minecraft:trident", 0],
    ["runecraft:adamant_shovel", 0],
    ["runecraft:adamant_hoe", 0],
    ["runecraft:adamant_sword", 0],
    ["runecraft:adamant_axe", 0],
    ["runecraft:adamant_pickaxe", 0],
    ["runecraft:adamant_boots", 0],
    ["runecraft:adamant_helm", 0],
    ["runecraft:adamant_platelegs", 0],
    ["runecraft:adamant_platebody", 0],
    ["minecraft:mace", 0],
    ["runecraft:rune_shovel", 0],
    ["runecraft:rune_hoe", 0],
    ["runecraft:rune_sword", 0],
    ["runecraft:rune_axe", 0],
    ["runecraft:rune_pickaxe", 0],
    ["runecraft:rune_boots", 0],
    ["runecraft:rune_helm", 0],
    ["runecraft:rune_platelegs", 0],
    ["runecraft:rune_platebody", 0],
    ["runecraft:night_vision_potion_1", 0],
    ["runecraft:night_vision_potion_2", 0],
    ["runecraft:night_vision_potion_3", 0],
    ["runecraft:night_vision_potion_4", 0],
    ["runecraft:darkness_potion_1", 0],
    ["runecraft:darkness_potion_2", 0],
    ["runecraft:darkness_potion_3", 0],
    ["runecraft:darkness_potion_4", 0],
    ["runecraft:blindness_potion_1", 0],
    ["runecraft:blindness_potion_2", 0],
    ["runecraft:blindness_potion_3", 0],
    ["runecraft:blindness_potion_4", 0],
    ["runecraft:jump_boost_potion_1", 0],
    ["runecraft:jump_boost_potion_2", 0],
    ["runecraft:jump_boost_potion_3", 0],
    ["runecraft:jump_boost_potion_4", 0],
    ["runecraft:swiftness_potion_1", 0],
    ["runecraft:swiftness_potion_2", 0],
    ["runecraft:swiftness_potion_3", 0],
    ["runecraft:swiftness_potion_4", 0],
    ["runecraft:water_breathing_potion_1", 0],
    ["runecraft:water_breathing_potion_2", 0],
    ["runecraft:water_breathing_potion_3", 0],
    ["runecraft:water_breathing_potion_4", 0],
    ["runecraft:enhanced_jump_boost_potion_1", 0],
    ["runecraft:enhanced_jump_boost_potion_2", 0],
    ["runecraft:enhanced_jump_boost_potion_3", 0],
    ["runecraft:enhanced_jump_boost_potion_4", 0],
    ["runecraft:slowness_potion_1", 0],
    ["runecraft:slowness_potion_2", 0],
    ["runecraft:slowness_potion_3", 0],
    ["runecraft:slowness_potion_4", 0],
    ["runecraft:enhanced_swiftness_potion_1", 0],
    ["runecraft:enhanced_swiftness_potion_2", 0],
    ["runecraft:enhanced_swiftness_potion_3", 0],
    ["runecraft:enhanced_swiftness_potion_4", 0],
    ["runecraft:weakness_potion_1", 0],
    ["runecraft:weakness_potion_2", 0],
    ["runecraft:weakness_potion_3", 0],
    ["runecraft:weakness_potion_4", 0],
    ["runecraft:weaving_potion_1", 0],
    ["runecraft:weaving_potion_2", 0],
    ["runecraft:weaving_potion_3", 0],
    ["runecraft:weaving_potion_4", 0],
    ["runecraft:enhanced_slowness_potion_1", 0],
    ["runecraft:enhanced_slowness_potion_2", 0],
    ["runecraft:enhanced_slowness_potion_3", 0],
    ["runecraft:enhanced_slowness_potion_4", 0],
    ["runecraft:wind_charge_potion_1", 0],
    ["runecraft:wind_charge_potion_2", 0],
    ["runecraft:wind_charge_potion_3", 0],
    ["runecraft:wind_charge_potion_4", 0],
    ["runecraft:enhanced_weakness_potion_1", 0],
    ["runecraft:enhanced_weakness_potion_2", 0],
    ["runecraft:enhanced_weakness_potion_3", 0],
    ["runecraft:enhanced_weakness_potion_4", 0],
    ["runecraft:oozing_potion_1", 0],
    ["runecraft:oozing_potion_2", 0],
    ["runecraft:oozing_potion_3", 0],
    ["runecraft:oozing_potion_4", 0],
    ["runecraft:poison_potion_1", 0],
    ["runecraft:poison_potion_2", 0],
    ["runecraft:poison_potion_3", 0],
    ["runecraft:poison_potion_4", 0],
    ["runecraft:roar_potion_1", 0],
    ["runecraft:roar_potion_2", 0],
    ["runecraft:roar_potion_3", 0],
    ["runecraft:roar_potion_4", 0],
    ["runecraft:leap_potion_1", 0],
    ["runecraft:leap_potion_2", 0],
    ["runecraft:leap_potion_3", 0],
    ["runecraft:leap_potion_4", 0],
    ["runecraft:enhanced_poison_potion_1", 0],
    ["runecraft:enhanced_poison_potion_2", 0],
    ["runecraft:enhanced_poison_potion_3", 0],
    ["runecraft:enhanced_poison_potion_4", 0],
    ["runecraft:grow_potion_1", 0],
    ["runecraft:grow_potion_2", 0],
    ["runecraft:grow_potion_3", 0],
    ["runecraft:grow_potion_4", 0],
    ["runecraft:shrink_potion_1", 0],
    ["runecraft:shrink_potion_2", 0],
    ["runecraft:shrink_potion_3", 0],
    ["runecraft:shrink_potion_4", 0],
    ["runecraft:enhanced_roar_potion_1", 0],
    ["runecraft:enhanced_roar_potion_2", 0],
    ["runecraft:enhanced_roar_potion_3", 0],
    ["runecraft:enhanced_roar_potion_4", 0],
    ["runecraft:slow_falling_potion_1", 0],
    ["runecraft:slow_falling_potion_2", 0],
    ["runecraft:slow_falling_potion_3", 0],
    ["runecraft:slow_falling_potion_4", 0],
    ["runecraft:enhanced_leap_potion_1", 0],
    ["runecraft:enhanced_leap_potion_2", 0],
    ["runecraft:enhanced_leap_potion_3", 0],
    ["runecraft:enhanced_leap_potion_4", 0],
    ["runecraft:infested_potion_1", 0],
    ["runecraft:infested_potion_2", 0],
    ["runecraft:infested_potion_3", 0],
    ["runecraft:infested_potion_4", 0],
    ["runecraft:enhanced_grow_potion_1", 0],
    ["runecraft:enhanced_grow_potion_2", 0],
    ["runecraft:enhanced_grow_potion_3", 0],
    ["runecraft:enhanced_grow_potion_4", 0],
    ["runecraft:enhanced_shrink_potion_1", 0],
    ["runecraft:enhanced_shrink_potion_2", 0],
    ["runecraft:enhanced_shrink_potion_3", 0],
    ["runecraft:enhanced_shrink_potion_4", 0],
    ["runecraft:levitation_potion_1", 0],
    ["runecraft:levitation_potion_2", 0],
    ["runecraft:levitation_potion_3", 0],
    ["runecraft:levitation_potion_4", 0],
    ["runecraft:stamina_potion_1", 0],
    ["runecraft:stamina_potion_2", 0],
    ["runecraft:stamina_potion_3", 0],
    ["runecraft:stamina_potion_4", 0],
    ["runecraft:prayer_potion_1", 0],
    ["runecraft:prayer_potion_2", 0],
    ["runecraft:prayer_potion_3", 0],
    ["runecraft:prayer_potion_4", 0],
    ["runecraft:enhanced_levitation_potion_1", 0],
    ["runecraft:enhanced_levitation_potion_2", 0],
    ["runecraft:enhanced_levitation_potion_3", 0],
    ["runecraft:enhanced_levitation_potion_4", 0],
    ["runecraft:cure_potion_1", 0],
    ["runecraft:cure_potion_2", 0],
    ["runecraft:cure_potion_3", 0],
    ["runecraft:cure_potion_4", 0],
    ["runecraft:enhanced_stamina_potion_1", 0],
    ["runecraft:enhanced_stamina_potion_2", 0],
    ["runecraft:enhanced_stamina_potion_3", 0],
    ["runecraft:enhanced_stamina_potion_4", 0],
    ["runecraft:self_destruct_potion_1", 0],
    ["runecraft:self_destruct_potion_2", 0],
    ["runecraft:self_destruct_potion_3", 0],
    ["runecraft:self_destruct_potion_4", 0],
    ["runecraft:enhanced_self_destruct_potion_1", 0],
    ["runecraft:enhanced_self_destruct_potion_2", 0],
    ["runecraft:enhanced_self_destruct_potion_3", 0],
    ["runecraft:enhanced_self_destruct_potion_4", 0],
    ["runecraft:fire_resistance_potion_1", 0],
    ["runecraft:fire_resistance_potion_2", 0],
    ["runecraft:fire_resistance_potion_3", 0],
    ["runecraft:fire_resistance_potion_4", 0],
    ["runecraft:enhanced_prayer_potion_1", 0],
    ["runecraft:enhanced_prayer_potion_2", 0],
    ["runecraft:enhanced_prayer_potion_3", 0],
    ["runecraft:enhanced_prayer_potion_4", 0],
    ["runecraft:haste_potion_1", 0],
    ["runecraft:haste_potion_2", 0],
    ["runecraft:haste_potion_3", 0],
    ["runecraft:haste_potion_4", 0],
    ["runecraft:enhanced_haste_potion_1", 0],
    ["runecraft:enhanced_haste_potion_2", 0],
    ["runecraft:enhanced_haste_potion_3", 0],
    ["runecraft:enhanced_haste_potion_4", 0],
    ["runecraft:invisibility_potion_1", 0],
    ["runecraft:invisibility_potion_2", 0],
    ["runecraft:invisibility_potion_3", 0],
    ["runecraft:invisibility_potion_4", 0],
    ["runecraft:enhanced_cure_potion_1", 0],
    ["runecraft:enhanced_cure_potion_2", 0],
    ["runecraft:enhanced_cure_potion_3", 0],
    ["runecraft:enhanced_cure_potion_4", 0],
    ["runecraft:strength_potion_1", 0],
    ["runecraft:strength_potion_2", 0],
    ["runecraft:strength_potion_3", 0],
    ["runecraft:strength_potion_4", 0],
    ["runecraft:enhanced_strength_potion_1", 0],
    ["runecraft:enhanced_strength_potion_2", 0],
    ["runecraft:enhanced_strength_potion_3", 0],
    ["runecraft:enhanced_strength_potion_4", 0],
    ["runecraft:surface_potion_1", 0],
    ["runecraft:surface_potion_2", 0],
    ["runecraft:surface_potion_3", 0],
    ["runecraft:surface_potion_4", 0],
    ["minecraft:bow", 0],
    ["minecraft:crossbow", 0],
    ["minecraft:shield", 0],
    ["minecraft:fishing_rod", 0],
    ["minecraft:flint_and_steel", 0],
    ["minecraft:shears", 0],
    ["minecraft:elytra", 0],
    ["minecraft:compass", 0],
    ["minecraft:recovery_compass", 0],
    ["minecraft:clock", 0],
    ["minecraft:saddle", 0],
    ["minecraft:iron_horse_armor", 0],
    ["minecraft:golden_horse_armor", 0],
    ["minecraft:diamond_horse_armor", 0],
    ["minecraft:music_disc_11", 0],
    ["minecraft:music_disc_13", 0],
    ["minecraft:music_disc_blocks", 0],
    ["minecraft:music_disc_cat", 0],
    ["minecraft:music_disc_chirp", 0],
    ["minecraft:music_disc_far", 0],
    ["minecraft:music_disc_mall", 0],
    ["minecraft:music_disc_mellohi", 0],
    ["minecraft:music_disc_otherside", 0],
    ["minecraft:music_disc_pigstep", 0],
    ["minecraft:music_disc_relic", 0],
    ["minecraft:music_disc_stal", 0],
    ["minecraft:music_disc_strad", 0],
    ["minecraft:music_disc_wait", 0],
    ["minecraft:music_disc_ward", 0],
    ["minecraft:milk_bucket", 0],
    ["minecraft:water_bucket", 0],
    ["minecraft:lava_bucket", 0],
    ["minecraft:powder_snow_bucket", 0],
    ["minecraft:cod_bucket", 0],
    ["minecraft:salmon_bucket", 0],
    ["minecraft:pufferfish_bucket", 0],
    ["minecraft:tadpole_bucket", 0],
    ["minecraft:bordure_indented_banner_pattern", 0],
    ["minecraft:creeper_banner_pattern", 0],
    ["minecraft:field_masoned_banner_pattern", 0],
    ["minecraft:flow_banner_pattern", 0],
    ["minecraft:flower_banner_pattern", 0],
    ["minecraft:globe_banner_pattern", 0],
    ["minecraft:guster_banner_pattern", 0],
    ["minecraft:mojang_banner_pattern", 0],
    ["minecraft:piglin_banner_pattern", 0],
    ["minecraft:skull_banner_pattern", 0],
    ["minecraft:oak_boat", 0],
    ["minecraft:spruce_boat", 0],
    ["minecraft:birch_boat", 0],
    ["minecraft:jungle_boat", 0],
    ["minecraft:acacia_boat", 0],
    ["minecraft:dark_oak_boat", 0],
    ["minecraft:mangrove_boat", 0],
    ["minecraft:bamboo_raft", 0],
    ["minecraft:oak_chest_boat", 0],
    ["minecraft:spruce_chest_boat", 0],
    ["minecraft:birch_chest_boat", 0],
    ["minecraft:jungle_chest_boat", 0],
    ["minecraft:acacia_chest_boat", 0],
    ["minecraft:dark_oak_chest_boat", 0],
    ["minecraft:mangrove_chest_boat", 0],
    ["minecraft:bamboo_chest_raft", 0],
    ["minecraft:minecart", 0],
    ["minecraft:chest_minecart", 0],
    ["minecraft:furnace_minecart", 0],
    ["minecraft:tnt_minecart", 0],
    ["minecraft:hopper_minecart", 0],
    ["minecraft:totem_of_undying", 0],
    ["minecraft:nether_star", 0],
    ["runecraft:uncharged_wither_core", 0],
    ["runecraft:charged_wither_core", 0],
];

//2 things left
//1. do Noting all option
//2. If the user clicks to unnote all and does not have the inventory space for the items, make them confirm in an extra menu.
export async function noteForm(player, blockLocation) {
    let availableNotables = [];
    const inventory = player.getComponent("minecraft:inventory").container;
    let paperCount = 0;
    let totalCount = 0;
    
    const form = new ActionFormData().title(`%noting_table.note.title`)
    for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);

        if(item?.typeId == 'minecraft:paper') paperCount += item.amount; //check for paper
        if (!isNotable(item)) continue; //do this first to prevent having to search the massive array of objects when there more than likely isn't something in the list

        const itemId = item.typeId;
        const foundItem = notableItems.find((entry) => entry.notableItem === itemId);
        if (!foundItem) continue;

        totalCount += item.amount;
        const positionInList = availableNotables.findIndex((entry) => entry.notableItem === itemId);
        if (positionInList > -1) availableNotables[positionInList].count += 1;
        else {
            availableNotables.push({ ...foundItem, count: 1 });
            form.button(item.localizationKey, foundItem.notedItemTexture);
        }
    }
    form.button(`%noting_table.note.note_all`);
    form.button(`%noting_table.unnote.title`);

    const response = await form.show(player);
    if (response.canceled) return;

    const notableCount = availableNotables.length;
    const selection = response.selection;
    const selectedItem = availableNotables[selection];
    if (selection == notableCount + 1) unnoteForm(player, blockLocation);
    else if (paperCount == 0) return player.sendMessage(`%noting_table.note.paper`);
    else if (selection == notableCount) noteAllItems(player, inventory, Math.min(paperCount, totalCount));
    else amountSelection(player, inventory, paperCount, selectedItem, 1);
}

function isNotable(item) {
    const hasDurabilityDamage = item?.getComponent("minecraft:durability")?.damage;
    const hasEnchantments = item?.getComponent("minecraft:enchantable")?.getEnchantments().length > 0;
    const isStackable = item?.maxAmount == 1;
    if (!item || hasDurabilityDamage || hasEnchantments || !isStackable) return false;
    else return true;
}

async function amountSelection(player, inventory, paperCount, selectedItem, type, emptySlots = -1) {
    let max = 0;
    if(type == 1) max = Math.min(paperCount, selectedItem.count);
    else max = Math.min(emptySlots, selectedItem.count);
    
    let formValue = 0;
    const form = new ModalFormData()
        .title(`%noting_table.amount_selection`)
        if(type == 2 && (paperCount % 64) + selectedItem.count > 64) {
            formValue += 1;
            form.label(`%noting_table.unnote.warning`)
        }
        form.slider("Amount", 1, max, { defaultValue: 1, valueStep: 1 });
    const response = await form.show(player);
    if (response.canceled) return;
    else if(type == 1) noteItems(player, inventory, selectedItem, response.formValues[formValue]);
    else if(type == 2) unnoteItems(player, inventory, selectedItem, response.formValues[formValue]);
}

function noteItems(player, inventory, selectedItem, amount) {

    const itemToSearchFor = selectedItem.notableItem;
    const itemTocopper_spearWith = selectedItem.notedItem;
    let paperRemoveAmount = amount;
    let itemRemoveAmount = amount;

    for (let i = 0; i < inventory.size && (paperRemoveAmount != 0 || itemRemoveAmount != 0); i++) {
        const currentItem = inventory.getItem(i);
        if (!currentItem) continue;

        const itemId = currentItem.typeId;
        if (itemId === itemToSearchFor && itemRemoveAmount > 0) {

            if (!isNotable(currentItem)) continue;
            inventory.setItem(i, undefined);
            itemRemoveAmount--;
        }
        else if (itemId === "minecraft:paper" && paperRemoveAmount > 0) {
            const itemAmount = currentItem.amount;
            if (itemAmount > paperRemoveAmount) {
                currentItem.amount -= paperRemoveAmount;
                inventory.setItem(i, currentItem);
                paperRemoveAmount = 0;
            } else {
                inventory.setItem(i, undefined);
                paperRemoveAmount -= itemAmount;
            }
        }
    }
    addItemStack(inventory, itemTocopper_spearWith, amount, player);
}

async function unnoteForm(player, blockLocation) {
    const inventory = player.getComponent("minecraft:inventory").container;
    let availableNotes = [];
    let emptySlots = 0;
    let totalUnnotable = 0;
    let paperCount = 0; 
    const form = new ActionFormData().title(`%noting_table.unnote.title`);

    for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);
        if(!item) {
            emptySlots++;
            continue;
        }
        
        const itemId = item.typeId;
        if(item?.typeId == 'minecraft:paper') paperCount += item.amount; //check for paper
        const foundItem = notableItems.find((entry) => entry.notedItem === itemId);
        if(!foundItem) continue;
        const itemAmount = item.amount;

        totalUnnotable += itemAmount;
        const positionInList = availableNotes.findIndex((entry) => entry.notedItem === itemId);
        if (positionInList > -1) availableNotes[positionInList].count += itemAmount;                                         
        else {
            availableNotes.push({ ...foundItem, count: itemAmount });
            form.button(item.localizationKey, foundItem.notedItemTexture);
        }
    }
    form.button(`%noting_table.unnote.unnote_all`);
    form.button(`%noting_table.note.title`);
    
    const response = await form.show(player);
    if (response.canceled) return;
    const notableCount = availableNotes.length;
    const selection = response.selection;
    const selectedItem = availableNotes[selection];
    if (selection == notableCount + 1) noteForm(player, blockLocation);
    else if((emptySlots == 0 || (paperCount == 0 && emptySlots == 1)) && (selectedItem?.count != 1 && selectedItem)) player.sendMessage(`%noting_table.unnote.failed`)
    else if(selection == notableCount) unnoteAllItems(player, inventory, emptySlots, paperCount)
    else amountSelection(player, inventory, paperCount, selectedItem, 2, emptySlots);
}

function unnoteItems(player, inventory, selectedItem, amount) {
    removeItemStack(inventory, selectedItem.notedItem, amount);
    addItemStack(inventory, 'minecraft:paper', amount, player);
    addItemStack(inventory, selectedItem.notableItem, amount, player);
}

//check paper count
function noteAllItems(player, inventory, removableAmount) {
    removeItemStack(inventory, 'minecraft:paper', removableAmount);
    for(let i = 0; i < inventory.size && removableAmount > 0 ; i++) {
        const item = inventory.getItem(i);
        if(!isNotable(item)) continue;

        const itemId = item.typeId;
        const foundItem = notableItems.find((entry) => entry.notableItem === itemId);
        if (!foundItem) continue;

        inventory.setItem(i, undefined);
        addItemStack(inventory, foundItem.notedItem, 1, player);
        removableAmount--;
    }
}

/*special cases

It seems wholely easier to do all of this in a for loop and add an item incrementally then to do it all in one batch

HOW TO DO IT:
1. get item amount
2. remove itemstack
3. reserve itemstack slot (we put the item back later if it still exists)

LOOP:
4. check to see if there is room for paper and item
5. if so, add the paper and item to the inventory, avoiding the reserved slot unless it is the last available slot
6. decrement the item amount
7. if not, stop the loop and place the items back in the reserved slot
*/
function findPaperStackSlot(inventory) {
    for (let s = 0; s < inventory.size; s++) {
        const si = inventory.getItem(s);
        if (si && si.typeId === 'minecraft:paper' && si.amount < (si.maxAmount || 64)) return s;
    }
    return -1;
}

function findEmptySlot(inventory) {
    for (let s = 0; s < inventory.size; s++) {
        if (!inventory.getItem(s)) return s;
    }
    return -1;
}

function addSinglePaperDeterministic(inventory) {
    const ps = findPaperStackSlot(inventory);
    if (ps >= 0) {
        const stack = inventory.getItem(ps);
        stack.amount = (stack.amount || 0) + 1;
        inventory.setItem(ps, stack);
        return { ok: true, usedEmptySlot: false };
    }
    const es = findEmptySlot(inventory);
    if (es >= 0) {
        inventory.setItem(es, new ItemStack('minecraft:paper', 1));
        return { ok: true, usedEmptySlot: true };
    }
    return { ok: false, usedEmptySlot: false };
}

function unnoteAllItems(player, inventory, empty, paperCount) {
    for (let i = 0; i < inventory.size; i++) {
        const item = inventory.getItem(i);
        if (!item) continue;

        const foundItem = notableItems.find(e => e.notedItem === item.typeId);
        if (!foundItem) continue;

        let remaining = item.amount;

        while (remaining > 0) {
            // find a slot for unstackable
            let targetSlot = findEmptySlot(inventory);

            // if no empty slot, but this is the last item, use current slot
            if (targetSlot === -1 && remaining === 1) {
                targetSlot = i;
            }

            // if still no slot, we cannot convert further
            if (targetSlot === -1) break;

            // check if there is room for paper
            const paperSlot = findPaperStackSlot(inventory);
            if (paperSlot === -1 && targetSlot === -1) break; // no room for paper

            // remove one noted item safely
            remaining--;
            if (remaining === 0 && targetSlot === i) {
                // slot will be immediately reused
                inventory.setItem(i, undefined);
            } else if (remaining === 0) {
                inventory.setItem(i, undefined);
            } else {
                inventory.setItem(i, new ItemStack(item.typeId, remaining));
            }

            // place unstackable in the chosen slot
            inventory.setItem(targetSlot, new ItemStack(foundItem.notableItem, 1));

            // add paper
            const paperAdded = addSinglePaperDeterministic(inventory);
            if (!paperAdded) break;
            paperCount++;
        }
    }

    return paperCount;
}


function getEmptyInventorySlots(inventory) {
    let emptySlots = 0;
    for(let i = 0; i < inventory.size; i++) {
        if(!inventory.getItem(i)) emptySlots++;
    }
    return emptySlots;
}
