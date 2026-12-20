import os
import sys
import numpy as np
from PIL import Image, ImageFilter, ImageOps

sys.path.append(r"d:\Antigravity\Addicts\beholder-chronicles\scripts")
import process_assets as pa

BRAIN_DIR = pa.BRAIN_DIR
OUT_BASE = pa.OUT_BASE
TEX_DIR = os.path.join(OUT_BASE, "textures")


def generate_bump_and_roughness(tex_base_name, bump_contrast=1.55, normal_strength=3.6):
    """
    Generate crisp grayscale height/bump map (*_bump.png), high-relief normal map (*_normal.png),
    and roughness map (*_rough.png) from an existing 1024x1024 diffuse texture so walls, floors,
    and ceilings look sculpted in true 3D under dramatic torchlight.
    """
    src = os.path.join(TEX_DIR, f"{tex_base_name}.png")
    if not os.path.exists(src):
        print(f"SKIP missing texture: {src}")
        return
    img = Image.open(src).convert("RGB")
    gray_pil = ImageOps.autocontrast(img.convert("L"), cutoff=2)
    # Multi-scale detail blend: sharp micro-detail + broad block relief
    broad = gray_pil.filter(ImageFilter.GaussianBlur(radius=3.0))
    g_arr = np.array(gray_pil, dtype=np.float32) / 255.0
    b_arr = np.array(broad, dtype=np.float32) / 255.0
    height = np.clip((g_arr * 0.68 + b_arr * 0.32 - 0.5) * bump_contrast + 0.5, 0.0, 1.0)

    bump_u8 = np.clip(height * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(bump_u8, mode="L").save(os.path.join(TEX_DIR, f"{tex_base_name}_bump.png"), optimize=True)

    # Roughness: dark recessed mortar = very matte (0.94), raised stone highlights = subtle sheen (0.58-0.78)
    rough = np.clip(0.96 - height * 0.36, 0.48, 0.98)
    if "cistern" in tex_base_name or "sanctum" in tex_base_name:
        rough = np.clip(rough - 0.14, 0.32, 0.95)
    rough_u8 = np.clip(rough * 255.0, 0, 255).astype(np.uint8)
    Image.fromarray(rough_u8, mode="L").save(os.path.join(TEX_DIR, f"{tex_base_name}_rough.png"), optimize=True)

    # Boosted multi-scale Sobel normal map from enhanced height
    norm = pa.generate_normal_map(Image.fromarray(bump_u8, mode="L").convert("RGB"), strength=normal_strength)
    norm.save(os.path.join(TEX_DIR, f"{tex_base_name}_normal.png"), optimize=True)
    print(f"[PBR 3D] {tex_base_name} -> bump + normal + roughness")


def find_latest_brain(substr):
    matches = [f for f in os.listdir(BRAIN_DIR) if substr in f.lower() and f.endswith(".jpg")]
    if not matches:
        return None
    matches.sort()
    return matches[-1]


def main():
    print("=== Processing Environment Polish, Ornate Walls, Ceilings, Skeletons & Rats ===")

    # 1. Process New Vaulted & Coffered Ceilings + Ornate Wall Variants
    pa.process_texture("dungeon_vaulted_ceiling_texture_v2_1797752768057.jpg", "ceil_vault", size=1024, make_normal=True, normal_strength=3.6)
    pa.process_texture("dwarven_coffered_ceiling_texture_v2_1797752790152.jpg", "ceil_coffered", size=1024, make_normal=True, normal_strength=3.6)
    pa.process_texture("amethyst_dungeon_wall_ornate_1797752829478.jpg", "wall_amethyst_ornate", size=1024, make_normal=True, normal_strength=3.6)
    pa.process_texture("dungeon_frieze_wall_vga_1797752827595.jpg", "wall_crypt_frieze", size=1024, make_normal=True, normal_strength=3.6)

    # 2. Generate True 3D Bump + Boosted Normal + Roughness Maps for ALL 3D Textures!
    all_textures = [
        "wall_amethyst",
        "wall_amethyst_ornate",
        "wall_crypt_frieze",
        "wall_rustbrick",
        "wall_mossy",
        "wall_silver",
        "wall_foundry",
        "wall_underdark",
        "floor_crypt",
        "floor_sanctum",
        "floor_foundry",
        "floor_cistern",
        "ceil_vault",
        "ceil_coffered",
        "door_portcullis"
    ]
    for name in all_textures:
        generate_bump_and_roughness(name)

    # 3. Slice New 2x2 Skeleton & Dead Body Props
    pa.process_grid_sheet(
        "dungeon_corpse_skeleton_props_1797752749143.jpg",
        "ui",
        ["corpse_knight", "corpse_adventurer", "corpse_mummy", "corpse_chains"],
        2, 2, (384, 384), margin=0.04, align_bottom=True
    )

    # 4. Slice New 2x2 Environmental Variety Props (stream puddle, curtain web, wall moss, rubble)
    pa.process_grid_sheet(
        "dungeon_env_variety_sheet_1797752751297.jpg",
        "ui",
        ["env_stream", "env_web_curtain", "env_wall_moss", "env_rubble"],
        2, 2, (384, 384), margin=0.04, align_bottom=False
    )

    # 5. Slice New 2x2 Ornate Wall Architecture Plaques & Banners
    pa.process_grid_sheet(
        "dungeon_wall_ornaments_2x2_1797752742747.jpg",
        "ui",
        ["wall_plaque_gargoyle", "wall_banner_crimson", "wall_shrine_niche", "wall_medallion_dwarf"],
        2, 2, (384, 384), margin=0.04, align_bottom=False
    )

    # 6. Process 2-Frame Animated Scurrying Dungeon Rat!
    pa.process_enemy_2frame(
        "dungeon_rat_sprite_sheet_1797752741037.jpg",
        "rat",
        size=(256, 256),
        align_bottom=True
    )

    print("All environment polish assets processed!")


if __name__ == "__main__":
    main()
