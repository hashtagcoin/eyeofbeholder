import * as THREE from 'three';

const TILE = 3.0;
const WALL_H = 2.85;
const EYE_Y = 1.44;

// Direction vectors matching game grid: 0=North(0,-1), 1=East(1,0), 2=South(0,1), 3=West(-1,0)
export const DIR_DX = [0, 1, 0, -1];
export const DIR_DY = [-1, 0, 1, 0];

// Yaw angles in Three.js (camera default looks down -Z = North!)
// North (0) -> yaw 0, East (1) -> -PI/2, South (2) -> -PI, West (3) -> -3*PI/2 (or +PI/2)
const DIR_YAW = [0, -Math.PI / 2, Math.PI, Math.PI / 2];

export class Dungeon3D {
  constructor(canvas, onHoverChange, onWorldClick) {
    this.canvas = canvas;
    this.onHoverChange = onHoverChange;
    this.onWorldClick = onWorldClick;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(64, 4 / 3, 0.1, 45);
    this.camera.position.set(0, EYE_Y, 0);

    this.texLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.materialCache = new Map();

    // Dynamic world containers
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    // Player carried torchlight (rich warm illumination showcasing normal-mapped stone!)
    this.playerLight = new THREE.PointLight(0xffdcb3, 14.5, 16.5, 1.35);
    this.playerLight.position.set(0, EYE_Y + 0.25, 0);
    this.scene.add(this.playerLight);

    this.ambientLight = new THREE.AmbientLight(0x8a7db0, 1.55);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xb2a6e0, 0x4e3f66, 1.15);
    this.scene.add(this.hemiLight);

    this.glowSpriteTex = this._createGlowSpriteTexture();

    // Camera interpolation state
    this.camPos = new THREE.Vector3(0, EYE_Y, 0);
    this.targetPos = new THREE.Vector3(0, EYE_Y, 0);
    this.camYaw = 0;
    this.targetYaw = 0;
    this.bobTimer = 0;
    this.bumpVec = new THREE.Vector3();
    this.bumpTime = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.smoothMovement = true;

    // Tracked meshes for updates & raycasting
    this.interactables = [];
    this.doorMeshes = new Map();     // doorId -> { mesh, openProgress, isOpen }
    this.secretMeshes = new Map();   // secretId -> { mesh, openProgress, isOpen }
    this.leverMeshes = new Map();    // leverId -> { mesh, pulled }
    this.chestMeshes = new Map();    // chestId -> { mesh, opened }
    this.enemySprites = new Map();   // enemyId -> { group, sprite, shadow, idleTex, atkTex, data, ... }
    this.npcSprites = new Map();     // npcId -> { group, sprite, shadow }
    this.groundMeshes = new Map();   // itemUid -> { group, sprite }
    this.torchLights = [];           // { light, baseIntensity, phase, sprite }
    this.projectiles = [];           // active flying 3D spells/arrows/beams
    this.particles = [];             // active burst particles
    this.stairPortalMesh = null;

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2(-99, -99);
    this.hoveredMeta = null;

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    this._onPointerMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    this._onPointerLeave = () => {
      this.pointer.set(-99, -99);
      if (this.hoveredMeta) {
        this.hoveredMeta = null;
        this.onHoverChange(null);
      }
    };
    this._onClick = (e) => {
      if (e.button !== 0) return;
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      const hit = this._pickInteractable();
      this.onWorldClick(hit);
    };

    this.canvas.addEventListener('pointermove', this._onPointerMove);
    this.canvas.addEventListener('pointerleave', this._onPointerLeave);
    this.canvas.addEventListener('click', this._onClick);
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const parent = this.canvas.parentElement;
    if (!parent) return;
    const w = Math.max(320, parent.clientWidth);
    const h = Math.max(240, parent.clientHeight);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  _createGlowSpriteTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    g.addColorStop(0.28, 'rgba(255, 235, 160, 0.92)');
    g.addColorStop(0.58, 'rgba(255, 140, 40, 0.45)');
    g.addColorStop(1.0, 'rgba(255, 60, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _loadTex(url, isColor = true) {
    const key = `${url}_${isColor}`;
    if (this.textureCache.has(key)) return this.textureCache.get(key);
    const tex = this.texLoader.load(url);
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    tex.magFilter = THREE.LinearFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    this.textureCache.set(key, tex);
    return tex;
  }

