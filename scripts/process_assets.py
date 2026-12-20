import os
import sys
from collections import deque
import numpy as np
from PIL import Image, ImageFilter

BRAIN_DIR = r"C:\Users\bashi\.gemini\antigravity\brain\933f789c-35a2-499a-8c1d-4cba47edf48c"
OUT_BASE = r"d:\Antigravity\Addicts\beholder-chronicles\public\assets"


def ensure_dir(path):
    os.makedirs(path, exist_ok=True)


def remove_magenta_bg(img_rgba, tolerance=88, spill_strength=1.0):
    """
    Flood-fill chroma-key removal of solid #FF00FF magenta from outer image borders,
    followed by careful edge anti-aliasing and magenta despill so interior purple/crimson
    details (like the Darkmoon Orb or crimson robes) remain 100% intact.
    """
    arr = np.array(img_rgba.convert("RGBA"), dtype=np.float32)
    h, w, _ = arr.shape
    r, g, b = arr[:, :, 0], arr[:, :, 1], arr[:, :, 2]

    # Magenta score: high red, high blue, low green
    # Distance from pure (255, 0, 255)
    dist_mag = np.sqrt((255.0 - r) ** 2 + (g) ** 2 + (255.0 - b) ** 2)
    mag_dominance = np.minimum(r, b) - g

    is_bg_candidate = (dist_mag < tolerance) | ((mag_dominance > 68) & (g < 145) & (r > 135) & (b > 135))

    # Flood-fill from all 4 border edges to protect interior purple/violet pixels!
    visited = np.zeros((h, w), dtype=bool)
    queue = deque()

    for x in range(w):
        if is_bg_candidate[0, x]:
            visited[0, x] = True
            queue.append((0, x))
        if is_bg_candidate[h - 1, x]:
            visited[h - 1, x] = True
            queue.append((h - 1, x))
    for y in range(h):
        if is_bg_candidate[y, 0] and not visited[y, 0]:
            visited[y, 0] = True
            queue.append((y, 0))
        if is_bg_candidate[y, w - 1] and not visited[y, w - 1]:
            visited[y, w - 1] = True
            queue.append((y, w - 1))

    while queue:
        cy, cx = queue.popleft()
        for dy, dx in ((-1, 0), (1, 0), (0, -1), (0, 1)):
            ny, nx = cy + dy, cx + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx]:
                if is_bg_candidate[ny, nx]:
                    visited[ny, nx] = True
                    queue.append((ny, nx))

    # Also catch isolated enclosed bright magenta holes (e.g., inside chain links, ring holes, bow string gap, beholder stalks)
    strict_pure_mag = (dist_mag < 78) & (mag_dominance > 110) & (g < 85)
    bg_mask = visited | strict_pure_mag

    # Compute distance-to-bg (1-2 pixel halo band) for clean edge alpha feather & despill
    # Dilate bg_mask by 2 pixels using max filter trick
    bg_u8 = (bg_mask.astype(np.uint8) * 255)
    bg_pil = Image.fromarray(bg_u8, mode="L")
    dilated_1 = np.array(bg_pil.filter(ImageFilter.MaxFilter(3))) > 0
    dilated_2 = np.array(bg_pil.filter(ImageFilter.MaxFilter(5))) > 0
    edge_band = dilated_2 & (~bg_mask)
    inner_edge = dilated_1 & (~bg_mask)

    alpha = np.where(bg_mask, 0.0, 255.0)

    # Soften residual pink JPEG halo pixels in the 2px boundary band
    # Calculate how magenta each boundary pixel is
    edge_mag_score = np.clip((mag_dominance - 15.0) / 115.0, 0.0, 1.0)
    # Pixels on the very outer 1px ring with strong magenta tint get partially transparent & despilled
    alpha = np.where(
        inner_edge & (mag_dominance > 28),
        np.clip(255.0 * (1.0 - edge_mag_score * 0.92), 0.0, 255.0),
        alpha,
    )
    alpha = np.where(
        edge_band & (~inner_edge) & (mag_dominance > 48),
        np.clip(255.0 * (1.0 - edge_mag_score * 0.65), 0.0, 255.0),
        alpha,
    )

    # Despill RGB on edge band: suppress excess magenta so edge borders look dark/clean instead of pink
    if spill_strength > 0:
        excess = np.maximum(0.0, np.minimum(r, b) - g) * spill_strength
        r_despilled = np.clip(r - excess * 0.85, 0.0, 255.0)
        b_despilled = np.clip(b - excess * 0.85, 0.0, 255.0)
        # On semi-transparent edge pixels, push toward dark ink outline color to eliminate pink fringe
        arr[:, :, 0] = np.where(edge_band & (mag_dominance > 15), r_despilled, r)
        arr[:, :, 2] = np.where(edge_band & (mag_dominance > 15), b_despilled, b)

    arr[:, :, 3] = alpha
    # Zero out RGB for fully transparent pixels to keep PNG compression clean & prevent WebGL mipmap bleeding!
    zero_alpha = alpha < 6.0
    arr[zero_alpha, 0] = 0.0
    arr[zero_alpha, 1] = 0.0
    arr[zero_alpha, 2] = 0.0
    arr[zero_alpha, 3] = 0.0

    return Image.fromarray(arr.astype(np.uint8), mode="RGBA")


