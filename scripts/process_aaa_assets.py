import os
import sys
from PIL import Image

sys.path.append(r"d:\Antigravity\Addicts\beholder-chronicles\scripts")
import process_assets as pa

BRAIN_DIR = pa.BRAIN_DIR
OUT_BASE = pa.OUT_BASE


def process_ui_rect(src_path, out_name, size=(512, 160)):
    if not os.path.exists(src_path):
        print(f"MISSING UI rect: {src_path}")
        return
    img = Image.open(src_path).convert("RGB")
    img = img.resize(size, Image.Resampling.LANCZOS)
    out_dir = os.path.join(OUT_BASE, "ui")
    pa.ensure_dir(out_dir)
    img.save(os.path.join(out_dir, f"{out_name}.png"), optimize=True)
    print(f"[UI RECT] {out_name} {size}")


def process_cutscene_abs(src_path, out_name, max_w=1280):
    if not os.path.exists(src_path):
        print(f"MISSING cutscene: {src_path}")
        return
    img = Image.open(src_path).convert("RGB")
    if img.width > max_w:
        ratio = max_w / img.width
        img = img.resize((max_w, int(img.height * ratio)), Image.Resampling.LANCZOS)
    out_dir = os.path.join(OUT_BASE, "cutscenes")
    pa.ensure_dir(out_dir)
    img.save(os.path.join(out_dir, f"{out_name}.jpg"), quality=90, optimize=True)
    print(f"[CUTSCENE] {out_name} {img.size}")


def main():
    print("=== Processing AAA Expansion Assets ===")

    # 1. AAA Stone UI Textures & Buttons
    pa.process_texture("dungeon_stone_ui_panel_v2_1797748128566.jpg", "ui_stone_panel", size=512, make_normal=False)
    process_ui_rect(os.path.join(BRAIN_DIR, "dungeon_stone_button_sprite_1797748109358.jpg"), "btn_stone", (512, 160))
    process_ui_rect(os.path.join(BRAIN_DIR, "medieval_dungeon_crimson_button_v2_1797748147399.jpg"), "btn_stone_crimson", (512, 160))

    # 2. Realistic Carved Dark-Marble Inventory Paperdoll Mannequin
    pa.process_single_sprite("rpg_paperdoll_mannequin_1797748104149.jpg", "ui", "inventory_figure", size=(420, 560), align_bottom=True, margin=0.02)

    # 3. New 3D Dungeon Level Textures + Normal Maps
    pa.process_texture("bloodstone_foundry_wall_1797748108342.jpg", "wall_foundry", size=1024, normal_strength=3.0)
    pa.process_texture("drow_underdark_obsidian_wall_v2_1797748128510.jpg", "wall_underdark", size=1024, normal_strength=3.0)
    pa.process_texture("dwarven_foundry_floor_tile_1797748104799.jpg", "floor_foundry", size=1024, normal_strength=2.6)
    pa.process_texture("flooded_sunken_cistern_floor_tile_1797748106993.jpg", "floor_cistern", size=1024, normal_strength=2.3)

    # 4. 7 New 2-Frame Animated Enemy Sprites
    pa.process_enemy_2frame("giant_underdark_spider_sheet_1797748192934.jpg", "spider", size=(512, 512), align_bottom=True)
    pa.process_enemy_2frame("iron_forge_golem_sprite_sheet_1797748202921.jpg", "golem", size=(512, 512), align_bottom=True)
    pa.process_enemy_2frame("mind_flayer_sprite_sheet_1797748193643.jpg", "mindflayer", size=(512, 512), align_bottom=True)
    pa.process_enemy_2frame("necromancer_lich_spritesheet_1797748189547.jpg", "lich", size=(512, 512), align_bottom=False)
    pa.process_enemy_2frame("cave_troll_sprite_sheet_1797748198256.jpg", "troll", size=(512, 512), align_bottom=True)
    pa.process_enemy_2frame("fire_elemental_spritesheet_1797748190526.jpg", "elemental", size=(512, 512), align_bottom=False)
    pa.process_enemy_2frame("stone_gargoyle_sprite_sheet_1797748191066.jpg", "gargoyle", size=(512, 512), align_bottom=True)

    # 5. New 3x3 Legendary Weapons & Relics Icon Sheet
    pa.process_grid_sheet(
        "legendary_rpg_items_grid_1797748193017.jpg",
        "items",
        ["frostblade", "warhammer", "ruby_scimitar", "halberd", "crossbow", "archstaff", "tower_shield", "frost_orb", "darkmoon_crown"],
        3, 3, (192, 192), margin=0.07
    )

    # 6. 3 New NPC Portraits
    pa.process_portrait("elder_morvath_portrait_1797748277973.jpg", "morvath", size=384)
    pa.process_portrait("thane_grimrock_portrait_1797748281060.jpg", "grimrock", size=384)
    pa.process_portrait("sera_vaelen_portrait_1797748273816.jpg", "sera", size=384)

    # 7. 3 New Cinematic Cutscenes
    process_cutscene_abs(os.path.join(BRAIN_DIR, "sunken_cisterns_cutscene_1797748278118.jpg"), "sunken_cisterns")
    process_cutscene_abs(r"C:\Users\bashi\.gemini\antigravity\brain\9af06cd6-8bed-41f9-97c0-b4a5a3509a8c\bloodstone_foundry_cutscene_1797748274660.jpg", "bloodstone_foundry")
    process_cutscene_abs(os.path.join(BRAIN_DIR, "drow_underdark_citadel_1797748276598.jpg"), "underdark_citadel")

    print("AAA asset processing complete!")


if __name__ == "__main__":
    main()