  _getWallMaterial(kind) {
    const key = `wall_${kind}`;
    if (this.materialCache.has(key)) return this.materialCache.get(key);
    const map = this._loadTex(`/assets/textures/wall_${kind}.png`, true);
    const normalMap = this._loadTex(`/assets/textures/wall_${kind}_normal.png`, false);
    const mat = new THREE.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.78,
      metalness: kind === 'silver' ? 0.24 : 0.1
    });
    this.materialCache.set(key, mat);
    return mat;
  }

  _getFloorMaterial(texName) {
    const key = `floor_${texName}`;
    if (this.materialCache.has(key)) return this.materialCache.get(key);
    const map = this._loadTex(`/assets/textures/${texName}.png`, true);
    const normalMap = this._loadTex(`/assets/textures/${texName}_normal.png`, false);
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    normalMap.wrapS = normalMap.wrapT = THREE.RepeatWrapping;
    const mat = new THREE.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(0.9, 0.9),
      roughness: texName === 'floor_sanctum' ? 0.56 : 0.84,
      metalness: texName === 'floor_sanctum' ? 0.22 : 0.08
    });
    this.materialCache.set(key, mat);
    return mat;
  }

  _getDoorMaterial() {
    if (this.materialCache.has('door_portcullis')) return this.materialCache.get('door_portcullis');
    const map = this._loadTex('/assets/textures/door_portcullis.png', true);
    const normalMap = this._loadTex('/assets/textures/door_portcullis_normal.png', false);
    const mat = new THREE.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(1.3, 1.3),
      roughness: 0.62,
      metalness: 0.38
    });
    this.materialCache.set('door_portcullis', mat);
    return mat;
  }

  gridToWorld(gx, gy) {
    return new THREE.Vector3(gx * TILE, 0, gy * TILE);
  }

  buildLevel(levelState) {
    // Clear previous world cleanly
    while (this.worldGroup.children.length > 0) {
      this.worldGroup.remove(this.worldGroup.children[0]);
    }
    this.interactables = [];
    this.doorMeshes.clear();
    this.secretMeshes.clear();
    this.leverMeshes.clear();
    this.chestMeshes.clear();
    this.enemySprites.clear();
    this.npcSprites.clear();
    this.groundMeshes.clear();
    this.torchLights = [];
    this.projectiles = [];
    this.particles = [];
    this.billboardProps = [];
    this.ambientPoints = null;
    this.ambientVel = null;
    this.stairPortalMesh = null;

    const def = levelState.def;
    this.scene.background = new THREE.Color(def.fogColor);
    this.scene.fog = new THREE.FogExp2(def.fogColor, def.fogDensity * 0.62);
    this.ambientLight.color.setHex(def.ambientColor);
    this.ambientLight.intensity = Math.max(1.5, def.ambientIntensity * 1.65);
    this.hemiLight.color.setHex(def.defaultWall === 'silver' ? 0xc2d4f5 : 0xb39ed9);
    this.hemiLight.groundColor.setHex(def.defaultWall === 'silver' ? 0x45526e : 0x523c4e);

    const grid = def.grid;
    const rows = grid.length;
    const cols = grid[0].length;

    const wallGeo = new THREE.BoxGeometry(TILE, WALL_H, TILE);
    const floorTileGeo = new THREE.PlaneGeometry(TILE, TILE);
    const floorMat = this._getFloorMaterial(def.floorTex);
    const ceilMat = new THREE.MeshStandardMaterial({
      color: def.ceilingColor,
      map: this._loadTex(`/assets/textures/${def.floorTex}.png`, true),
      roughness: 0.92,
      metalness: 0.05
    });

    const isSolidChar = (ch) => ch === '#' || ch === 'R' || ch === 'M' || ch === 'V' || ch === 'F' || ch === 'U';
    const charToWallKind = (ch) => {
      if (ch === 'R') return 'rustbrick';
      if (ch === 'M') return 'mossy';
      if (ch === 'V') return 'silver';
      if (ch === 'F') return 'foundry';
      if (ch === 'U') return 'underdark';
      return def.defaultWall;
    };

    // 1. Build floor, ceiling, and solid walls
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ch = grid[y][x];
        const wx = x * TILE;
        const wz = y * TILE;

        if (isSolidChar(ch)) {
          // Only instantiate wall blocks adjacent to at least one non-solid cell for crisp performance
          let touchesOpen = false;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              const ny = y + dy;
              const nx = x + dx;
              if (ny >= 0 && ny < rows && nx >= 0 && nx < cols && !isSolidChar(grid[ny][nx])) {
                touchesOpen = true;
              }
            }
          }
          if (touchesOpen) {
            const wallMesh = new THREE.Mesh(wallGeo, this._getWallMaterial(charToWallKind(ch)));
            wallMesh.position.set(wx, WALL_H / 2, wz);
            this.worldGroup.add(wallMesh);
          }
        } else {
          // Floor slab (skip floor directly over descending stairs pit)
          if (ch !== 'X') {
            const floor = new THREE.Mesh(floorTileGeo, floorMat);
            floor.rotation.x = -Math.PI / 2;
            floor.position.set(wx, 0, wz);
            this.worldGroup.add(floor);
          } else {
            this._buildStairsDown(wx, wz, x, y, def.defaultWall, def.stairsDown?.label);
          }

          // Ceiling slab
          const ceil = new THREE.Mesh(floorTileGeo, ceilMat);
          ceil.rotation.x = Math.PI / 2;
          ceil.position.set(wx, WALL_H, wz);
          this.worldGroup.add(ceil);
        }
      }
    }

    // 2. Build Doors (Recessed 3D Archway + Sliding Portcullis Slab)
    const doorMat = this._getDoorMaterial();
    const frameMat = this._getWallMaterial(def.defaultWall);
    for (const door of levelState.doors) {
      const wx = door.x * TILE;
      const wz = door.y * TILE;
      const doorGroup = new THREE.Group();
      doorGroup.position.set(wx, 0, wz);
      if (door.axis === 'ew') {
        doorGroup.rotation.y = Math.PI / 2;
      }

      // Left & Right Stone Jamb Pillars + Lintel Arch Beam
      const jambGeo = new THREE.BoxGeometry(0.42, WALL_H, 0.72);
      const leftJamb = new THREE.Mesh(jambGeo, frameMat);
      leftJamb.position.set(-TILE / 2 + 0.21, WALL_H / 2, 0);
      const rightJamb = new THREE.Mesh(jambGeo, frameMat);
      rightJamb.position.set(TILE / 2 - 0.21, WALL_H / 2, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(TILE, 0.42, 0.78), frameMat);
      lintel.position.set(0, WALL_H - 0.21, 0);
      doorGroup.add(leftJamb, rightJamb, lintel);

      // Sliding Door Leaf
      const leafGeo = new THREE.BoxGeometry(TILE - 0.72, WALL_H - 0.36, 0.28);
      const leaf = new THREE.Mesh(leafGeo, doorMat);
      const openProgress = door.isOpen ? 1 : 0;
      leaf.position.set(0, (WALL_H - 0.36) / 2 + openProgress * 2.45, 0);
      leaf.userData = {
        kind: 'door',
        id: door.id,
        x: door.x,
        y: door.y,
        label: door.name
      };
      doorGroup.add(leaf);
      this.worldGroup.add(doorGroup);
      this.interactables.push(leaf);
      this.doorMeshes.set(door.id, { mesh: leaf, openProgress, isOpen: door.isOpen });
    }

    // 3. Build Secret Movable Walls (subtle loose stone button)
    for (const sec of levelState.secrets) {
      const wx = sec.x * TILE;
      const wz = sec.y * TILE;
      const mat = this._getWallMaterial(sec.wallType).clone();
      mat.emissive = new THREE.Color(0x1f1430);
      mat.emissiveIntensity = 0.25;
      const mesh = new THREE.Mesh(wallGeo, mat);
      const prog = sec.opened ? 1 : 0;
      mesh.position.set(wx, WALL_H / 2 - prog * (WALL_H + 0.1), wz);
      mesh.userData = {
        kind: 'secret',
        id: sec.id,
        x: sec.x,
        y: sec.y,
        label: sec.hint
      };
      this.worldGroup.add(mesh);
      this.interactables.push(mesh);
      this.secretMeshes.set(sec.id, { mesh, openProgress: prog, isOpen: sec.opened });
    }

    // 4. Build Wall Props (Torches, Iron Levers, Ornate Keyholes)
    for (const wp of levelState.wallProps) {
      this._buildWallProp(wp);
    }

    // 5. Build Floor Props (Barrels, Chests, Ferns)
    for (const fp of levelState.floorProps) {
      this._buildFloorProp(fp);
    }

    // 6. Build Ground Items
    for (const gi of levelState.groundItems) {
      this.addGroundItemMesh(gi);
    }

    // 7. Build NPCs
    for (const npc of levelState.npcs) {
      if (!npc.freed) {
        this._buildNpcSprite(npc);
      }
    }

    // 8. Build Enemies
    for (const enemy of levelState.enemies) {
      if (enemy.hp > 0) {
        this._buildEnemySprite(enemy);
      }
    }

    // 9. Procedural Biome Atmospheric Details (puddles, cobwebs, moss vines, bones, crystals, lava, runes, floating motes!)
    this._buildBiomeAtmosphere(def, grid, rows, cols, isSolidChar);
  }

  _buildBiomeAtmosphere(def, grid, rows, cols, isSolidChar) {
    const music = def.music || 'catacombs';
    const seedHash = (x, y, salt = 0) => {
      const n = Math.sin(x * 127.1 + y * 311.7 + (def.id + 1) * 74.7 + salt * 19.3) * 43758.5453;
      return n - Math.floor(n);
    };

    const decalGeo = new THREE.PlaneGeometry(TILE * 0.72, TILE * 0.72);
    const makeDecalMat = (url, opacity = 0.92, emissive = 0x000000) =>
      new THREE.MeshBasicMaterial({
        map: this._loadTex(url, true),
        transparent: true,
        opacity,
        depthWrite: false,
        color: emissive ? new THREE.Color(emissive) : new THREE.Color(0xffffff)
      });

    const puddleMat = makeDecalMat('/assets/ui/env_puddle.png', 0.88);
    const lavaMat = makeDecalMat('/assets/ui/env_lava.png', 0.95);
    const runesMat = makeDecalMat('/assets/ui/env_runes.png', 0.86);
    const mushMat = makeDecalMat('/assets/ui/env_mushrooms.png', 0.92);

    const webMat = new THREE.MeshBasicMaterial({
      map: this._loadTex('/assets/ui/env_cobweb.png', true),
      transparent: true,
      opacity: 0.72,
      alphaTest: 0.08,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const vineMat = new THREE.MeshStandardMaterial({
      map: this._loadTex('/assets/ui/env_moss_vine.png', true),
      transparent: true,
      alphaTest: 0.16,
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    const bonesMat = new THREE.MeshStandardMaterial({
      map: this._loadTex('/assets/ui/env_bones.png', true),
      transparent: true,
      alphaTest: 0.16,
      roughness: 0.85,
      side: THREE.DoubleSide
    });
    const crystalMat = new THREE.MeshBasicMaterial({
      map: this._loadTex('/assets/ui/env_crystal.png', true),
      transparent: true,
      alphaTest: 0.14,
      side: THREE.DoubleSide
    });

    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const ch = grid[y][x];
        if (ch !== '.') continue;
        // Skip direct spawn tile for clutter-free framing
        if (x === def.spawn.x && y === def.spawn.y) continue;

        const r1 = seedHash(x, y, 1);
        const r2 = seedHash(x, y, 2);
        const r3 = seedHash(x, y, 3);
        const wx = x * TILE;
        const wz = y * TILE;

        // --- Floor Decals (puddles, lava fissures, mushrooms, runic sigils) ---
        if (music === 'cisterns' && r1 < 0.42) {
          const p = new THREE.Mesh(decalGeo, r2 < 0.72 ? puddleMat : mushMat);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx + (r2 - 0.5) * 0.45, 0.018, wz + (r3 - 0.5) * 0.45);
          this.worldGroup.add(p);
        } else if (music === 'foundry' && r1 < 0.34) {
          const p = new THREE.Mesh(decalGeo, lavaMat);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx, 0.018, wz);
          this.worldGroup.add(p);
        } else if (music === 'underdark' && r1 < 0.30) {
          const p = new THREE.Mesh(decalGeo, r2 < 0.55 ? mushMat : runesMat);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx, 0.018, wz);
          this.worldGroup.add(p);
        } else if (music === 'sanctum' && r1 < 0.24) {
          const p = new THREE.Mesh(decalGeo, runesMat);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = Math.floor(r3 * 4) * (Math.PI / 2);
          p.position.set(wx, 0.018, wz);
          this.worldGroup.add(p);
        } else if (music === 'catacombs' && r1 < 0.28) {
          const p = new THREE.Mesh(decalGeo, r2 < 0.65 ? puddleMat : mushMat);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx + (r2 - 0.5) * 0.35, 0.018, wz + (r3 - 0.5) * 0.35);
          this.worldGroup.add(p);
        }

        // --- Corner Cobwebs, Hanging Moss Vines, Bone Piles & Crystals ---
        const nearWall =
          isSolidChar(grid[y - 1][x]) ||
          isSolidChar(grid[y + 1][x]) ||
          isSolidChar(grid[y][x - 1]) ||
          isSolidChar(grid[y][x + 1]);

        if (nearWall) {
          // Cobwebs in upper wall corners (dense in Underdark & Catacombs!)
          const webChance = music === 'underdark' ? 0.55 : music === 'catacombs' ? 0.35 : 0.14;
          if (r2 < webChance) {
            const w = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), webMat);
            const offX = isSolidChar(grid[y][x - 1]) ? -1.02 : isSolidChar(grid[y][x + 1]) ? 1.02 : (r3 - 0.5) * 0.9;
            const offZ = isSolidChar(grid[y - 1][x]) ? -1.02 : isSolidChar(grid[y + 1][x]) ? 1.02 : (r1 - 0.5) * 0.9;
            w.position.set(wx + offX, WALL_H - 0.58, wz + offZ);
            w.rotation.y = Math.atan2(-offX, -offZ);
            this.worldGroup.add(w);
          }

          // Hanging Moss Vines draping from ceiling (Catacombs & Cisterns!)
          const vineChance = music === 'cisterns' ? 0.45 : music === 'catacombs' ? 0.24 : 0.0;
          if (r3 < vineChance) {
            const v = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.25), vineMat);
            const offX = (r1 - 0.5) * 0.7;
            const offZ = isSolidChar(grid[y - 1][x]) ? -1.25 : 1.25;
            v.position.set(wx + offX, WALL_H - 0.56, wz + offZ * 0.92);
            this.worldGroup.add(v);
            this.billboardProps.push(v);
          }

          // Bone piles in corners (Catacombs, Foundry, Underdark!)
          if (r1 > 0.72 && (music === 'catacombs' || music === 'foundry' || music === 'underdark')) {
            const b = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.75), bonesMat);
            b.position.set(wx + (r2 - 0.5) * 1.1, 0.34, wz + (r3 - 0.5) * 1.1);
            this.worldGroup.add(b);
            this.billboardProps.push(b);
          }

          // Glowing Subterranean Crystals (Underdark, Cisterns, Silver Sanctum!)
          const crystChance = music === 'underdark' ? 0.32 : music === 'sanctum' ? 0.26 : music === 'cisterns' ? 0.16 : 0.0;
          if (r2 > 1 - crystChance) {
            const c = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.0), crystalMat);
            c.position.set(wx + (r3 - 0.5) * 1.25, 0.46, wz + (r1 - 0.5) * 1.25);
            this.worldGroup.add(c);
            this.billboardProps.push(c);
          }
        }
      }
    }

    // --- Floating Ambient Atmospheric Particle Motes (unique color & drift per biome!) ---
    const particleCount = 180;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const maxW = cols * TILE;
    const maxH = rows * TILE;
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = Math.random() * maxW;
      positions[i * 3 + 1] = 0.2 + Math.random() * (WALL_H - 0.4);
      positions[i * 3 + 2] = Math.random() * maxH;
      velocities[i * 3] = (Math.random() - 0.5) * 0.22;
      velocities[i * 3 + 1] =
        music === 'foundry' ? 0.25 + Math.random() * 0.38 : (Math.random() - 0.45) * 0.12;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.22;
    }

    const colorByBiome = {
      catacombs: 0xd9c2ff,
      cisterns: 0x62f5e2,
      foundry: 0xff8a2b,
      underdark: 0xc27bff,
      sanctum: 0xa6dcff
    };
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: colorByBiome[music] || 0xffdf99,
      map: this.glowSpriteTex,
      size: music === 'foundry' ? 0.24 : 0.18,
      transparent: true,
      opacity: music === 'foundry' ? 0.82 : 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(pGeo, pMat);
    this.worldGroup.add(points);
    this.ambientPoints = points;
    this.ambientVel = velocities;
  }

  _buildStairsDown(wx, wz, gx, gy, wallKind, customLabel = null) {
    const stairGroup = new THREE.Group();
    stairGroup.position.set(wx, 0, wz);
    const stepMat = this._getWallMaterial(wallKind);

    // Build 5 descending stone steps leading into glowing sapphire mist!
    for (let i = 0; i < 5; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.88, 0.35, TILE * 0.22), stepMat);
      step.position.set(0, -0.18 - i * 0.32, TILE * 0.38 - i * (TILE * 0.19));
      stairGroup.add(step);
    }
    // Glowing mystical portal backing at bottom of stairs
    const portalMat = new THREE.MeshBasicMaterial({
      color: 0x4ca6ff,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide
    });
    const portal = new THREE.Mesh(new THREE.PlaneGeometry(TILE * 0.82, WALL_H * 0.85), portalMat);
    portal.position.set(0, WALL_H * 0.38, -TILE * 0.42);
    portal.userData = {
      kind: 'stairs',
      x: gx,
      y: gy,
      label: customLabel || 'STAIRS DOWN TO NEXT LEVEL'
    };
    stairGroup.add(portal);
    this.stairPortalMesh = portal;
    this.interactables.push(portal);

    const stairLight = new THREE.PointLight(0x5eb8ff, 3.2, 9.0, 1.5);
    stairLight.position.set(0, 1.3, 0);
    stairGroup.add(stairLight);

    this.worldGroup.add(stairGroup);
  }

  _buildWallProp(wp) {
    const wx = wp.x * TILE;
    const wz = wp.y * TILE;
    const half = TILE / 2 - 0.06;
    let px = wx;
    let pz = wz;
    let rotY = 0;

    if (wp.face === 'north') {
      pz = wz - half;
      rotY = 0;
    } else if (wp.face === 'south') {
      pz = wz + half;
      rotY = Math.PI;
    } else if (wp.face === 'east') {
      px = wx + half;
      rotY = -Math.PI / 2;
    } else if (wp.face === 'west') {
      px = wx - half;
      rotY = Math.PI / 2;
    }

    if (wp.kind === 'torch') {
      const tex = this._loadTex('/assets/ui/prop_torch.png', true);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.25,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.05), mat);
      // Offset slightly off wall toward room center
      const inward = 0.14;
      mesh.position.set(
        px - Math.sin(rotY) * inward,
        1.78,
        pz + Math.cos(rotY) * inward
      );
      mesh.rotation.y = rotY;
      this.worldGroup.add(mesh);

      const light = new THREE.PointLight(wp.color || 0xffa042, 8.5, 13.5, 1.45);
      light.position.set(
        px - Math.sin(rotY) * 0.45,
        2.05,
        pz + Math.cos(rotY) * 0.45
      );
      this.worldGroup.add(light);
      this.torchLights.push({
        light,
        baseIntensity: 8.5,
        phase: Math.random() * Math.PI * 2,
        mesh
      });
    } else if (wp.kind === 'lever') {
      const tex = this._loadTex(
        wp.pulled ? '/assets/ui/prop_lever_down.png' : '/assets/ui/prop_lever_up.png',
        true
      );
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.25,
        roughness: 0.55,
        metalness: 0.4,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.92), mat);
      mesh.position.set(px, 1.38, pz);
      mesh.rotation.y = rotY;
      mesh.userData = {
        kind: 'lever',
        id: wp.id,
        x: wp.x,
        y: wp.y,
        label: wp.label || 'Iron Wall Lever'
      };
      this.worldGroup.add(mesh);
      this.interactables.push(mesh);
      this.leverMeshes.set(wp.id, { mesh, pulled: wp.pulled });
    } else if (wp.kind === 'keyhole') {
      const tex = this._loadTex('/assets/ui/prop_keyhole.png', true);
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.25,
        roughness: 0.45,
        metalness: 0.55,
        side: THREE.DoubleSide
      });
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.72), mat);
      mesh.position.set(px, 1.35, pz);
      mesh.rotation.y = rotY;
      mesh.userData = {
        kind: 'keyhole',
        id: wp.id,
        x: wp.x,
        y: wp.y,
        label: wp.label || 'Keyhole Lock'
      };
      this.worldGroup.add(mesh);
      this.interactables.push(mesh);
    }
  }

  _buildFloorProp(fp) {
    const wx = fp.x * TILE + (fp.offset ? fp.offset[0] * TILE : 0);
    const wz = fp.y * TILE + (fp.offset ? fp.offset[1] * TILE : 0);

    let texPath = '/assets/ui/prop_barrel.png';
    let scale = 1.05;
    if (fp.kind === 'chest') {
      texPath = fp.opened ? '/assets/ui/prop_chest_open.png' : '/assets/ui/prop_chest_closed.png';
      scale = 1.12;
    } else if (fp.kind === 'fern') {
      texPath = '/assets/ui/prop_fern.png';
      scale = 1.15;
    }

    const tex = this._loadTex(texPath, true);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.2,
      roughness: 0.75,
      side: THREE.DoubleSide
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(scale, scale), mat);
    mesh.position.set(wx, scale * 0.47, wz);
    mesh.userData = {
      kind: fp.kind === 'chest' ? 'chest' : 'prop',
      id: fp.id,
      x: fp.x,
      y: fp.y,
      label: fp.kind === 'chest' ? (fp.opened ? `${fp.name} (Empty)` : fp.name) : null,
      billboard: true
    };
    this.worldGroup.add(mesh);
    if (fp.kind === 'chest') {
      this.interactables.push(mesh);
      this.chestMeshes.set(fp.id, { mesh, opened: fp.opened });
    }
    // Keep reference to billboard floor props each frame
    if (!this.billboardProps) this.billboardProps = [];
    this.billboardProps.push(mesh);
  }

  addGroundItemMesh(gi) {
    const wx = gi.x * TILE + (gi.offset ? gi.offset[0] * TILE : 0);
    const wz = gi.y * TILE + (gi.offset ? gi.offset[1] * TILE : 0);
    const tex = this._loadTex(gi.icon, true);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.15,
      side: THREE.DoubleSide
    });
    const group = new THREE.Group();
    group.position.set(wx, 0.34, wz);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), mat);
    mesh.userData = {
      kind: 'groundItem',
      uid: gi.uid,
      x: gi.x,
      y: gi.y,
      label: `PICK UP ${gi.name.toUpperCase()}`
    };
    group.add(mesh);

    // Subtle glint halo on floor beneath collectible item
    const ringGeo = new THREE.RingGeometry(0.18, 0.3, 16);
    const ringMat = new THREE.MeshBasicMaterial({
      color: gi.itemId === 'darkmoon_orb' ? 0xd270ff : 0xffdf6e,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.32;
    group.add(ring);

    this.worldGroup.add(group);
    this.interactables.push(mesh);
    this.groundMeshes.set(gi.uid, { group, mesh, basePhase: Math.random() * Math.PI * 2 });
  }

  removeGroundItemMesh(uid) {
    const rec = this.groundMeshes.get(uid);
    if (!rec) return;
    this.worldGroup.remove(rec.group);
    this.interactables = this.interactables.filter((m) => m !== rec.mesh);
    this.groundMeshes.delete(uid);
  }

  _buildNpcSprite(npc) {
    const wx = npc.x * TILE;
    const wz = npc.y * TILE;
    const group = new THREE.Group();
    group.position.set(wx, 0, wz);

    const tex = this._loadTex(npc.tex, true);
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: !npc.isPortraitBillboard,
      alphaTest: npc.isPortraitBillboard ? 0 : 0.2,
      roughness: 0.72,
      side: THREE.DoubleSide
    });
    const s = npc.scale || 1.85;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s, s), mat);
    mesh.position.y = s * 0.48 + (npc.isPortraitBillboard ? 0.35 : 0);
    mesh.userData = {
      kind: 'npc',
      id: npc.id,
      x: npc.x,
      y: npc.y,
      label: `SPEAK TO ${npc.name.toUpperCase()}`
    };
    group.add(mesh);

    // Grounded shadow
    const shadow = this._makeShadowDisc(0.65);
    group.add(shadow);

    this.worldGroup.add(group);
    this.interactables.push(mesh);
    this.npcSprites.set(npc.id, { group, mesh, shadow });
  }

  removeNpcSprite(npcId) {
    const rec = this.npcSprites.get(npcId);
    if (!rec) return;
    this.worldGroup.remove(rec.group);
    this.interactables = this.interactables.filter((m) => m !== rec.mesh);
    this.npcSprites.delete(npcId);
  }

  _makeShadowDisc(radius = 0.72) {
    const geo = new THREE.CircleGeometry(radius, 20);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.62,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.02;
    return m;
  }

  _buildEnemySprite(enemy) {
    const group = new THREE.Group();
    const pos = this._enemyTargetPos(enemy, false);
    group.position.copy(pos);

    const idleTex = this._loadTex(enemy.idleTex, true);
    const attackTex = this._loadTex(enemy.attackTex, true);
    const mat = new THREE.MeshStandardMaterial({
      map: idleTex,
      color: new THREE.Color(enemy.tint !== undefined ? enemy.tint : 0xffffff),
      transparent: true,
      alphaTest: 0.18,
      roughness: 0.7,
      emissive: new THREE.Color(0x000000),
      emissiveIntensity: 0,
      side: THREE.DoubleSide
    });

    const s = enemy.scale || 1.85;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s, s), mat);
    mesh.position.y = s * 0.48 + (enemy.yOffset || 0);
    mesh.userData = {
      kind: 'enemy',
      id: enemy.id,
      x: enemy.x,
      y: enemy.y,
      label: `${enemy.name.toUpperCase()} (${enemy.hp}/${enemy.maxHp} HP)`
    };
    group.add(mesh);

    const shadow = this._makeShadowDisc(enemy.boss ? 0.98 : 0.68);
    group.add(shadow);

    this.worldGroup.add(group);
    this.interactables.push(mesh);
    this.enemySprites.set(enemy.id, {
      group,
      mesh,
      mat,
      shadow,
      idleTex,
      attackTex,
      enemy,
      baseY: s * 0.48 + (enemy.yOffset || 0),
      curPos: pos.clone(),
      attackTimer: 0,
      hitFlashTimer: 0,
      dyingTimer: 0,
      phase: Math.random() * Math.PI * 2
    });
  }

  spawnEnemySprite(enemy) {
    if (!this.enemySprites.has(enemy.id)) {
      this._buildEnemySprite(enemy);
    }
  }

  _enemyTargetPos(enemy, hasSibling) {
    const wx = enemy.x * TILE;
    const wz = enemy.y * TILE;
    if (!hasSibling) {
      return new THREE.Vector3(wx, 0, wz);
    }
    // Offset left & right perpendicular to viewer look axis or diagonal tile spread
    const offset = enemy.slot === 0 ? -0.62 : 0.62;
    return new THREE.Vector3(wx + offset, 0, wz + (enemy.slot === 0 ? -0.18 : 0.18));
  }

  triggerEnemyAttackAnim(enemyId) {
    const rec = this.enemySprites.get(enemyId);
    if (!rec) return;
    rec.attackTimer = 0.52;
    rec.mat.map = rec.attackTex;
    rec.mat.needsUpdate = true;
  }

  triggerEnemyHitAnim(enemyId) {
    const rec = this.enemySprites.get(enemyId);
    if (!rec) return;
    rec.hitFlashTimer = 0.24;
    rec.mat.emissive.setHex(0xff5533);
    rec.mat.emissiveIntensity = 0.95;
    // Spawn hit sparks at monster center
    const center = rec.group.position.clone().add(new THREE.Vector3(0, rec.baseY, 0));
    this.spawnBurst(center, 0xffd24c, 12);
  }

  triggerEnemyDeath(enemyId) {
    const rec = this.enemySprites.get(enemyId);
    if (!rec) return;
    rec.dyingTimer = 0.55;
    this.interactables = this.interactables.filter((m) => m !== rec.mesh);
    const center = rec.group.position.clone().add(new THREE.Vector3(0, rec.baseY, 0));
    this.spawnBurst(center, rec.enemy.boss ? 0x6ce0ff : 0xff6633, rec.enemy.boss ? 36 : 18);
  }

  setDoorOpen(doorId, isOpen) {
    const rec = this.doorMeshes.get(doorId);
    if (rec) rec.isOpen = isOpen;
  }

  setSecretOpen(secretId) {
    const rec = this.secretMeshes.get(secretId);
    if (rec) {
      rec.isOpen = true;
      this.interactables = this.interactables.filter((m) => m !== rec.mesh);
    }
  }

  setLeverPulled(leverId, pulled) {
    const rec = this.leverMeshes.get(leverId);
    if (!rec) return;
    rec.pulled = pulled;
    rec.mesh.material.map = this._loadTex(
      pulled ? '/assets/ui/prop_lever_down.png' : '/assets/ui/prop_lever_up.png',
      true
    );
    rec.mesh.material.needsUpdate = true;
  }

  setChestOpened(chestId) {
    const rec = this.chestMeshes.get(chestId);
    if (!rec) return;
    rec.opened = true;
    rec.mesh.material.map = this._loadTex('/assets/ui/prop_chest_open.png', true);
    rec.mesh.material.needsUpdate = true;
    rec.mesh.userData.label = `${rec.mesh.userData.label} (Empty)`;
  }

  // Spawn luminous 3D magical projectile / arrow / firebreath / beholder eye-beam!
  spawnProjectile(fromGrid, toGrid, style = 'fire') {
    const rawStart = new THREE.Vector3(fromGrid.x * TILE, EYE_Y - 0.14, fromGrid.y * TILE);
    const rawEnd = new THREE.Vector3(toGrid.x * TILE, EYE_Y - 0.14, toGrid.y * TILE);

    // Keep projectiles from clipping right into the camera lens!
    const travelDir = rawEnd.clone().sub(rawStart);
    const dist = travelDir.length();
    if (dist > 0.5) {
      travelDir.normalize();
      rawStart.addScaledVector(travelDir, 0.55);
      rawEnd.addScaledVector(travelDir, -0.85);
    }

    const colorMap = {
      fire: 0xff7722,
      arcane: 0x5cd2ff,
      acid: 0x45ff66,
      ice: 0xa6ecff,
      lightning: 0xfff078,
      emerald: 0x22ff88,
      holy: 0xffe873,
      arrow: 0xe3b874,
      beholder: 0x42e0ff
    };
    const color = colorMap[style] || 0xffaa33;

    const group = new THREE.Group();
    group.position.copy(rawStart);

    if (style === 'arrow') {
      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.85, 6),
        new THREE.MeshBasicMaterial({ color })
      );
      shaft.rotation.x = Math.PI / 2;
      group.lookAt(rawEnd);
      group.add(shaft);
    } else {
      const spriteMat = new THREE.SpriteMaterial({
        map: this.glowSpriteTex,
        color,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const glow = new THREE.Sprite(spriteMat);
      const sz = style === 'fire' || style === 'beholder' ? 0.95 : 0.65;
      glow.scale.set(sz, sz, 1);
      group.add(glow);
    }

    const light = new THREE.PointLight(color, 7.5, 9.5, 1.4);
    group.add(light);
    this.worldGroup.add(group);

    this.projectiles.push({
      group,
      start: rawStart,
      end: rawEnd,
      t: 0,
      duration: style === 'arrow' ? 0.2 : 0.3,
      color
    });
  }

  spawnBurst(origin, colorHex, count = 14) {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map: this.glowSpriteTex,
        color: colorHex,
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const p = new THREE.Sprite(mat);
      p.scale.set(0.24, 0.24, 1);
      p.position.copy(origin);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 3.4,
        (Math.random() - 0.15) * 2.8,
        (Math.random() - 0.5) * 3.4
      );
      this.worldGroup.add(p);
      this.particles.push({ mesh: p, vel, life: 0.38 + Math.random() * 0.22, maxLife: 0.6 });
    }
  }

  syncCameraTarget(gx, gy, dir, instant = false) {
    this.targetPos.set(gx * TILE, EYE_Y, gy * TILE);
    this.targetYaw = DIR_YAW[dir];
    if (instant) {
      this.camPos.copy(this.targetPos);
      this.camYaw = this.targetYaw;
      this.camera.position.copy(this.camPos);
      this.camera.rotation.set(0, this.camYaw, 0, 'YXZ');
    }
  }

  triggerBump(dir) {
    this.bumpVec.set(DIR_DX[dir] * 0.24, 0, DIR_DY[dir] * 0.24);
    this.bumpTime = 0.16;
  }

  triggerShake(magnitude = 0.14, duration = 0.24) {
    this.shakeMag = magnitude;
    this.shakeTime = duration;
  }

  getCurrentYaw() {
    return this.camYaw;
  }

  _pickInteractable() {
    if (this.pointer.x < -1 || this.pointer.x > 1 || this.pointer.y < -1 || this.pointer.y > 1) {
      return null;
    }
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, false);
    if (!hits.length) return null;
    const hit = hits[0];
    // Ignore targets far behind walls or > 9.5 units away
    if (hit.distance > 9.6) return null;
    return {
      ...hit.object.userData,
      distance: hit.distance
    };
  }

  update(dt, levelState) {
    const now = performance.now() * 0.001;

    // 1. Smoothly interpolate 3D Camera Position & Yaw
    const posSpeed = this.smoothMovement ? 14.5 : 40.0;
    const yawSpeed = this.smoothMovement ? 15.0 : 40.0;

    const prevDist = this.camPos.distanceTo(this.targetPos);
    this.camPos.lerp(this.targetPos, Math.min(1, dt * posSpeed));
    if (prevDist > 0.06) {
      this.bobTimer += dt * 16.0;
    } else {
      this.bobTimer *= Math.max(0, 1 - dt * 10);
    }

    // Shortest angular path for yaw
    let diff = this.targetYaw - this.camYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.camYaw += diff * Math.min(1, dt * yawSpeed);

    // Apply head bob, bump recoil & hit screen shake
    const renderPos = this.camPos.clone();
    renderPos.y += Math.sin(this.bobTimer) * (prevDist > 0.06 ? 0.055 : 0);

    if (this.bumpTime > 0) {
      this.bumpTime = Math.max(0, this.bumpTime - dt);
      const bumpFactor = Math.sin((this.bumpTime / 0.16) * Math.PI);
      renderPos.addScaledVector(this.bumpVec, bumpFactor);
    }

    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      renderPos.x += (Math.random() - 0.5) * this.shakeMag;
      renderPos.y += (Math.random() - 0.5) * this.shakeMag;
    }

    this.camera.position.copy(renderPos);
    this.camera.rotation.set(0, this.camYaw, 0, 'YXZ');

    // Move player warm torchlight slightly ahead of camera
    this.playerLight.position.set(
      renderPos.x - Math.sin(this.camYaw) * 0.65,
      renderPos.y + 0.25,
      renderPos.z - Math.cos(this.camYaw) * 0.65
    );
    this.playerLight.intensity = 14.5 + Math.sin(now * 7.8) * 0.85 + Math.cos(now * 13.4) * 0.45;

    // 2. Animate flickering wall torches
    for (const tl of this.torchLights) {
      tl.light.intensity =
        tl.baseIntensity +
        Math.sin(now * 7.2 + tl.phase) * 1.2 +
        Math.cos(now * 13.7 + tl.phase * 1.9) * 0.6;
    }

    // 3. Animate doors sliding smoothly upward
    for (const rec of this.doorMeshes.values()) {
      const target = rec.isOpen ? 1 : 0;
      if (Math.abs(rec.openProgress - target) > 0.002) {
        rec.openProgress += (target - rec.openProgress) * Math.min(1, dt * 6.0);
        rec.mesh.position.y = (WALL_H - 0.36) / 2 + rec.openProgress * 2.45;
      }
    }

    // 4. Animate secret walls sinking into stone floor
    for (const rec of this.secretMeshes.values()) {
      if (rec.isOpen && rec.openProgress < 1) {
        rec.openProgress = Math.min(1, rec.openProgress + dt * 1.6);
        rec.mesh.position.y = WALL_H / 2 - rec.openProgress * (WALL_H + 0.15);
      }
    }

    // 5. Billboard floor props & ground items (gentle bob)
    if (this.billboardProps) {
      for (const m of this.billboardProps) {
        m.rotation.y = this.camYaw;
      }
    }
    for (const rec of this.groundMeshes.values()) {
      rec.mesh.rotation.y = this.camYaw;
      rec.mesh.position.y = Math.sin(now * 2.8 + rec.basePhase) * 0.05;
    }
    for (const rec of this.npcSprites.values()) {
      rec.mesh.rotation.y = this.camYaw;
    }

    // 6. Animate Stair Portal Shimmer
    if (this.stairPortalMesh) {
      this.stairPortalMesh.material.opacity = 0.34 + Math.sin(now * 3.1) * 0.12;
    }

    // 7. Update Enemy Sprites (billboard, smooth tile move, hover, attack lunge, hit flash, death)
    const tileCounts = new Map();
    if (levelState) {
      for (const e of levelState.enemies) {
        if (e.hp > 0) {
          const k = `${e.x},${e.y}`;
          tileCounts.set(k, (tileCounts.get(k) || 0) + 1);
        }
      }
    }

    for (const [id, rec] of this.enemySprites.entries()) {
      rec.mesh.rotation.y = this.camYaw;

      if (rec.dyingTimer > 0) {
        rec.dyingTimer -= dt;
        const frac = Math.max(0, rec.dyingTimer / 0.55);
        rec.mesh.scale.setScalar(0.3 + frac * 0.7);
        rec.mat.opacity = frac;
        rec.shadow.material.opacity = frac * 0.6;
        if (rec.dyingTimer <= 0) {
          this.worldGroup.remove(rec.group);
          this.enemySprites.delete(id);
        }
        continue;
      }

      const e = rec.enemy;
      const hasSibling = (tileCounts.get(`${e.x},${e.y}`) || 0) > 1;
      const targetPos = this._enemyTargetPos(e, hasSibling);
      rec.curPos.lerp(targetPos, Math.min(1, dt * 8.5));
      rec.group.position.copy(rec.curPos);

      // Update raycast metadata
      rec.mesh.userData.x = e.x;
      rec.mesh.userData.y = e.y;
      rec.mesh.userData.label = `${e.name.toUpperCase()} (${e.hp}/${e.maxHp} HP)`;

      // Floating Beholder hover or subtle breathing
      if (e.floating) {
        rec.mesh.position.y = rec.baseY + Math.sin(now * 2.6 + rec.phase) * 0.16;
      } else {
        rec.mesh.position.y = rec.baseY + Math.sin(now * 3.2 + rec.phase) * 0.03;
      }

      // Attack pose & forward lunge toward camera
      if (rec.attackTimer > 0) {
        rec.attackTimer -= dt;
        const lunge = Math.sin((rec.attackTimer / 0.52) * Math.PI) * 0.48;
        const towardCam = this.camera.position.clone().sub(rec.group.position);
        towardCam.y = 0;
        if (towardCam.lengthSq() > 0.01) {
          towardCam.normalize();
          rec.group.position.addScaledVector(towardCam, lunge);
        }
        if (rec.attackTimer <= 0) {
          rec.mat.map = rec.idleTex;
          rec.mat.needsUpdate = true;
        }
      }

      // Hit flash decay
      if (rec.hitFlashTimer > 0) {
        rec.hitFlashTimer -= dt;
        if (rec.hitFlashTimer <= 0) {
          rec.mat.emissive.setHex(0x000000);
          rec.mat.emissiveIntensity = 0;
        }
      }

      // Stunned icy blue tint
      if (e.stunTimer > 0 && rec.hitFlashTimer <= 0) {
        rec.mat.emissive.setHex(0x2266dd);
        rec.mat.emissiveIntensity = 0.45;
      } else if (rec.hitFlashTimer <= 0) {
        rec.mat.emissive.setHex(0x000000);
        rec.mat.emissiveIntensity = 0;
      }
    }

    // 8. Animate 3D Projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.t += dt / p.duration;
      if (p.t >= 1) {
        this.spawnBurst(p.end, p.color, 18);
        this.worldGroup.remove(p.group);
        this.projectiles.splice(i, 1);
      } else {
        p.group.position.lerpVectors(p.start, p.end, p.t);
      }
    }

    // 9. Animate Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.worldGroup.remove(pt.mesh);
        this.particles.splice(i, 1);
      } else {
        pt.mesh.position.addScaledVector(pt.vel, dt);
        pt.vel.y -= 5.5 * dt;
        pt.mesh.material.opacity = Math.max(0, pt.life / pt.maxLife);
      }
    }

    // 9b. Drift Ambient Biome Motes (dust, teal mist, rising forge embers, violet spores, starlight!)
    if (this.ambientPoints && this.ambientVel) {
      const attr = this.ambientPoints.geometry.getAttribute('position');
      const arr = attr.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i] += this.ambientVel[i] * dt;
        arr[i + 1] += this.ambientVel[i + 1] * dt;
        arr[i + 2] += this.ambientVel[i + 2] * dt;
        if (arr[i + 1] > WALL_H - 0.15) arr[i + 1] = 0.18;
        if (arr[i + 1] < 0.12) arr[i + 1] = WALL_H - 0.2;
      }
      attr.needsUpdate = true;
    }

    // 10. Hover Raycast Check
    const picked = this._pickInteractable();
    const newLabel = picked ? picked.label : null;
    const oldLabel = this.hoveredMeta ? this.hoveredMeta.label : null;
    if (newLabel !== oldLabel) {
      this.hoveredMeta = picked;
      this.onHoverChange(picked);
    }

    this.renderer.render(this.scene, this.camera);
  }
}