def trim_and_pad(img_rgba, target_size=(256, 256), margin_frac=0.06, align_bottom=False):
    """Crop to tight non-transparent bounding box, preserve aspect ratio, and pad cleanly."""
    bbox = img_rgba.getbbox()
    if not bbox:
        return Image.new("RGBA", target_size, (0, 0, 0, 0))
    cropped = img_rgba.crop(bbox)
    tw, th = target_size
    usable_w = int(tw * (1.0 - 2 * margin_frac))
    usable_h = int(th * (1.0 - 2 * margin_frac))
    scale = min(usable_w / cropped.width, usable_h / cropped.height)
    nw = max(1, int(round(cropped.width * scale)))
    nh = max(1, int(round(cropped.height * scale)))
    resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)

    canvas = Image.new("RGBA", target_size, (0, 0, 0, 0))
    ox = (tw - nw) // 2
    if align_bottom:
        oy = int(th * (1.0 - margin_frac)) - nh
    else:
        oy = (th - nh) // 2
    canvas.paste(resized, (ox, oy), resized)
    return canvas


def generate_normal_map(img_rgb, strength=2.6):
    """Compute a crisp tangent-space RGB normal map via Sobel gradients for true 3D lighting."""
    gray = np.array(img_rgb.convert("L"), dtype=np.float32) / 255.0
    # Wrap-pad so normal map stays seamless at tile borders
    p = np.pad(gray, 1, mode="wrap")
    gx = (
        (p[:-2, 2:] + 2.0 * p[1:-1, 2:] + p[2:, 2:])
        - (p[:-2, :-2] + 2.0 * p[1:-1, :-2] + p[2:, :-2])
    )
    gy = (
        (p[2:, :-2] + 2.0 * p[2:, 1:-1] + p[2:, 2:])
        - (p[:-2, :-2] + 2.0 * p[:-2, 1:-1] + p[:-2, 2:])
    )
    nx = -gx * strength
    ny = -gy * strength
    nz = np.ones_like(nx)
    length = np.sqrt(nx * nx + ny * ny + nz * nz) + 1e-6
    nx /= length
    ny /= length
    nz /= length

    rgb = np.stack(
        [
            np.clip((nx * 0.5 + 0.5) * 255.0, 0, 255),
            np.clip((ny * 0.5 + 0.5) * 255.0, 0, 255),
            np.clip((nz * 0.5 + 0.5) * 255.0, 0, 255),
        ],
        axis=-1,
    ).astype(np.uint8)
    return Image.fromarray(rgb, mode="RGB")


def process_texture(src_name, out_name, size=1024, make_normal=True, normal_strength=2.6):
    src = os.path.join(BRAIN_DIR, src_name)
    if not os.path.exists(src):
        print(f"MISSING texture: {src}")
        return
    img = Image.open(src).convert("RGB")
    if img.size != (size, size):
        img = img.resize((size, size), Image.Resampling.LANCZOS)
    tex_dir = os.path.join(OUT_BASE, "textures")
    ensure_dir(tex_dir)
    img.save(os.path.join(tex_dir, f"{out_name}.png"), optimize=True)
    if make_normal:
        norm = generate_normal_map(img, strength=normal_strength)
        norm.save(os.path.join(tex_dir, f"{out_name}_normal.png"), optimize=True)
    print(f"[TEX] {out_name} ({size}x{size})")


def process_portrait(src_name, out_name, size=384):
    src = os.path.join(BRAIN_DIR, src_name)
    if not os.path.exists(src):
        print(f"MISSING portrait: {src}")
        return
    img = Image.open(src).convert("RGB")
    img = img.resize((size, size), Image.Resampling.LANCZOS)
    out_dir = os.path.join(OUT_BASE, "portraits")
    ensure_dir(out_dir)
    img.save(os.path.join(out_dir, f"{out_name}.png"), optimize=True)
    print(f"[PORTRAIT] {out_name}")


def process_cutscene(src_name, out_name, max_w=1280):
    src = os.path.join(BRAIN_DIR, src_name)
    if not os.path.exists(src):
        print(f"MISSING cutscene: {src}")
        return
    img = Image.open(src).convert("RGB")
    if img.width > max_w:
        ratio = max_w / img.width
        img = img.resize((max_w, int(img.height * ratio)), Image.Resampling.LANCZOS)
    out_dir = os.path.join(OUT_BASE, "cutscenes")
    ensure_dir(out_dir)
    img.save(os.path.join(out_dir, f"{out_name}.jpg"), quality=92, optimize=True)
    print(f"[CUTSCENE] {out_name} ({img.size})")


