import * as THREE from 'three';

const TILE = 3.0;
const WALL_H = 2.95;
const EYE_Y = 1.46;
const BACK_OFFSET = 0.82; // Pulls camera cleanly to back of current tile (classic EOB framing: always shows floor & left/right exits!)
const CAMERA_PITCH = -0.072; // Gentle -4.1 deg downward gaze so floor flagstones always remain visible even nose-to-wall!

// Direction vectors matching game grid: 0=North(0,-1), 1=East(1,0), 2=South(0,1), 3=West(-1,0)
export const DIR_DX = [0, 1, 0, -1];
export const DIR_DY = [-1, 0, 1, 0];

// Yaw angles in Three.js (camera default looks down -Z = North!)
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
    this.renderer.toneMappingExposure = 1.12;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, 4 / 3, 0.1, 45);
    this.camera.position.set(0, EYE_Y, 0);

    this.texLoader = new THREE.TextureLoader();
    this.textureCache = new Map();
    this.materialCache = new Map();

    // Dynamic world container
    this.worldGroup = new THREE.Group();
    this.scene.add(this.worldGroup);

    // Dramatic high-contrast lighting: tight warm handheld lantern + moody dark shadows + blazing wall torches!
    this.playerLight = new THREE.PointLight(0xffcb8c, 8.2, 9.5, 1.85);
    this.playerLight.position.set(0, EYE_Y + 0.18, 0);
    this.scene.add(this.playerLight);

    this.ambientLight = new THREE.AmbientLight(0x2a233d, 0.42);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0x524b75, 0x1a1524, 0.34);
    this.scene.add(this.hemiLight);

    this.glowSpriteTex = this._createGlowSpriteTexture();
    this.flameSpriteTex = this._createFlameSpriteTexture();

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

    // Tracked world elements
    this.interactables = [];
    this.doorMeshes = new Map();
    this.secretMeshes = new Map();
    this.leverMeshes = new Map();
    this.chestMeshes = new Map();
    this.enemySprites = new Map();
    this.npcSprites = new Map();
    this.groundMeshes = new Map();
    this.torchLights = [];
    this.projectiles = [];
    this.particles = [];
    this.billboardProps = [];
    this.rats = [];
    this.ambientPoints = null;
    this.ambientVel = null;
    this.stairPortalMesh = null;
    this.currentGrid = null;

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

  _createFlameSpriteTexture() {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 128, 192);
    // Layered teardrop flame shape for realistic 3D volumetric torch fire!
    const grad = ctx.createRadialGradient(64, 132, 6, 64, 108, 66);
    grad.addColorStop(0.0, 'rgba(255, 255, 235, 1.0)');
    grad.addColorStop(0.32, 'rgba(255, 215, 90, 0.95)');
    grad.addColorStop(0.65, 'rgba(255, 96, 18, 0.65)');
    grad.addColorStop(1.0, 'rgba(180, 20, 0, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(64, 14);
    ctx.bezierCurveTo(108, 72, 114, 136, 64, 178);
    ctx.bezierCurveTo(14, 136, 20, 72, 64, 14);
    ctx.closePath();
    ctx.fill();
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
    const key = `wall_pbr_${kind}`;
    if (this.materialCache.has(key)) return this.materialCache.get(key);
    const map = this._loadTex(`/assets/textures/wall_${kind}.png`, true);
    const normalMap = this._loadTex(`/assets/textures/wall_${kind}_normal.png`, false);
    const bumpMap = this._loadTex(`/assets/textures/wall_${kind}_bump.png`, false);
    const roughnessMap = this._loadTex(`/assets/textures/wall_${kind}_rough.png`, false);
    const mat = new THREE.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(1.75, 1.75),
      bumpMap,
      bumpScale: 0.14,
      roughnessMap,
      roughness: 0.92,
      metalness: kind === 'silver' ? 0.28 : kind === 'foundry' ? 0.2 : 0.1
    });
    this.materialCache.set(key, mat);
    return mat;
  }

  _getFloorMaterial(texName) {
    const key = `floor_pbr_${texName}`;
    if (this.materialCache.has(key)) return this.materialCache.get(key);
    const map = this._loadTex(`/assets/textures/${texName}.png`, true);
    const normalMap = this._loadTex(`/assets/textures/${texName}_normal.png`, false);
    const bumpMap = this._loadTex(`/assets/textures/${texName}_bump.png`, false);
    const roughnessMap = this._loadTex(`/assets/textures/${texName}_rough.png`, false);
    [map, normalMap, bumpMap, roughnessMap].forEach((t) => {
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
    });
    const mat = new THREE.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(1.35, 1.35),
      bumpMap,
      bumpScale: 0.11,
      roughnessMap,
      roughness: texName === 'floor_sanctum' || texName === 'floor_cistern' ? 0.62 : 0.88,
      metalness: texName === 'floor_sanctum' ? 0.25 : 0.08
    });
    this.materialCache.set(key, mat);
    return mat;
  }

  _getCeilingMaterial(texName, tintHex) {
    const key = `ceil_pbr_${texName}_${tintHex}`;
    if (this.materialCache.has(key)) return this.materialCache.get(key);
    const map = this._loadTex(`/assets/textures/${texName}.png`, true);
    const normalMap = this._loadTex(`/assets/textures/${texName}_normal.png`, false);
    const bumpMap = this._loadTex(`/assets/textures/${texName}_bump.png`, false);
    const roughnessMap = this._loadTex(`/assets/textures/${texName}_rough.png`, false);
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(tintHex || 0x8a8899),
      map,
      normalMap,
      normalScale: new THREE.Vector2(1.65, 1.65),
      bumpMap,
      bumpScale: 0.16,
      roughnessMap,
      roughness: 0.88,
      metalness: texName === 'ceil_coffered' ? 0.22 : 0.08
    });
    this.materialCache.set(key, mat);
    return mat;
  }

  _getDoorMaterial() {
    if (this.materialCache.has('door_portcullis_pbr')) return this.materialCache.get('door_portcullis_pbr');
    const map = this._loadTex('/assets/textures/door_portcullis.png', true);
    const normalMap = this._loadTex('/assets/textures/door_portcullis_normal.png', false);
    const bumpMap = this._loadTex('/assets/textures/door_portcullis_bump.png', false);
    const mat = new THREE.MeshStandardMaterial({
      map,
      normalMap,
      normalScale: new THREE.Vector2(1.65, 1.65),
      bumpMap,
      bumpScale: 0.14,
      roughness: 0.58,
      metalness: 0.42
    });
    this.materialCache.set('door_portcullis_pbr', mat);
    return mat;
  }

  _getIronMaterial() {
    if (this.materialCache.has('forged_iron')) return this.materialCache.get('forged_iron');
    const mat = new THREE.MeshStandardMaterial({
      color: 0x2a2d36,
      roughness: 0.42,
      metalness: 0.78
    });
    this.materialCache.set('forged_iron', mat);
    return mat;
  }

  _getWoodMaterial() {
    if (this.materialCache.has('torch_wood')) return this.materialCache.get('torch_wood');
    const mat = new THREE.MeshStandardMaterial({
      color: 0x5c3a21,
      roughness: 0.88,
      metalness: 0.05
    });
    this.materialCache.set('torch_wood', mat);
    return mat;
  }

  gridToWorld(gx, gy) {
    return new THREE.Vector3(gx * TILE, 0, gy * TILE);
  }

  buildLevel(levelState) {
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
    this.rats = [];
    this.ambientPoints = null;
    this.ambientVel = null;
    this.stairPortalMesh = null;

    const def = levelState.def;
    const grid = def.grid;
    const rows = grid.length;
    const cols = grid[0].length;
    this.currentGrid = grid;

    // Dramatic dark-vs-torchlight contrast!
    this.scene.background = new THREE.Color(def.fogColor);
    this.scene.fog = new THREE.FogExp2(def.fogColor, def.fogDensity || 0.088);
    this.ambientLight.color.setHex(def.ambientColor);
    this.ambientLight.intensity = def.ambientIntensity ?? 0.42;
    this.hemiLight.color.setHex(def.defaultWall === 'silver' ? 0x6c82b0 : def.defaultWall === 'foundry' ? 0x8a4829 : 0x5c5082);
    this.hemiLight.groundColor.setHex(0x14101c);
    this.hemiLight.intensity = 0.34;

    const wallGeo = new THREE.BoxGeometry(TILE, WALL_H, TILE);
    const floorTileGeo = new THREE.PlaneGeometry(TILE, TILE);
    const floorMat = this._getFloorMaterial(def.floorTex);
    const ceilTexName = def.ceilTex || 'ceil_vault';
    const ceilMat = this._getCeilingMaterial(ceilTexName, def.ceilingColor ? def.ceilingColor + 0x454545 : 0x9995a8);
    const beamMat = this._getWallMaterial(def.defaultWall);

    const isSolidChar = (ch) => ch === '#' || ch === 'R' || ch === 'M' || ch === 'V' || ch === 'F' || ch === 'U';
    const charToWallKind = (ch, x, y) => {
      if (ch === 'R') return 'rustbrick';
      if (ch === 'M') return 'mossy';
      if (ch === 'V') return 'silver';
      if (ch === 'F') return 'foundry';
      if (ch === 'U') return 'underdark';
      // Mix ornate carved architectural relief panels (~26% of primary walls!) for rich visual variety
      if (def.ornateWall && def.ornateWall !== def.defaultWall) {
        const h = Math.abs((x * 37 + y * 91 + def.id * 17) % 11);
        if (h === 2 || h === 6 || h === 9) return def.ornateWall;
      }
      return def.defaultWall;
    };

    // Track occupied wall faces (so wall ornaments never overlap torches, levers, or keyholes!)
    const occupiedWallFaces = new Set();

    // 1. Build floor, sculpted vaulted ceiling, 3D stone ceiling cross-beams, and bump-mapped walls
    const beamGeoEW = new THREE.BoxGeometry(TILE, 0.24, 0.34);
    const beamGeoNS = new THREE.BoxGeometry(0.34, 0.24, TILE);
    const plinthGeo = new THREE.BoxGeometry(TILE + 0.08, 0.16, TILE + 0.08);
    const corniceGeo = new THREE.BoxGeometry(TILE + 0.08, 0.16, TILE + 0.08);

    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const ch = grid[y][x];
        const wx = x * TILE;
        const wz = y * TILE;

        if (isSolidChar(ch)) {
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
            const wKind = charToWallKind(ch, x, y);
            const wMat = this._getWallMaterial(wKind);
            const wallMesh = new THREE.Mesh(wallGeo, wMat);
            wallMesh.position.set(wx, WALL_H / 2, wz);
            this.worldGroup.add(wallMesh);

            // Real 3D carved stone baseboard plinth & upper cornice molding!
            const plinth = new THREE.Mesh(plinthGeo, wMat);
            plinth.position.set(wx, 0.08, wz);
            const cornice = new THREE.Mesh(corniceGeo, wMat);
            cornice.position.set(wx, WALL_H - 0.08, wz);
            this.worldGroup.add(plinth, cornice);
          }
        } else {
          // Floor slab (skip directly over descending stair pit)
          const isStairsUp = def.stairsUp && x === def.stairsUp.x && y === def.stairsUp.y;
          if (ch !== 'X') {
            const floor = new THREE.Mesh(floorTileGeo, floorMat);
            floor.rotation.x = -Math.PI / 2;
            floor.position.set(wx, 0, wz);
            this.worldGroup.add(floor);
            if (isStairsUp) {
              this._buildStairsUp(wx, wz, x, y, def.defaultWall);
            }
          } else {
            this._buildStairsDown(wx, wz, x, y, def.defaultWall, def.stairsDown?.label);
          }

          // Vaulted / Coffered Stone Ceiling Slab
          const ceil = new THREE.Mesh(floorTileGeo, ceilMat);
          ceil.rotation.x = Math.PI / 2;
          ceil.position.set(wx, WALL_H, wz);
          this.worldGroup.add(ceil);

          // Real 3D Carved Stone Ceiling Arches / Cross-Beams across corridors & halls!
          if (ch === '.' && (x + y) % 2 === 0) {
            const solidEW = isSolidChar(grid[y][x - 1]) && isSolidChar(grid[y][x + 1]);
            const solidNS = isSolidChar(grid[y - 1][x]) && isSolidChar(grid[y + 1][x]);
            if (solidEW) {
              const beam = new THREE.Mesh(beamGeoEW, beamMat);
              beam.position.set(wx, WALL_H - 0.12, wz);
              this.worldGroup.add(beam);
            } else if (solidNS) {
              const beam = new THREE.Mesh(beamGeoNS, beamMat);
              beam.position.set(wx, WALL_H - 0.12, wz);
              this.worldGroup.add(beam);
            }
          }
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
      if (door.axis === 'ew') doorGroup.rotation.y = Math.PI / 2;

      const jambGeo = new THREE.BoxGeometry(0.44, WALL_H, 0.78);
      const leftJamb = new THREE.Mesh(jambGeo, frameMat);
      leftJamb.position.set(-TILE / 2 + 0.22, WALL_H / 2, 0);
      const rightJamb = new THREE.Mesh(jambGeo, frameMat);
      rightJamb.position.set(TILE / 2 - 0.22, WALL_H / 2, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(TILE, 0.46, 0.84), frameMat);
      lintel.position.set(0, WALL_H - 0.23, 0);
      doorGroup.add(leftJamb, rightJamb, lintel);

      const leafGeo = new THREE.BoxGeometry(TILE - 0.76, WALL_H - 0.4, 0.28);
      const leaf = new THREE.Mesh(leafGeo, doorMat);
      const openProgress = door.isOpen ? 1 : 0;
      leaf.position.set(0, (WALL_H - 0.4) / 2 + openProgress * 2.55, 0);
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

    // 3. Build Secret Movable Walls
    for (const sec of levelState.secrets) {
      const wx = sec.x * TILE;
      const wz = sec.y * TILE;
      const mat = this._getWallMaterial(sec.wallType).clone();
      mat.emissive = new THREE.Color(0x1f1430);
      mat.emissiveIntensity = 0.22;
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

    // 4. Build Verified Solid-Wall Props (TRUE 3D Iron Torch Sconces, Levers, Keyholes — ZERO floating!)
    for (const wp of levelState.wallProps) {
      const usedFace = this._buildWallProp(wp, grid, rows, cols, isSolidChar);
      if (usedFace) {
        occupiedWallFaces.add(`${wp.x},${wp.y},${usedFace}`);
      }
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
      if (!npc.freed) this._buildNpcSprite(npc);
    }

    // 8. Build Enemies
    for (const enemy of levelState.enemies) {
      if (enemy.hp > 0) this._buildEnemySprite(enemy);
    }

    // 9. Highly Varied Biome Atmosphere (Diverse puddles/streams, webs/curtains, wall moss, 5 corpses, wall ornaments, particles)
    this._buildBiomeAtmosphere(def, grid, rows, cols, isSolidChar, occupiedWallFaces);

    // 10. Spawn Live Scurrying 3D Dungeon Rats!
    this._spawnDungeonRats(def, grid, rows, cols, isSolidChar);
  }

  _buildStairsDown(wx, wz, gx, gy, wallKind, customLabel = null) {
    const stairGroup = new THREE.Group();
    stairGroup.position.set(wx, 0, wz);
    const stepMat = this._getWallMaterial(wallKind);

    for (let i = 0; i < 5; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.88, 0.35, TILE * 0.22), stepMat);
      step.position.set(0, -0.18 - i * 0.32, TILE * 0.38 - i * (TILE * 0.19));
      stairGroup.add(step);
    }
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

    const stairLight = new THREE.PointLight(0x5eb8ff, 7.5, 9.5, 1.7);
    stairLight.position.set(0, 1.35, 0);
    stairGroup.add(stairLight);

    this.worldGroup.add(stairGroup);
  }

  _buildStairsUp(wx, wz, gx, gy, wallKind) {
    const stairGroup = new THREE.Group();
    stairGroup.position.set(wx, 0, wz);
    const stepMat = this._getWallMaterial(wallKind);

    // Real 3D ascending stone steps tucked against the South wall (facing North toward player)
    for (let i = 0; i < 4; i++) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(TILE * 0.72, 0.24 * (i + 1), TILE * 0.16), stepMat);
      step.position.set(0, 0.12 * (i + 1), TILE * 0.1 + i * (TILE * 0.11));
      step.userData = {
        kind: 'stairsUp',
        x: gx,
        y: gy,
        label: 'ASCEND STAIRS TO PREVIOUS LEVEL (CLICK TO CONFIRM)'
      };
      stairGroup.add(step);
      if (i === 2) this.interactables.push(step);
    }
    this.worldGroup.add(stairGroup);
  }

  _resolveSolidWallFace(x, y, preferredFace, grid, rows, cols, isSolidChar) {
    const checkFace = (f) => {
      if (f === 'north') return y > 0 && isSolidChar(grid[y - 1][x]);
      if (f === 'south') return y < rows - 1 && isSolidChar(grid[y + 1][x]);
      if (f === 'east') return x < cols - 1 && isSolidChar(grid[y][x + 1]);
      if (f === 'west') return x > 0 && isSolidChar(grid[y][x - 1]);
      return false;
    };
    if (checkFace(preferredFace)) return preferredFace;
    for (const f of ['north', 'west', 'east', 'south']) {
      if (checkFace(f)) return f;
    }
    return null;
  }

  _wallFaceTransform(x, y, face, inset = 0.04) {
    const wx = x * TILE;
    const wz = y * TILE;
    const half = TILE / 2 - inset;
    if (face === 'north') return { px: wx, pz: wz - half, rotY: 0 };
    if (face === 'south') return { px: wx, pz: wz + half, rotY: Math.PI };
    if (face === 'east') return { px: wx + half, pz: wz, rotY: -Math.PI / 2 };
    return { px: wx - half, pz: wz, rotY: Math.PI / 2 };
  }

  _buildWallProp(wp, grid, rows, cols, isSolidChar) {
    const validFace = this._resolveSolidWallFace(wp.x, wp.y, wp.face, grid, rows, cols, isSolidChar);
    if (!validFace) return null; // Never allow a wall torch/lever/keyhole to float in midair!

    const { px, pz, rotY } = this._wallFaceTransform(wp.x, wp.y, validFace, 0.04);

    if (wp.kind === 'torch') {
      // TRUE 3D FORGED IRON TORCH SCONCE MOUNTED SOLIDLY INTO THE WALL!
      const sconceGroup = new THREE.Group();
      sconceGroup.position.set(px, 1.72, pz);
      sconceGroup.rotation.y = rotY;

      const ironMat = this._getIronMaterial();
      const woodMat = this._getWoodMaterial();

      // 1. Wall-bolted forged iron backplate (flush against stone wall at local z = 0)
      const backplate = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.42, 0.05), ironMat);
      backplate.position.set(0, -0.06, 0.025);
      sconceGroup.add(backplate);

      // 2. Iron mounting ring & angled wall support brace
      const bracketArm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.22), ironMat);
      bracketArm.position.set(0, -0.02, 0.12);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.24, 0.045), ironMat);
      brace.position.set(0, -0.14, 0.1);
      brace.rotation.x = 0.55;
      sconceGroup.add(bracketArm, brace);

      // 3. Angled 3D wooden torch shaft extending outward into room
      const torchHolder = new THREE.Group();
      torchHolder.position.set(0, 0.0, 0.21);
      torchHolder.rotation.x = 0.36; // tilts outward away from wall!

      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.026, 0.52, 8), woodMat);
      shaft.position.set(0, -0.08, 0);
      const ironRing = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.048, 0.06, 8), ironMat);
      ironRing.position.set(0, 0.02, 0);
      const brazierCup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.055, 0.14, 8), ironMat);
      brazierCup.position.set(0, 0.18, 0);

      // Glowing hot coal bed inside brazier cup
      const coalMat = new THREE.MeshBasicMaterial({ color: wp.color || 0xff9228 });
      const coals = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), coalMat);
      coals.position.set(0, 0.24, 0);

      torchHolder.add(shaft, ironRing, brazierCup, coals);
      sconceGroup.add(torchHolder);

      // 4. Multi-layered volumetric 3D animated flame sprites right atop the iron brazier!
      const flamePos = new THREE.Vector3(0, 0.38, 0.31);
      const outerFlame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.flameSpriteTex,
          color: wp.color || 0xff9630,
          transparent: true,
          opacity: 0.94,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      outerFlame.position.copy(flamePos);
      outerFlame.scale.set(0.38, 0.56, 1);

      const innerFlame = new THREE.Sprite(
        new THREE.SpriteMaterial({
          map: this.glowSpriteTex,
          color: 0xfff5c0,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        })
      );
      innerFlame.position.set(0, 0.33, 0.31);
      innerFlame.scale.set(0.24, 0.3, 1);

      sconceGroup.add(outerFlame, innerFlame);

      // 5. Dramatic localized torch point light casting warm rich light pools against dark shadow corridors!
      const light = new THREE.PointLight(wp.color || 0xff9632, 13.5, 10.5, 1.85);
      light.position.set(0, 0.42, 0.46);
      sconceGroup.add(light);

      this.worldGroup.add(sconceGroup);
      this.torchLights.push({
        light,
        baseIntensity: 13.5,
        phase: Math.random() * Math.PI * 2,
        outerFlame,
        innerFlame
      });
      return validFace;
    }

    if (wp.kind === 'lever') {
      const tex = this._loadTex(
        wp.pulled ? '/assets/ui/prop_lever_down.png' : '/assets/ui/prop_lever_up.png',
        true
      );
      const mat = new THREE.MeshStandardMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.25,
        roughness: 0.55,
        metalness: 0.45,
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
      return validFace;
    }

    if (wp.kind === 'keyhole') {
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
      return validFace;
    }

    return null;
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
    this.billboardProps.push(mesh);
  }

  _buildBiomeAtmosphere(def, grid, rows, cols, isSolidChar, occupiedWallFaces) {
    const music = def.music || 'catacombs';
    const seedHash = (x, y, salt = 0) => {
      const n = Math.sin(x * 127.1 + y * 311.7 + (def.id + 1) * 74.7 + salt * 41.3) * 43758.5453;
      return n - Math.floor(n);
    };

    // Helper for crisp varied materials
    const stdSpriteMat = (url, alphaTest = 0.16, opacity = 1.0, tint = 0xffffff, emissive = 0x000000) =>
      new THREE.MeshStandardMaterial({
        map: this._loadTex(url, true),
        color: new THREE.Color(tint),
        emissive: new THREE.Color(emissive),
        emissiveIntensity: emissive ? 0.55 : 0,
        transparent: true,
        opacity,
        alphaTest,
        roughness: 0.85,
        side: THREE.DoubleSide
      });

    const floorDecalMat = (url, opacity = 0.88, tint = 0xffffff, rough = 0.25) =>
      new THREE.MeshStandardMaterial({
        map: this._loadTex(url, true),
        color: new THREE.Color(tint),
        transparent: true,
        opacity,
        roughness: rough,
        metalness: rough < 0.35 ? 0.25 : 0.05,
        depthWrite: false
      });

    // Multiple distinct water/floor decals so water NEVER repeats identically!
    const waterMats = [
      floorDecalMat('/assets/ui/env_puddle.png', 0.86, 0xd8f5ff, 0.18),
      floorDecalMat('/assets/ui/env_stream.png', 0.84, 0xbce6f5, 0.16),
      floorDecalMat('/assets/ui/env_puddle.png', 0.78, 0x8cc0cf, 0.22)
    ];
    const lavaMat = new THREE.MeshBasicMaterial({
      map: this._loadTex('/assets/ui/env_lava.png', true),
      transparent: true,
      opacity: 0.94,
      depthWrite: false
    });
    const runesMat = new THREE.MeshBasicMaterial({
      map: this._loadTex('/assets/ui/env_runes.png', true),
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const mushMat = floorDecalMat('/assets/ui/env_mushrooms.png', 0.92, 0xffffff, 0.78);

    // Two completely distinct cobweb silhouettes!
    const webCornerMat = stdSpriteMat('/assets/ui/env_cobweb.png', 0.06, 0.72);
    const webCurtainMat = stdSpriteMat('/assets/ui/env_web_curtain.png', 0.06, 0.76);

    // Distinct moss & rubble
    const vineMat = stdSpriteMat('/assets/ui/env_moss_vine.png', 0.16, 0.96);
    const wallMossMat = stdSpriteMat('/assets/ui/env_wall_moss.png', 0.14, 0.94);
    const rubbleMat = stdSpriteMat('/assets/ui/env_rubble.png', 0.16, 1.0);
    const crystalMat = stdSpriteMat('/assets/ui/env_crystal.png', 0.14, 1.0, 0xffffff, 0x3b2c85);

    // 5 Distinct Skeleton & Dead Body types!
    const corpseCatalog = [
      { mat: stdSpriteMat('/assets/ui/corpse_knight.png', 0.16), w: 1.25, h: 1.15, floorFlat: false },
      { mat: stdSpriteMat('/assets/ui/corpse_adventurer.png', 0.16), w: 1.45, h: 0.95, floorFlat: false },
      { mat: stdSpriteMat('/assets/ui/corpse_mummy.png', 0.16), w: 1.38, h: 0.82, floorFlat: false },
      { mat: stdSpriteMat('/assets/ui/corpse_chains.png', 0.16), w: 1.12, h: 0.88, floorFlat: false },
      { mat: stdSpriteMat('/assets/ui/env_bones.png', 0.16), w: 1.02, h: 0.78, floorFlat: false }
    ];

    // 4 Ornate Wall Architecture Ornaments (gargoyle crest, crimson banner, gothic skull shrine, dwarven medallion)
    const wallOrnamentsByBiome = {
      catacombs: [
        { mat: stdSpriteMat('/assets/ui/wall_banner_crimson.png', 0.16), w: 1.05, h: 1.65, y: 1.55 },
        { mat: stdSpriteMat('/assets/ui/wall_shrine_niche.png', 0.16, 1.0, 0xffffff, 0x302210), w: 1.0, h: 1.25, y: 1.42 },
        { mat: stdSpriteMat('/assets/ui/wall_plaque_gargoyle.png', 0.16), w: 0.95, h: 1.05, y: 1.58 }
      ],
      cisterns: [
        { mat: stdSpriteMat('/assets/ui/wall_plaque_gargoyle.png', 0.16), w: 0.98, h: 1.05, y: 1.56 },
        { mat: stdSpriteMat('/assets/ui/wall_shrine_niche.png', 0.16), w: 0.96, h: 1.22, y: 1.42 }
      ],
      foundry: [
        { mat: stdSpriteMat('/assets/ui/wall_medallion_dwarf.png', 0.16), w: 1.12, h: 1.12, y: 1.54 },
        { mat: stdSpriteMat('/assets/ui/wall_banner_crimson.png', 0.16), w: 1.02, h: 1.6, y: 1.55 }
      ],
      underdark: [
        { mat: stdSpriteMat('/assets/ui/wall_plaque_gargoyle.png', 0.16), w: 1.0, h: 1.08, y: 1.58 },
        { mat: stdSpriteMat('/assets/ui/wall_shrine_niche.png', 0.16, 1.0, 0xc2b0ff, 0x2e1a5c), w: 0.98, h: 1.24, y: 1.44 }
      ],
      sanctum: [
        { mat: stdSpriteMat('/assets/ui/wall_medallion_dwarf.png', 0.16), w: 1.1, h: 1.1, y: 1.56 },
        { mat: stdSpriteMat('/assets/ui/wall_banner_crimson.png', 0.16), w: 1.05, h: 1.65, y: 1.55 }
      ]
    };

    const decalGeo = new THREE.PlaneGeometry(1, 1);

    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        const ch = grid[y][x];
        if (ch !== '.') continue;
        if (x === def.spawn.x && y === def.spawn.y) continue;
        if (def.stairsUp && x === def.stairsUp.x && y === def.stairsUp.y) continue;

        const r1 = seedHash(x, y, 1);
        const r2 = seedHash(x, y, 2);
        const r3 = seedHash(x, y, 3);
        const r4 = seedHash(x, y, 4);
        const r5 = seedHash(x, y, 5);
        const wx = x * TILE;
        const wz = y * TILE;

        // Collect all solid wall faces bordering this tile
        const solidFaces = [];
        if (isSolidChar(grid[y - 1][x])) solidFaces.push('north');
        if (isSolidChar(grid[y + 1][x])) solidFaces.push('south');
        if (isSolidChar(grid[y][x + 1])) solidFaces.push('east');
        if (isSolidChar(grid[y][x - 1])) solidFaces.push('west');

        // 1. Varied Floor Decals (water pools, winding streams, lava cracks, mushrooms, runes)
        const scaleX = 1.45 + r3 * 1.15;
        const scaleZ = 1.35 + r4 * 1.15;
        const mirrorX = r5 < 0.5 ? -1 : 1;

        if (music === 'cisterns' && r1 < 0.46) {
          const mat = r2 < 0.78 ? waterMats[Math.floor(r4 * waterMats.length)] : mushMat;
          const p = new THREE.Mesh(decalGeo, mat);
          p.scale.set(scaleX * mirrorX, scaleZ, 1);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx + (r2 - 0.5) * 0.6, 0.016, wz + (r4 - 0.5) * 0.6);
          this.worldGroup.add(p);
        } else if (music === 'foundry' && r1 < 0.34) {
          const p = new THREE.Mesh(decalGeo, lavaMat);
          p.scale.set(scaleX * 0.9 * mirrorX, scaleZ * 0.9, 1);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx + (r2 - 0.5) * 0.4, 0.016, wz + (r4 - 0.5) * 0.4);
          this.worldGroup.add(p);
        } else if (music === 'underdark' && r1 < 0.30) {
          const p = new THREE.Mesh(decalGeo, r2 < 0.55 ? mushMat : runesMat);
          p.scale.set(scaleX * 0.85 * mirrorX, scaleZ * 0.85, 1);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx, 0.016, wz);
          this.worldGroup.add(p);
        } else if (music === 'sanctum' && r1 < 0.22) {
          const p = new THREE.Mesh(decalGeo, runesMat);
          p.scale.set(2.1, 2.1, 1);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = Math.floor(r3 * 4) * (Math.PI / 2);
          p.position.set(wx, 0.016, wz);
          this.worldGroup.add(p);
        } else if (music === 'catacombs' && r1 < 0.30) {
          const mat = r2 < 0.72 ? waterMats[Math.floor(r5 * waterMats.length)] : mushMat;
          const p = new THREE.Mesh(decalGeo, mat);
          p.scale.set(scaleX * 0.82 * mirrorX, scaleZ * 0.82, 1);
          p.rotation.x = -Math.PI / 2;
          p.rotation.z = r3 * Math.PI * 2;
          p.position.set(wx + (r2 - 0.5) * 0.55, 0.016, wz + (r4 - 0.5) * 0.55);
          this.worldGroup.add(p);
        }

        // 2. Varied Cobwebs, Hanging Vines, Wall Moss, Ornate Wall Plaques/Banners, Corpses & Rubble
        if (solidFaces.length > 0) {
          const freeFaces = solidFaces.filter((f) => !occupiedWallFaces.has(`${x},${y},${f}`));

          // Ornate Wall Plaques, Crimson Banners, Shrine Niches & Dwarven Medallions (on free solid walls!)
          if (freeFaces.length > 0 && r4 < 0.36) {
            const pickFace = freeFaces[Math.floor(r5 * freeFaces.length)];
            const pool = wallOrnamentsByBiome[music] || wallOrnamentsByBiome.catacombs;
            const orn = pool[Math.floor(r3 * pool.length)];
            const { px, pz, rotY } = this._wallFaceTransform(x, y, pickFace, 0.06);
            const m = new THREE.Mesh(new THREE.PlaneGeometry(orn.w, orn.h), orn.mat);
            m.position.set(px, orn.y, pz);
            m.rotation.y = rotY;
            this.worldGroup.add(m);
            occupiedWallFaces.add(`${x},${y},${pickFace}`);
          }

          // Climbing Wall Moss patches flush onto walls (Catacombs & Sunken Cisterns!)
          if ((music === 'cisterns' || music === 'catacombs') && freeFaces.length > 0 && r2 > 0.62) {
            const pickFace = freeFaces[Math.floor(r1 * freeFaces.length)];
            if (!occupiedWallFaces.has(`${x},${y},${pickFace}`)) {
              const { px, pz, rotY } = this._wallFaceTransform(x, y, pickFace, 0.055);
              const mw = 1.1 + r3 * 0.7;
              const mh = 1.1 + r4 * 0.8;
              const m = new THREE.Mesh(new THREE.PlaneGeometry(mw, mh), wallMossMat);
              m.scale.x = r5 < 0.5 ? -1 : 1;
              m.position.set(px, 0.7 + r2 * 1.15, pz);
              m.rotation.y = rotY;
              this.worldGroup.add(m);
            }
          }

          // Varied Cobwebs: mix corner webs AND draped archway web curtains at varied heights & scales!
          const webChance = music === 'underdark' ? 0.58 : music === 'catacombs' ? 0.36 : music === 'cisterns' ? 0.16 : 0.08;
          if (r2 < webChance) {
            const useCurtain = r5 < 0.45;
            const wSize = useCurtain ? 1.35 + r4 * 0.55 : 0.85 + r4 * 0.55;
            const w = new THREE.Mesh(
              new THREE.PlaneGeometry(wSize, wSize * (useCurtain ? 0.78 : 1.0)),
              useCurtain ? webCurtainMat : webCornerMat
            );
            const pickFace = solidFaces[Math.floor(r3 * solidFaces.length)];
            const { px, pz, rotY } = this._wallFaceTransform(x, y, pickFace, useCurtain ? 0.38 : 0.22);
            w.position.set(px, WALL_H - (useCurtain ? 0.48 : 0.56), pz);
            w.rotation.y = rotY + (useCurtain ? 0 : (r1 < 0.5 ? 0.55 : -0.55));
            w.scale.x = r3 < 0.5 ? -1 : 1;
            this.worldGroup.add(w);
          }

          // Hanging Ceiling Moss Vines (flush near solid wall top, varied size!)
          const vineChance = music === 'cisterns' ? 0.42 : music === 'catacombs' ? 0.2 : 0.0;
          if (r3 < vineChance) {
            const pickFace = solidFaces[Math.floor(r4 * solidFaces.length)];
            const { px, pz, rotY } = this._wallFaceTransform(x, y, pickFace, 0.18);
            const vh = 0.9 + r5 * 0.75;
            const v = new THREE.Mesh(new THREE.PlaneGeometry(0.85 + r1 * 0.55, vh), vineMat);
            v.scale.x = r2 < 0.5 ? -1 : 1;
            v.position.set(px, WALL_H - vh * 0.44, pz);
            v.rotation.y = rotY;
            this.worldGroup.add(v);
          }

          // 5 Varied Skeletons, Fallen Knights, Mummies & Dead Bodies tucked organically near walls!
          const corpseChance = music === 'catacombs' ? 0.28 : music === 'foundry' ? 0.22 : music === 'underdark' ? 0.22 : 0.14;
          if (r1 > 1.0 - corpseChance) {
            const pickFace = solidFaces[Math.floor(r2 * solidFaces.length)];
            const spec = corpseCatalog[Math.floor(r5 * corpseCatalog.length)];
            const { px, pz } = this._wallFaceTransform(x, y, pickFace, 0.48);
            const s = 0.84 + r4 * 0.32;
            const b = new THREE.Mesh(new THREE.PlaneGeometry(spec.w * s, spec.h * s), spec.mat);
            b.scale.x = r3 < 0.5 ? -1 : 1;
            b.position.set(px + (r3 - 0.5) * 0.5, spec.h * s * 0.46, pz + (r4 - 0.5) * 0.5);
            this.worldGroup.add(b);
            this.billboardProps.push(b);
          } else if (r4 > 0.8) {
            // Fallen stone rubble chunks near wall bases!
            const pickFace = solidFaces[Math.floor(r5 * solidFaces.length)];
            const { px, pz } = this._wallFaceTransform(x, y, pickFace, 0.42);
            const rs = 0.78 + r1 * 0.44;
            const rb = new THREE.Mesh(new THREE.PlaneGeometry(rs * 1.15, rs * 0.85), rubbleMat);
            rb.scale.x = r2 < 0.5 ? -1 : 1;
            rb.position.set(px, rs * 0.4, pz);
            this.worldGroup.add(rb);
            this.billboardProps.push(rb);
          }

          // Glowing Subterranean Crystals (Underdark, Cisterns, Silver Sanctum!)
          const crystChance = music === 'underdark' ? 0.32 : music === 'sanctum' ? 0.24 : music === 'cisterns' ? 0.15 : 0.0;
          if (r2 > 1 - crystChance) {
            const pickFace = solidFaces[Math.floor(r1 * solidFaces.length)];
            const { px, pz } = this._wallFaceTransform(x, y, pickFace, 0.4);
            const cs = 0.75 + r3 * 0.45;
            const c = new THREE.Mesh(new THREE.PlaneGeometry(cs, cs * 1.08), crystalMat);
            c.scale.x = r4 < 0.5 ? -1 : 1;
            c.position.set(px, cs * 0.5, pz);
            this.worldGroup.add(c);
            this.billboardProps.push(c);
          }
        }
      }
    }

    // Floating Ambient Biome Motes
    const particleCount = 190;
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
        music === 'foundry' ? 0.26 + Math.random() * 0.42 : (Math.random() - 0.45) * 0.12;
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
      size: music === 'foundry' ? 0.24 : 0.17,
      transparent: true,
      opacity: music === 'foundry' ? 0.85 : 0.52,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const points = new THREE.Points(pGeo, pMat);
    this.worldGroup.add(points);
    this.ambientPoints = points;
    this.ambientVel = velocities;
  }

  // ==================== LIVE SCURRYING 3D DUNGEON RATS ====================
  _spawnDungeonRats(def, grid, rows, cols, isSolidChar) {
    const openTiles = [];
    for (let y = 1; y < rows - 1; y++) {
      for (let x = 1; x < cols - 1; x++) {
        if (grid[y][x] === '.') openTiles.push({ x, y });
      }
    }
    if (!openTiles.length) return;

    const tex1 = this._loadTex('/assets/enemies/rat_idle.png', true);
    const tex2 = this._loadTex('/assets/enemies/rat_attack.png', true);
    const ratCount = Math.min(9, Math.max(5, Math.floor(openTiles.length / 6)));

    for (let i = 0; i < ratCount; i++) {
      // Ensure at least 2 rats start near the entrance corridor so the player sees live rats right away!
      let startTile = openTiles[(i * 7 + def.id * 3) % openTiles.length];
      if (i === 0) startTile = { x: def.spawn.x, y: Math.max(1, def.spawn.y - 1) };
      if (i === 1 && def.spawn.x > 1 && grid[def.spawn.y - 1]?.[def.spawn.x - 1] === '.') {
        startTile = { x: def.spawn.x - 1, y: def.spawn.y - 1 };
      }

      const mat = new THREE.MeshStandardMaterial({
        map: tex1,
        transparent: true,
        alphaTest: 0.2,
        roughness: 0.8,
        side: THREE.DoubleSide
      });
      const size = 0.46 + (i % 3) * 0.08;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(size * 1.25, size), mat);
      const px = startTile.x * TILE + (Math.random() - 0.5) * 1.4;
      const pz = startTile.y * TILE + (Math.random() - 0.5) * 1.4;
      mesh.position.set(px, size * 0.42, pz);
      const id = `rat_${def.id}_${i}`;
      mesh.userData = {
        kind: 'rat',
        id,
        x: startTile.x,
        y: startTile.y,
        label: 'DUNGEON RAT (CLICK TO SCARE)'
      };
      this.worldGroup.add(mesh);
      this.interactables.push(mesh);

      this.rats.push({
        id,
        mesh,
        mat,
        tex1,
        tex2,
        pos: new THREE.Vector3(px, size * 0.42, pz),
        target: new THREE.Vector3(px, size * 0.42, pz),
        speed: 1.6 + Math.random() * 0.9,
        pauseTimer: Math.random() * 1.2,
        animTimer: Math.random(),
        frame: 0,
        fleeTimer: 0,
        facingRight: 1,
        isSolidChar
      });
    }
  }

  scareRat(ratId) {
    const rat = this.rats.find((r) => r.id === ratId);
    if (!rat) return;
    rat.fleeTimer = 2.4;
    rat.pauseTimer = 0;
    this._pickRatWaypoint(rat, true);
  }

  _pickRatWaypoint(rat, fleeFromPlayer = false) {
    const grid = this.currentGrid;
    if (!grid) return;
    const rows = grid.length;
    const cols = grid[0].length;
    const gx = Math.round(rat.pos.x / TILE);
    const gy = Math.round(rat.pos.z / TILE);

    const neighbors = [];
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx !== 0 && dy !== 0) continue;
        const nx = gx + dx;
        const ny = gy + dy;
        if (ny > 0 && ny < rows - 1 && nx > 0 && nx < cols - 1 && grid[ny][nx] === '.') {
          neighbors.push({ x: nx, y: ny });
        }
      }
    }
    if (!neighbors.length) return;

    let chosen = neighbors[Math.floor(Math.random() * neighbors.length)];
    if (fleeFromPlayer) {
      // Pick tile farthest from player camera!
      let bestDist = -1;
      for (const n of neighbors) {
        const d = Math.hypot(n.x * TILE - this.camPos.x, n.y * TILE - this.camPos.z);
        if (d > bestDist) {
          bestDist = d;
          chosen = n;
        }
      }
    }
    // Hug near walls or corridors naturally
    rat.target.set(
      chosen.x * TILE + (Math.random() - 0.5) * (TILE * 0.58),
      rat.pos.y,
      chosen.y * TILE + (Math.random() - 0.5) * (TILE * 0.58)
    );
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

    const ringGeo = new THREE.RingGeometry(0.18, 0.3, 16);
    const ringMat = new THREE.MeshBasicMaterial({
      color: gi.itemId === 'darkmoon_orb' ? 0xd270ff : 0xffdf6e,
      transparent: true,
      opacity: 0.46,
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
      opacity: 0.65,
      depthWrite: false
    });
    const m = new THREE.Mesh(geo, mat);
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.022;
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
      roughness: 0.68,
      emissive: new THREE.Color(0x120c18),
      emissiveIntensity: 0.25,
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
    if (!this.enemySprites.has(enemy.id)) this._buildEnemySprite(enemy);
  }

  _enemyTargetPos(enemy, hasSibling) {
    const wx = enemy.x * TILE;
    const wz = enemy.y * TILE;
    if (!hasSibling) return new THREE.Vector3(wx, 0, wz);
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

  spawnProjectile(fromGrid, toGrid, style = 'fire') {
    const rawStart = new THREE.Vector3(fromGrid.x * TILE, EYE_Y - 0.14, fromGrid.y * TILE);
    const rawEnd = new THREE.Vector3(toGrid.x * TILE, EYE_Y - 0.14, toGrid.y * TILE);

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

    const light = new THREE.PointLight(color, 8.5, 10.0, 1.5);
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
      const bx = Math.sin(this.camYaw) * BACK_OFFSET;
      const bz = Math.cos(this.camYaw) * BACK_OFFSET;
      this.camera.position.set(this.camPos.x + bx, this.camPos.y, this.camPos.z + bz);
      this.camera.rotation.set(CAMERA_PITCH, this.camYaw, 0, 'YXZ');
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
    if (hit.distance > 9.6) return null;
    return { ...hit.object.userData, distance: hit.distance };
  }

  update(dt, levelState) {
    const now = performance.now() * 0.001;

    // 1. Smoothly interpolate 3D Camera Position & Yaw
    const posSpeed = this.smoothMovement ? 14.5 : 40.0;
    const yawSpeed = this.smoothMovement ? 15.0 : 40.0;

    const prevDist = this.camPos.distanceTo(this.targetPos);
    this.camPos.lerp(this.targetPos, Math.min(1, dt * posSpeed));
    if (prevDist > 0.06) this.bobTimer += dt * 16.0;
    else this.bobTimer *= Math.max(0, 1 - dt * 10);

    let diff = this.targetYaw - this.camYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    this.camYaw += diff * Math.min(1, dt * yawSpeed);

    // Apply classic Eye of the Beholder pullback offset inside tile so floor flagstones & left/right exits stay visible!
    const backX = Math.sin(this.camYaw) * BACK_OFFSET;
    const backZ = Math.cos(this.camYaw) * BACK_OFFSET;
    const renderPos = new THREE.Vector3(this.camPos.x + backX, this.camPos.y, this.camPos.z + backZ);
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
    this.camera.rotation.set(CAMERA_PITCH, this.camYaw, 0, 'YXZ');

    // Warm intimate handheld torchlight at tile center (illuminates floor flagstones right beneath walls & side exits!)
    this.playerLight.position.set(
      this.camPos.x - Math.sin(this.camYaw) * 0.25,
      this.camPos.y + 0.22,
      this.camPos.z - Math.cos(this.camYaw) * 0.25
    );
    this.playerLight.intensity = 8.2 + Math.sin(now * 8.4) * 0.65 + Math.cos(now * 14.1) * 0.35;

    // 2. Animate flickering 3D wall torch sconces & volumetric flame sprites!
    for (const tl of this.torchLights) {
      const flicker = Math.sin(now * 8.2 + tl.phase) * 1.85 + Math.cos(now * 15.3 + tl.phase * 1.9) * 0.95;
      tl.light.intensity = Math.max(7.5, tl.baseIntensity + flicker);
      if (tl.outerFlame) {
        const sx = 0.36 + Math.sin(now * 11.5 + tl.phase) * 0.04;
        const sy = 0.54 + Math.cos(now * 14.2 + tl.phase) * 0.08;
        tl.outerFlame.scale.set(sx, sy, 1);
      }
      if (tl.innerFlame) {
        const s = 0.22 + Math.sin(now * 17.0 + tl.phase) * 0.04;
        tl.innerFlame.scale.set(s, s * 1.25, 1);
      }
    }

    // 3. Animate doors sliding upward
    for (const rec of this.doorMeshes.values()) {
      const target = rec.isOpen ? 1 : 0;
      if (Math.abs(rec.openProgress - target) > 0.002) {
        rec.openProgress += (target - rec.openProgress) * Math.min(1, dt * 6.0);
        rec.mesh.position.y = (WALL_H - 0.4) / 2 + rec.openProgress * 2.55;
      }
    }

    // 4. Animate secret walls sinking into stone floor
    for (const rec of this.secretMeshes.values()) {
      if (rec.isOpen && rec.openProgress < 1) {
        rec.openProgress = Math.min(1, rec.openProgress + dt * 1.6);
        rec.mesh.position.y = WALL_H / 2 - rec.openProgress * (WALL_H + 0.15);
      }
    }

    // 5. Billboard floor props, corpses & ground items
    for (const m of this.billboardProps) {
      m.rotation.y = this.camYaw;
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

    // 7. Update Enemy Sprites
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

      rec.mesh.userData.x = e.x;
      rec.mesh.userData.y = e.y;
      rec.mesh.userData.label = `${e.name.toUpperCase()} (${e.hp}/${e.maxHp} HP)`;

      if (e.floating) rec.mesh.position.y = rec.baseY + Math.sin(now * 2.6 + rec.phase) * 0.16;
      else rec.mesh.position.y = rec.baseY + Math.sin(now * 3.2 + rec.phase) * 0.03;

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

      if (rec.hitFlashTimer > 0) {
        rec.hitFlashTimer -= dt;
        if (rec.hitFlashTimer <= 0) {
          rec.mat.emissive.setHex(0x120c18);
          rec.mat.emissiveIntensity = 0.25;
        }
      }

      if (e.stunTimer > 0 && rec.hitFlashTimer <= 0) {
        rec.mat.emissive.setHex(0x2266dd);
        rec.mat.emissiveIntensity = 0.5;
      } else if (rec.hitFlashTimer <= 0) {
        rec.mat.emissive.setHex(0x120c18);
        rec.mat.emissiveIntensity = 0.25;
      }
    }

    // 7b. Animate Live Scurrying 3D Dungeon Rats!
    const camRight = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));
    for (const rat of this.rats) {
      rat.mesh.rotation.y = this.camYaw;

      // Bolt away if player steps close!
      const distToPlayer = Math.hypot(rat.pos.x - this.camPos.x, rat.pos.z - this.camPos.z);
      if (distToPlayer < 2.2 && rat.fleeTimer <= 0) {
        rat.fleeTimer = 1.8;
        rat.pauseTimer = 0;
        this._pickRatWaypoint(rat, true);
      }

      if (rat.fleeTimer > 0) rat.fleeTimer = Math.max(0, rat.fleeTimer - dt);

      if (rat.pauseTimer > 0) {
        rat.pauseTimer -= dt;
        if (rat.pauseTimer <= 0) this._pickRatWaypoint(rat, false);
        continue;
      }

      const delta = rat.target.clone().sub(rat.pos);
      delta.y = 0;
      const dist = delta.length();
      if (dist < 0.08) {
        rat.pauseTimer = rat.fleeTimer > 0 ? 0.05 : 0.6 + Math.random() * 2.2;
      } else {
        const spd = rat.speed * (rat.fleeTimer > 0 ? 2.15 : 1.0);
        delta.normalize();
        rat.pos.addScaledVector(delta, Math.min(dist, spd * dt));
        rat.mesh.position.set(rat.pos.x, rat.pos.y + Math.abs(Math.sin(now * 18)) * 0.03, rat.pos.z);

        // Flip rat horizontally so it always faces the direction it scurries on screen!
        const rightDot = delta.dot(camRight);
        if (Math.abs(rightDot) > 0.08) {
          rat.facingRight = rightDot >= 0 ? 1 : -1;
          rat.mesh.scale.x = rat.facingRight;
        }

        // Toggle 2-frame scurry animation rapidly!
        rat.animTimer += dt * (rat.fleeTimer > 0 ? 16 : 10);
        if (rat.animTimer >= 1) {
          rat.animTimer = 0;
          rat.frame = 1 - rat.frame;
          rat.mat.map = rat.frame === 0 ? rat.tex1 : rat.tex2;
          rat.mat.needsUpdate = true;
        }

        rat.mesh.userData.x = Math.round(rat.pos.x / TILE);
        rat.mesh.userData.y = Math.round(rat.pos.z / TILE);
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

    // 9. Animate Combat Burst Particles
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

    // 9b. Drift Ambient Biome Motes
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