def process_enemy_2frame(src_name, out_name, size=(512, 512), align_bottom=True):
    src = os.path.join(BRAIN_DIR, src_name)
    if not os.path.exists(src):
        print(f"MISSING enemy: {src}")
        return
    img = Image.open(src).convert("RGBA")
    w, h = img.size
    left_half = remove_magenta_bg(img.crop((0, 0, w // 2, h)))
    right_half = remove_magenta_bg(img.crop((w // 2, 0, w, h)))

    # Scale both frames consistently using the taller/wider of the two so monster size never jumps!
    b1 = left_half.getbbox()
    b2 = right_half.getbbox()
    if not b1 or not b2:
        print(f"WARN empty bbox in {out_name}")
        return
    c1 = left_half.crop(b1)
    c2 = right_half.crop(b2)
    max_w = max(c1.width, c2.width)
    max_h = max(c1.height, c2.height)
    tw, th = size
    margin = 0.05
    scale = min((tw * (1 - 2 * margin)) / max_w, (th * (1 - 2 * margin)) / max_h)

    out_dir = os.path.join(OUT_BASE, "enemies")
    ensure_dir(out_dir)

    for suffix, crop_img in (("idle", c1), ("attack", c2)):
        nw = max(1, int(round(crop_img.width * scale)))
        nh = max(1, int(round(crop_img.height * scale)))
        resized = crop_img.resize((nw, nh), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", size, (0, 0, 0, 0))
        ox = (tw - nw) // 2
        oy = int(th * (1.0 - margin)) - nh if align_bottom else (th - nh) // 2
        canvas.paste(resized, (ox, oy), resized)
        canvas.save(os.path.join(out_dir, f"{out_name}_{suffix}.png"), optimize=True)
    print(f"[ENEMY 2-FRAME] {out_name} -> idle & attack")


def process_single_sprite(src_name, subdir, out_name, size=(512, 512), align_bottom=True, margin=0.05):
    src = os.path.join(BRAIN_DIR, src_name)
    if not os.path.exists(src):
        print(f"MISSING sprite: {src}")
        return
    img = Image.open(src).convert("RGBA")
    clean = remove_magenta_bg(img)
    final = trim_and_pad(clean, target_size=size, margin_frac=margin, align_bottom=align_bottom)
    out_dir = os.path.join(OUT_BASE, subdir)
    ensure_dir(out_dir)
    final.save(os.path.join(out_dir, f"{out_name}.png"), optimize=True)
    print(f"[SPRITE] {subdir}/{out_name}")


def process_grid_sheet(src_name, subdir, grid_names, cols, rows, cell_out_size=(256, 256), margin=0.08, align_bottom=False):
    src = os.path.join(BRAIN_DIR, src_name)
    if not os.path.exists(src):
        print(f"MISSING sheet: {src}")
        return
    img = Image.open(src).convert("RGBA")
    w, h = img.size
    cw = w / cols
    ch = h / rows
    out_dir = os.path.join(OUT_BASE, subdir)
    ensure_dir(out_dir)

    for idx, name in enumerate(grid_names):
        if not name:
            continue
        r = idx // cols
        c = idx % cols
        x0 = int(round(c * cw))
        y0 = int(round(r * ch))
        x1 = int(round((c + 1) * cw))
        y1 = int(round((r + 1) * ch))
        cell = img.crop((x0, y0, x1, y1))
        clean = remove_magenta_bg(cell)
        final = trim_and_pad(clean, target_size=cell_out_size, margin_frac=margin, align_bottom=align_bottom)
        final.save(os.path.join(out_dir, f"{name}.png"), optimize=True)
    print(f"[GRID {cols}x{rows}] {src_name} -> {len(grid_names)} sprites in {subdir}/")


def find_latest(prefix):
    matches = [f for f in os.listdir(BRAIN_DIR) if f.startswith(prefix) and f.endswith(".jpg")]
    if not matches:
        return None
    matches.sort()
    return matches[-1]


def main():
    print("=== Processing Ultra-HD Eye of Darkmoon Assets ===")

    # 1. Seamless 3D Dungeon Textures + Normal Maps
    process_texture("dungeon_stone_wall_eob2_cyclopean_v2_1797740357786.jpg", "wall_amethyst", size=1024, normal_strength=3.0)
    process_texture("dungeon_brick_wall_eob_v2_1797740357391.jpg", "wall_rustbrick", size=1024, normal_strength=2.8)
    process_texture("mossy_dungeon_wall_vga_v3_1797740391189.jpg", "wall_mossy", size=1024, normal_strength=2.6)
    process_texture("silver_temple_dungeon_wall_1797740338381.jpg", "wall_silver", size=1024, normal_strength=3.2)
    process_texture("dungeon_flagstone_texture_v2_1797740357277.jpg", "floor_crypt", size=1024, normal_strength=2.4)
    process_texture("silver_sanctum_floor_texture_1797740334984.jpg", "floor_sanctum", size=1024, normal_strength=2.2)
    process_texture("dungeon_iron_door_vga_1797740339484.jpg", "door_portcullis", size=1024, normal_strength=3.0)
    process_texture("slate_stone_ui_bg_v2_1797740356022.jpg", "ui_stone_bg", size=512, make_normal=False)

    # 2. Hero Portraits (6 heroes)
    process_portrait("yoruth_dwarf_portrait_1797740390744.jpg", "yoruth", size=384)
    process_portrait("vyinda_portrait_1797740388072.jpg", "vyinda", size=384)
    process_portrait("andrela_cleric_portrait_1797740390842.jpg", "andrela", size=384)
    process_portrait("aldric_wizard_portrait_1797740392837.jpg", "aldric", size=384)
    process_portrait("prince_keirgar_portrait_1797740389705.jpg", "keirgar", size=384)
    process_portrait("amber_portrait_1797740394030.jpg", "amber", size=384)

    # 3. Cutscenes & Title Art
    process_cutscene("dungeon_beholder_title_cover_1797740390546.jpg", "title_cover", max_w=1600)
    process_cutscene("crimson_archmage_cutscene_1797740446377.jpg", "malakor", max_w=1024)
    process_cutscene("drow_patrol_encounter_1797740463277.jpg", "drow_patrol", max_w=1024)

    # 4. Animated 2-Frame Enemy Sprites + NPC
    process_enemy_2frame("hell_hound_sprite_sheet_v3_1797740477057.jpg", "hellhound", size=(512, 512), align_bottom=True)
    process_enemy_2frame("armored_crypt_guard_spritesheet_v2_1797740442964.jpg", "guard", size=(512, 512), align_bottom=True)
    process_enemy_2frame("drow_warrior_sprite_sheet_1797740422431.jpg", "drow", size=(512, 512), align_bottom=True)
    process_enemy_2frame("death_knight_sprite_sheet_v2_1797740448171.jpg", "deathknight", size=(512, 512), align_bottom=True)
    process_enemy_2frame("mantis_temple_warrior_sheet_1797740419964.jpg", "mantis", size=(512, 512), align_bottom=True)
    process_enemy_2frame("beholder_boss_sprite_sheet_1797740426776.jpg", "beholder", size=(640, 640), align_bottom=False)
    process_single_sprite("prince_keirgar_in_chains_1797740418307.jpg", "enemies", "keirgar_chained", size=(512, 512), align_bottom=True)

    # 5. Compass Dome Housing
    process_single_sprite("eob_compass_housing_1797740399204.jpg", "ui", "compass_dome", size=(512, 420), align_bottom=True, margin=0.02)

    # 6. Item Icon Sheets (27 crisp illustrated items!)
    process_grid_sheet(
        "dnd_weapon_shield_icons_3x3_1797740463622.jpg",
        "items",
        ["sword", "axe", "mace", "dagger", "runeblade", "wand", "bow", "arrows", "shield"],
        3, 3, (192, 192), margin=0.07
    )
    process_grid_sheet(
        "rpg_armor_magic_jewelry_icons_3x3_v2_1797740472198.jpg",
        "items",
        ["ankh", "spellbook", "scroll", "helmet", "armor", "boots", "amulet", "ring_emerald", "ring_ruby"],
        3, 3, (192, 192), margin=0.07
    )
    process_grid_sheet(
        "fantasy_items_3x3_sheet_1797740448127.jpg",
        "items",
        ["potion_red", "potion_green", "potion_blue", "rations", "key_iron", "key_moonstone", "kenku_egg", "gold", "darkmoon_orb"],
        3, 3, (192, 192), margin=0.07
    )

    # 7. Dungeon Props Sheet (2x2)
    process_grid_sheet(
        "dungeon_props_sprite_sheet_1797740447825.jpg",
        "ui",
        ["prop_barrel", "prop_chest_closed", "prop_torch", "prop_fern"],
        2, 2, (384, 384), margin=0.05, align_bottom=True
    )

    # 8. Optional newly generated Wall Mechanisms & HUD Accents sheets (auto-detected if present)
    for fname in sorted(os.listdir(BRAIN_DIR)):
        low = fname.lower()
        if not low.endswith(".jpg"):
            continue
        if ("lever" in low or "keyhole" in low or "mechanism" in low or "wall_prop" in low or "interactive" in low) and "17977405" in low or "17977406" in low:
            pass

    print("Base asset processing complete!")


if __name__ == "__main__":
    main()
