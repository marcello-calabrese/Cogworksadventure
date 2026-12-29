import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SteampunkAudio } from './audio';
import { LEVELS } from './levels';
import { SteampunkMaterialLibrary } from './materials';
import { buildCogsworthRobot, RobotRig } from './robotBuilder';
import {
  CheckpointSpec,
  GamePhase,
  HudSnapshot,
  LevelDefinition,
  LevelId,
  MovingPlatformSpec,
  SpinningGearSpec,
  StaticPlatformSpec,
  SteamVentSpec,
  TOTAL_LEVELS,
} from './types';
import { createScenarioBackdrop } from './themeBackdrops';
import {
  CheckpointRig,
  createCheckpointBellMesh,
  createCollectibleGearMesh,
  createEnemyRig,
  createGoalGateMesh,
  createMovingPlatformMesh,
  createSpinningGearPlatform,
  createStaticPlatformMesh,
  createSteamVentMesh,
  EnemyRig,
  GoalGateRig,
  WorkshopBackdropRig,
} from './worldBuilders';

interface ActiveMovingPlatform {
  spec: MovingPlatformSpec;
  group: THREE.Group;
  pos: THREE.Vector3;
  prevPos: THREE.Vector3;
  delta: THREE.Vector3;
}

interface ActiveSpinningGear {
  spec: SpinningGearSpec;
  group: THREE.Group;
  angle: number;
}

interface ActiveCollectible {
  id: string;
  group: THREE.Group;
  basePos: THREE.Vector3;
  collected: boolean;
  value: number;
}

interface ActiveEnemy {
  id: string;
  rig: EnemyRig;
  start: THREE.Vector3;
  end: THREE.Vector3;
  speed: number;
  phase: number;
  alive: boolean;
  defeatTimer: number;
  pos: THREE.Vector3;
}

interface ActiveCheckpoint {
  spec: CheckpointSpec;
  rig: CheckpointRig;
}

interface Particle {
  sprite: THREE.Sprite;
  active: boolean;
  kind: 'steam' | 'spark';
  age: number;
  maxAge: number;
  vel: THREE.Vector3;
  startScale: number;
  endScale: number;
}

export interface GameEngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onLevelCompleted: (payload: {
    levelId: LevelId;
    score: number;
    timeSeconds: number;
    gearsCollected: number;
    gearsTotal: number;
    isFinalLevel: boolean;
  }) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
}

// Reusable scratch math objects (Zero GC inside render loop)
const _vA = new THREE.Vector3();
const _vB = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _exhaustWorld = new THREE.Vector3();

const MOVE_SPEED = 7.4;
const GROUND_ACCEL = 42;
const AIR_ACCEL = 24;
const GRAVITY = 27.5;
const JUMP_VEL = 11.4;
const DOUBLE_JUMP_VEL = 10.2;
const PLAYER_RADIUS = 0.44;
const PLAYER_HEIGHT = 1.92;
const MAX_HEALTH = 3;

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export class GameEngine {
  private container: HTMLElement;
  private callbacks: GameEngineCallbacks;
  public readonly audio: SteampunkAudio;

  private isSoftwareGl: boolean;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private mats: SteampunkMaterialLibrary;
  private envTexture: THREE.Texture;

  private keyLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private rimLight: THREE.DirectionalLight;

  private robot: RobotRig;
  private contactShadow: THREE.Mesh;

  private levelRoot = new THREE.Group();
  private currentLevel: LevelDefinition = LEVELS[1];
  private staticPlatforms: StaticPlatformSpec[] = [];
  private movingPlatforms: ActiveMovingPlatform[] = [];
  private spinningGears: ActiveSpinningGear[] = [];
  private steamVents: SteamVentSpec[] = [];
  private collectibles: ActiveCollectible[] = [];
  private enemies: ActiveEnemy[] = [];
  private checkpoints: ActiveCheckpoint[] = [];
  private goalGate: GoalGateRig | null = null;
  private backdrop: WorkshopBackdropRig | null = null;

  private particleRoot = new THREE.Group();
  private particles: Particle[] = [];

  // Gameplay state
  private phase: GamePhase = 'title';
  private playerPos = new THREE.Vector3(0, 0.1, 0);
  private playerVel = new THREE.Vector3(0, 0, 0);
  private playerYaw = 0;
  private respawnPos = new THREE.Vector3(0, 0.1, 0);
  private grounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private doubleJumpReady = true;
  private doubleJumpSpin = 0;
  private wrenchTimer = 0;
  private wrenchCooldown = 0;
  private hurtInvulnTimer = 0;
  private landingSquash = 0;
  private steamCooldown = 0;
  private exhaustEmitTimer = 0;
  private ventEmitTimer = 0;
  private cameraShake = 0;

  private health = MAX_HEALTH;
  private score = 0;
  private gearsCollected = 0;
  private gearStreak = 0;
  private gearStreakTimer = 0;
  private enemiesDefeated = 0;
  private elapsedLevelTime = 0;
  private checkpointReached = false;
  private bannerText: string | null = null;
  private bannerTimer = 0;

  // Input state (merged Keyboard + Touch)
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveZ = 0;

  // Timing & lifecycle
  private simTime = 0;
  private lastPerfTime = 0;
  private hudSyncTimer = 0;
  private frameId = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver;

  private cameraCurrentPos = new THREE.Vector3(0, 4, 11);
  private cameraCurrentLook = new THREE.Vector3(0, 1.5, 0);

  constructor(container: HTMLElement, callbacks: GameEngineCallbacks, initialMuted = false) {
    this.container = container;
    this.callbacks = callbacks;
    this.audio = new SteampunkAudio(initialMuted);

    this.isSoftwareGl = detectSoftwareWebGL();
    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    container.appendChild(this.renderer.domElement);

    // Scene & Studio Environment reflections (same on all devices)
    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envTexture;
    pmrem.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(50, width / height, 0.2, 160);

    // Warm/Cool 3-Point Workshop Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0xd9ecff, 0x9b744c, 0.95);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff0d4, 2.05);
    this.keyLight.position.set(10, 18, 12);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.width = 1024;
    this.keyLight.shadow.mapSize.height = 1024;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 52;
    const d = 17;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);
    this.scene.add(this.keyLight.target);

    this.rimLight = new THREE.DirectionalLight(0xffcf88, 0.65);
    this.rimLight.position.set(-12, 9, -14);
    this.scene.add(this.rimLight);

    // Material library
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.mats = new SteampunkMaterialLibrary(maxAniso);

    // Hero Robot & Grounded Contact Shadow
    this.robot = buildCogsworthRobot(this.mats);
    this.scene.add(this.robot.root);

    this.contactShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), this.mats.contactShadow);
    this.contactShadow.rotation.x = -Math.PI / 2;
    this.contactShadow.renderOrder = 2;
    this.scene.add(this.contactShadow);

    this.scene.add(this.levelRoot);
    this.scene.add(this.particleRoot);
    this.initParticlePool();

    // Load Level 1 as live 3D title showcase
    this.loadLevel(1, 'title');

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Event Listeners
    window.addEventListener('keydown', this.handleKeyDown, { passive: false });
    window.addEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);
    this.handleResize();

    this.lastPerfTime = performance.now();
    this.loop();
  }

  private initParticlePool(): void {
    for (let i = 0; i < 64; i++) {
      const kind: 'steam' | 'spark' = i < 42 ? 'steam' : 'spark';
      const mat = (kind === 'steam' ? this.mats.steamParticle : this.mats.sparkParticle).clone();
      this.mats.materials.push(mat);
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      this.particleRoot.add(sprite);
      this.particles.push({
        sprite,
        active: false,
        kind,
        age: 0,
        maxAge: 0.6,
        vel: new THREE.Vector3(),
        startScale: 0.3,
        endScale: 0.9,
      });
    }
  }

  private spawnParticle(
    kind: 'steam' | 'spark',
    x: number,
    y: number,
    z: number,
    vx: number,
    vy: number,
    vz: number,
    maxAge: number,
    startScale: number,
    endScale: number,
  ): void {
    for (const p of this.particles) {
      if (!p.active && p.kind === kind) {
        p.active = true;
        p.age = 0;
        p.maxAge = maxAge;
        p.startScale = startScale;
        p.endScale = endScale;
        p.vel.set(vx, vy, vz);
        p.sprite.position.set(x, y, z);
        p.sprite.scale.setScalar(startScale);
        p.sprite.material.opacity = kind === 'steam' ? 0.68 : 0.95;
        p.sprite.visible = true;
        return;
      }
    }
  }

  private emitSteamBurst(x: number, y: number, z: number, count: number, spread = 1.6, upSpeed = 2.6): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = Math.random() * spread;
      this.spawnParticle(
        'steam',
        x + (Math.random() - 0.5) * 0.25,
        y + (Math.random() - 0.5) * 0.15,
        z + (Math.random() - 0.5) * 0.25,
        Math.cos(a) * r,
        upSpeed * (0.65 + Math.random() * 0.6),
        Math.sin(a) * r,
        0.45 + Math.random() * 0.35,
        0.26,
        1.05,
      );
    }
  }

  private emitSparkBurst(x: number, y: number, z: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.2 + Math.random() * 3.8;
      this.spawnParticle(
        'spark',
        x,
        y,
        z,
        Math.cos(a) * spd,
        2.0 + Math.random() * 3.8,
        Math.sin(a) * spd,
        0.35 + Math.random() * 0.25,
        0.32,
        0.04,
      );
    }
  }

  private clearLevelObjects(): void {
    while (this.levelRoot.children.length > 0) {
      const child = this.levelRoot.children[0];
      this.levelRoot.remove(child);
      child.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
        }
      });
    }
    this.staticPlatforms = [];
    this.movingPlatforms = [];
    this.spinningGears = [];
    this.steamVents = [];
    this.collectibles = [];
    this.enemies = [];
    this.checkpoints = [];
    this.goalGate = null;
    this.backdrop = null;
  }

  public loadLevel(levelId: LevelId, targetPhase: GamePhase = 'playing'): void {
    this.clearLevelObjects();
    const def = LEVELS[levelId] ?? LEVELS[1];
    this.currentLevel = def;
    this.phase = targetPhase;

    // Theme-matched sky, fog, key sun, and hemisphere lighting
    this.scene.background = new THREE.Color(def.skyColor);
    this.scene.fog = new THREE.Fog(def.fogColor, 30, 96);
    this.keyLight.color.setHex(def.sunTint);
    this.hemiLight.color.setHex(def.hemiSky ?? 0xd9ecff);
    this.hemiLight.groundColor.setHex(def.hemiGround ?? 0x9b744c);

    // Build bespoke 3D scenario backdrop for this world
    const spanX = Math.max(def.goal.x + 14, 72);
    this.backdrop = createScenarioBackdrop(def.theme, levelId, this.mats, spanX);
    this.levelRoot.add(this.backdrop.group);

    // Static platforms
    this.staticPlatforms = def.platforms;
    for (const pSpec of def.platforms) {
      this.levelRoot.add(createStaticPlatformMesh(pSpec, this.mats, def.theme));
    }

    // Moving piston lifts & shuttles
    for (const mSpec of def.movingPlatforms) {
      const group = createMovingPlatformMesh(mSpec, this.mats, def.theme);
      this.levelRoot.add(group);
      this.movingPlatforms.push({
        spec: mSpec,
        group,
        pos: new THREE.Vector3(mSpec.start.x, mSpec.start.y, mSpec.start.z),
        prevPos: new THREE.Vector3(mSpec.start.x, mSpec.start.y, mSpec.start.z),
        delta: new THREE.Vector3(),
      });
    }

    // Spinning walkable cogwheel platforms
    for (const gSpec of def.spinningGears) {
      const group = createSpinningGearPlatform(gSpec, this.mats, def.theme);
      this.levelRoot.add(group);
      this.spinningGears.push({ spec: gSpec, group, angle: 0 });
    }

    // Steam vents
    this.steamVents = def.steamVents;
    for (const vSpec of def.steamVents) {
      this.levelRoot.add(createSteamVentMesh(vSpec, this.mats));
    }

    // Collectible golden gears
    for (const cSpec of def.collectibles) {
      const group = createCollectibleGearMesh(this.mats);
      group.position.set(cSpec.x, cSpec.y, cSpec.z);
      this.levelRoot.add(group);
      this.collectibles.push({
        id: cSpec.id,
        group,
        basePos: new THREE.Vector3(cSpec.x, cSpec.y, cSpec.z),
        collected: false,
        value: cSpec.value ?? 100,
      });
    }

    // Checkpoints
    for (const cpSpec of def.checkpoints) {
      const rig = createCheckpointBellMesh(cpSpec, this.mats);
      this.levelRoot.add(rig.group);
      this.checkpoints.push({ spec: cpSpec, rig });
    }

    // Enemies
    for (const eSpec of def.enemies) {
      const rig = createEnemyRig(eSpec.type, this.mats);
      rig.group.position.set(eSpec.start.x, eSpec.start.y, eSpec.start.z);
      this.levelRoot.add(rig.group);
      this.enemies.push({
        id: eSpec.id,
        rig,
        start: new THREE.Vector3(eSpec.start.x, eSpec.start.y, eSpec.start.z),
        end: new THREE.Vector3(eSpec.end.x, eSpec.end.y, eSpec.end.z),
        speed: eSpec.speed,
        phase: eSpec.phase ?? 0,
        alive: true,
        defeatTimer: 0,
        pos: new THREE.Vector3(eSpec.start.x, eSpec.start.y, eSpec.start.z),
      });
    }

    // Goal Gate
    this.goalGate = createGoalGateMesh(this.mats);
    this.goalGate.group.position.set(def.goal.x, def.goal.y, def.goal.z);
    this.goalGate.group.rotation.y = Math.PI / 2;
    this.levelRoot.add(this.goalGate.group);

    // Reset player & counters
    this.playerPos.set(def.spawn.x, def.spawn.y, def.spawn.z);
    this.respawnPos.set(def.spawn.x, def.spawn.y, def.spawn.z);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = targetPhase === 'title' ? 0.15 : Math.PI / 2;
    this.grounded = true;
    this.coyoteTimer = 0.12;
    this.jumpBufferTimer = 0;
    this.doubleJumpReady = true;
    this.doubleJumpSpin = 0;
    this.wrenchTimer = 0;
    this.wrenchCooldown = 0;
    this.hurtInvulnTimer = 0;
    this.landingSquash = 0;
    this.steamCooldown = 0;
    this.health = MAX_HEALTH;
    this.score = 0;
    this.gearsCollected = 0;
    this.gearStreak = 0;
    this.enemiesDefeated = 0;
    this.elapsedLevelTime = 0;
    this.checkpointReached = false;
    this.bannerText = targetPhase === 'playing' ? `Level ${def.id}: ${def.name}` : null;
    this.bannerTimer = targetPhase === 'playing' ? 2.4 : 0;

    this.robot.root.position.copy(this.playerPos);
    this.robot.root.rotation.y = this.playerYaw;
    this.robot.root.visible = true;

    // Snap camera immediately on fresh load
    if (targetPhase === 'title') {
      this.cameraCurrentPos.set(def.spawn.x + 1.2, def.spawn.y + 2.2, def.spawn.z + 5.8);
      this.cameraCurrentLook.set(def.spawn.x - 0.5, def.spawn.y + 1.15, def.spawn.z);
    } else {
      this.cameraCurrentPos.set(def.spawn.x - 1.5, def.spawn.y + 5.0, def.spawn.z + 11.5);
      this.cameraCurrentLook.set(def.spawn.x + 2.0, def.spawn.y + 1.4, def.spawn.z);
    }
    this.camera.position.copy(this.cameraCurrentPos);
    this.camera.lookAt(this.cameraCurrentLook);

    this.pushHudSnapshot();
  }

  public startLevel(levelId: LevelId): void {
    this.audio.unlock();
    this.audio.playButton();
    this.loadLevel(levelId, 'playing');
  }

  public restartCurrentLevel(): void {
    this.audio.unlock();
    this.audio.playButton();
    this.loadLevel(this.currentLevel.id, 'playing');
  }

  public returnToTitle(): void {
    this.audio.unlock();
    this.audio.playButton();
    this.loadLevel(1, 'title');
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.audio.playButton();
      this.pushHudSnapshot();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastPerfTime = performance.now();
      this.audio.playButton();
      this.pushHudSnapshot();
    }
  }

  public setMuted(muted: boolean): void {
    this.audio.setMuted(muted);
  }

  // Touch input hooks (zero React overhead)
  public setTouchJoystick(x: number, z: number): void {
    this.touchMoveX = THREE.MathUtils.clamp(x, -1, 1);
    this.touchMoveZ = THREE.MathUtils.clamp(z, -1, 1);
  }

  public triggerTouchJump(): void {
    this.audio.unlock();
    if (this.phase !== 'playing') return;
    this.jumpBufferTimer = 0.16;
  }

  public triggerTouchWrench(): void {
    this.audio.unlock();
    if (this.phase !== 'playing') return;
    this.tryTriggerWrench();
  }

  private tryTriggerWrench(): void {
    if (this.wrenchCooldown > 0 || this.wrenchTimer > 0) return;
    this.wrenchTimer = 0.28;
    this.wrenchCooldown = 0.36;
    this.audio.playWrenchSwing();
  }

  private handleKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    if (
      code === 'Space' ||
      code === 'ArrowUp' ||
      code === 'ArrowDown' ||
      code === 'ArrowLeft' ||
      code === 'ArrowRight'
    ) {
      e.preventDefault();
    }
    this.audio.unlock();

    if (code === 'Escape' || code === 'KeyP') {
      if (this.phase === 'playing' || this.phase === 'paused') {
        this.togglePause();
      }
      return;
    }

    if (code === 'KeyR' && this.phase === 'playing') {
      this.restartCurrentLevel();
      return;
    }

    if (!this.keys.has(code)) {
      if (code === 'Space' || code === 'KeyK') {
        if (this.phase === 'playing') {
          this.jumpBufferTimer = 0.16;
        }
      }
      if (code === 'KeyE' || code === 'KeyF' || code === 'KeyJ' || code === 'ShiftLeft' || code === 'ShiftRight') {
        if (this.phase === 'playing') {
          this.tryTriggerWrench();
        }
      }
    }
    this.keys.add(code);
  };

  private handleKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
  };

  private handleContextLost = (e: Event): void => {
    e.preventDefault();
    this.callbacks.onContextLost?.();
  };

  private handleContextRestored = (): void => {
    this.callbacks.onContextRestored?.();
  };

  private handleResize(): void {
    const width = Math.max(this.container.clientWidth, 280);
    const height = Math.max(this.container.clientHeight, 280);
    const aspect = width / height;

    // Portrait iPhone gets slightly wider vertical FOV so upcoming platforms stay clearly visible
    this.camera.fov = aspect < 0.85 ? 58 : aspect < 1.2 ? 52 : 46;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(width, height, false);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  }

  private getMergedMoveInput(): { x: number; z: number } {
    let kx = 0;
    let kz = 0;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) kx += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) kx -= 1;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) kz -= 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) kz += 1;

    const x = Math.abs(this.touchMoveX) > 0.05 ? this.touchMoveX : kx;
    const z = Math.abs(this.touchMoveZ) > 0.05 ? this.touchMoveZ : kz;
    const len = Math.hypot(x, z);
    if (len > 1) return { x: x / len, z: z / len };
    return { x, z };
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Animate sunlit workshop background cogwheels & goal gate even on title/victory
    if (this.backdrop) {
      for (const wg of this.backdrop.wallGears) {
        wg.mesh.rotation.z += wg.speed * dt;
      }
    }
    if (this.goalGate) {
      this.goalGate.leftGear.rotation.z += 1.1 * dt;
      this.goalGate.rightGear.rotation.z -= 1.1 * dt;
      const mat = this.goalGate.portalMesh.material as THREE.MeshStandardMaterial;
      mat.emissiveIntensity = 1.15 + Math.sin(this.simTime * 3.4) * 0.25;
    }

    // Update moving platforms
    for (const mp of this.movingPlatforms) {
      mp.prevPos.copy(mp.pos);
      const t = 0.5 - 0.5 * Math.cos(this.simTime * mp.spec.speed + (mp.spec.phase ?? 0));
      mp.pos.set(
        THREE.MathUtils.lerp(mp.spec.start.x, mp.spec.end.x, t),
        THREE.MathUtils.lerp(mp.spec.start.y, mp.spec.end.y, t),
        THREE.MathUtils.lerp(mp.spec.start.z, mp.spec.end.z, t),
      );
      mp.delta.subVectors(mp.pos, mp.prevPos);
      mp.group.position.copy(mp.pos);
    }

    // Update spinning cogwheel platforms
    for (const sg of this.spinningGears) {
      sg.angle += sg.spec.angularSpeed * dt;
      sg.group.rotation.y = sg.angle;
    }

    // Ambient steam puffs from steam vents
    this.ventEmitTimer -= dt;
    if (this.ventEmitTimer <= 0) {
      this.ventEmitTimer = 0.16;
      for (const vent of this.steamVents) {
        this.spawnParticle(
          'steam',
          vent.x + (Math.random() - 0.5) * vent.radius * 0.7,
          vent.y + 0.35,
          vent.z + (Math.random() - 0.5) * vent.radius * 0.7,
          (Math.random() - 0.5) * 0.45,
          3.2 + Math.random() * 1.4,
          (Math.random() - 0.5) * 0.45,
          0.65,
          0.25,
          0.95,
        );
      }
    }

    // Spin & bob collectible gears
    for (const c of this.collectibles) {
      if (c.collected) continue;
      c.group.rotation.y = this.simTime * 2.4 + c.basePos.x * 0.3;
      c.group.position.y = c.basePos.y + Math.sin(this.simTime * 3.1 + c.basePos.x) * 0.16;
    }

    // Update particles
    this.updateParticles(dt);

    // Non-playing showcase states (title / victory)
    if (this.phase === 'title' || this.phase === 'levelComplete' || this.phase === 'gameComplete') {
      const isVictory = this.phase === 'levelComplete' || this.phase === 'gameComplete';
      const targetYaw = isVictory ? 0 : 0.28 + Math.sin(this.simTime * 0.5) * 0.16;
      this.playerYaw = THREE.MathUtils.damp(this.playerYaw, targetYaw, 6, dt);
      this.robot.root.position.copy(this.playerPos);
      this.robot.root.rotation.y = this.playerYaw;
      this.robot.updateAnimation({
        time: this.simTime,
        speedRatio: 0,
        grounded: true,
        velY: 0,
        doubleJumpSpin: 0,
        wrenchSwingProgress: 0,
        victoryMode: isVictory,
        titleWaveMode: this.phase === 'title',
        hurtFlash: false,
        landingSquash: 0,
      });
      this.updateContactShadow();
      this.emitRobotExhaust(dt, 0.55);
      this.updateCamera(dt);
      return;
    }

    if (this.phase !== 'playing') {
      this.updateCamera(dt);
      return;
    }

    // ========================
    // ACTIVE GAMEPLAY PHYSICS
    // ========================
    this.elapsedLevelTime += dt;
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerText = null;
        this.pushHudSnapshot();
      }
    }
    if (this.gearStreakTimer > 0) {
      this.gearStreakTimer -= dt;
      if (this.gearStreakTimer <= 0) this.gearStreak = 0;
    }
    if (this.hurtInvulnTimer > 0) this.hurtInvulnTimer = Math.max(0, this.hurtInvulnTimer - dt);
    if (this.wrenchCooldown > 0) this.wrenchCooldown = Math.max(0, this.wrenchCooldown - dt);
    if (this.steamCooldown > 0) this.steamCooldown = Math.max(0, this.steamCooldown - dt);
    if (this.landingSquash > 0) this.landingSquash = Math.max(0, this.landingSquash - dt * 5.5);
    if (this.cameraShake > 0) this.cameraShake = Math.max(0, this.cameraShake - dt * 3.8);

    // Movement acceleration
    const move = this.getMergedMoveInput();
    const targetVx = move.x * MOVE_SPEED;
    const targetVz = move.z * MOVE_SPEED;
    const accel = this.grounded ? GROUND_ACCEL : AIR_ACCEL;
    this.playerVel.x = THREE.MathUtils.damp(this.playerVel.x, targetVx, accel * 0.25, dt);
    this.playerVel.z = THREE.MathUtils.damp(this.playerVel.z, targetVz, accel * 0.25, dt);

    const horizSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    if (horizSpeed > 0.35) {
      const desiredYaw = Math.atan2(this.playerVel.x, this.playerVel.z);
      let diff = desiredYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * Math.min(1, dt * 13);
    }

    // Coyote time & jump buffer
    if (this.grounded) {
      this.coyoteTimer = 0.13;
      this.doubleJumpReady = true;
      this.doubleJumpSpin = 0;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    if (this.jumpBufferTimer > 0) {
      this.jumpBufferTimer -= dt;
      if (this.coyoteTimer > 0) {
        this.playerVel.y = JUMP_VEL;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        this.landingSquash = 0.4;
        this.audio.playJump();
        this.emitSteamBurst(this.playerPos.x, this.playerPos.y + 0.15, this.playerPos.z, 5, 1.1, 1.6);
      } else if (this.doubleJumpReady) {
        this.playerVel.y = DOUBLE_JUMP_VEL;
        this.doubleJumpReady = false;
        this.doubleJumpSpin = 0.01;
        this.jumpBufferTimer = 0;
        this.audio.playDoubleJump();
        this.emitSteamBurst(this.playerPos.x, this.playerPos.y + 0.25, this.playerPos.z, 8, 1.8, 1.4);
      }
    }

    if (this.doubleJumpSpin > 0 && this.doubleJumpSpin < 1) {
      this.doubleJumpSpin = Math.min(1, this.doubleJumpSpin + dt * 2.5);
    }

    // Gravity
    this.playerVel.y -= GRAVITY * dt;
    if (this.playerVel.y < -26) this.playerVel.y = -26;

    // Integrate & resolve platform collisions
    const prevY = this.playerPos.y;
    const wasGrounded = this.grounded;
    this.playerPos.x += this.playerVel.x * dt;
    this.playerPos.z += this.playerVel.z * dt;
    // Keep player gently bounded on Z inside the workshop corridor
    this.playerPos.z = THREE.MathUtils.clamp(this.playerPos.z, -5.8, 5.8);
    this.playerPos.y += this.playerVel.y * dt;

    this.grounded = false;
    this.resolveSurfaceCollisions(prevY, dt);

    if (this.grounded && !wasGrounded && this.playerVel.y <= 0) {
      this.landingSquash = 0.85;
      this.audio.playLand();
      this.emitSteamBurst(this.playerPos.x, this.playerPos.y + 0.1, this.playerPos.z, 4, 1.2, 0.9);
    }

    // Steam Vents launch check
    if (this.steamCooldown <= 0) {
      for (const vent of this.steamVents) {
        const dx = this.playerPos.x - vent.x;
        const dz = this.playerPos.z - vent.z;
        const dy = this.playerPos.y - vent.y;
        if (dx * dx + dz * dz < (vent.radius + 0.32) ** 2 && dy >= -0.35 && dy <= 1.25) {
          this.playerVel.y = vent.boostVelocity;
          this.grounded = false;
          this.doubleJumpReady = true;
          this.steamCooldown = 0.35;
          this.cameraShake = 0.35;
          this.audio.playSteamBoost();
          this.emitSteamBurst(vent.x, vent.y + 0.4, vent.z, 12, 2.0, 5.2);
          break;
        }
      }
    }

    // Wrench swing hitbox & enemy interactions
    let wrenchProgress = 0;
    if (this.wrenchTimer > 0) {
      this.wrenchTimer = Math.max(0, this.wrenchTimer - dt);
      wrenchProgress = 1 - this.wrenchTimer / 0.28;
    }

    this.updateEnemies(dt, wrenchProgress > 0.12 && wrenchProgress < 0.88);
    this.checkCollectibles();
    this.checkCheckpoints();
    this.checkGoalGate();

    // Fall below catwalks recovery
    if (this.playerPos.y < this.currentLevel.killY) {
      this.applyPlayerDamage(true);
    }

    // Sync robot transform & animations
    this.robot.root.position.copy(this.playerPos);
    this.robot.root.rotation.y = this.playerYaw;
    this.robot.updateAnimation({
      time: this.simTime,
      speedRatio: Math.min(1, horizSpeed / MOVE_SPEED),
      grounded: this.grounded,
      velY: this.playerVel.y,
      doubleJumpSpin: this.doubleJumpSpin,
      wrenchSwingProgress: wrenchProgress,
      victoryMode: false,
      titleWaveMode: false,
      hurtFlash: this.hurtInvulnTimer > 0,
      landingSquash: this.landingSquash,
    });

    this.updateContactShadow();
    this.emitRobotExhaust(dt, horizSpeed > 1 ? 0.22 : 0.65);
    this.updateCamera(dt);

    // Sync HUD at ~10Hz for crisp timer without React jank
    this.hudSyncTimer += dt;
    if (this.hudSyncTimer >= 0.1) {
      this.hudSyncTimer = 0;
      this.pushHudSnapshot();
    }
  }

  private resolveSurfaceCollisions(prevY: number, dt: number): void {
    const px = this.playerPos.x;
    const pz = this.playerPos.z;
    const py = this.playerPos.y;
    const pad = PLAYER_RADIUS * 0.72;

    // 1. Static rectangular platforms
    for (const p of this.staticPlatforms) {
      const topY = p.y + p.h / 2;
      const bottomY = p.y - p.h / 2;
      const halfW = p.w / 2 + pad;
      const halfD = p.d / 2 + pad;

      if (Math.abs(px - p.x) <= halfW && Math.abs(pz - p.z) <= halfD) {
        if (this.playerVel.y <= 0 && prevY >= topY - 0.35 && py <= topY + 0.08) {
          this.playerPos.y = topY;
          this.playerVel.y = 0;
          this.grounded = true;
          return;
        }
        // Head bump underneath
        if (this.playerVel.y > 0 && prevY + PLAYER_HEIGHT <= bottomY + 0.25 && py + PLAYER_HEIGHT >= bottomY) {
          this.playerPos.y = bottomY - PLAYER_HEIGHT;
          this.playerVel.y = -1;
        }
      }
    }

    // 2. Moving piston lifts & shuttles (carries robot along!)
    for (const mp of this.movingPlatforms) {
      const topY = mp.pos.y + mp.spec.h / 2;
      const halfW = mp.spec.w / 2 + pad;
      const halfD = mp.spec.d / 2 + pad;

      if (Math.abs(px - mp.pos.x) <= halfW && Math.abs(pz - mp.pos.z) <= halfD) {
        if (this.playerVel.y <= 1.2 && prevY >= topY - 0.45 && py <= topY + 0.22) {
          this.playerPos.x += mp.delta.x;
          this.playerPos.z += mp.delta.z;
          this.playerPos.y = topY;
          this.playerVel.y = 0;
          this.grounded = true;
          return;
        }
      }
    }

    // 3. Spinning walkable cogwheel platforms (rotates robot gently with gear!)
    for (const sg of this.spinningGears) {
      const topY = sg.spec.y + sg.spec.thickness / 2;
      const dx = px - sg.spec.x;
      const dz = pz - sg.spec.z;
      const distSq = dx * dx + dz * dz;
      const walkableR = sg.spec.radius + pad * 0.45;

      if (distSq <= walkableR * walkableR) {
        if (this.playerVel.y <= 0 && prevY >= topY - 0.35 && py <= topY + 0.1) {
          this.playerPos.y = topY;
          this.playerVel.y = 0;
          this.grounded = true;

          // Gently carry player around the gear's rotation axis
          const rotDelta = sg.spec.angularSpeed * dt * 0.65;
          const cosR = Math.cos(-rotDelta);
          const sinR = Math.sin(-rotDelta);
          const rx = dx * cosR - dz * sinR;
          const rz = dx * sinR + dz * cosR;
          this.playerPos.x = sg.spec.x + rx;
          this.playerPos.z = sg.spec.z + rz;
          return;
        }
      }
    }
  }

  private updateContactShadow(): void {
    const px = this.playerPos.x;
    const pz = this.playerPos.z;
    const py = this.playerPos.y;
    let bestY = -999;

    for (const p of this.staticPlatforms) {
      const topY = p.y + p.h / 2;
      if (
        topY <= py + 0.15 &&
        Math.abs(px - p.x) <= p.w / 2 + 0.3 &&
        Math.abs(pz - p.z) <= p.d / 2 + 0.3 &&
        topY > bestY
      ) {
        bestY = topY;
      }
    }

    for (const mp of this.movingPlatforms) {
      const topY = mp.pos.y + mp.spec.h / 2;
      if (
        topY <= py + 0.15 &&
        Math.abs(px - mp.pos.x) <= mp.spec.w / 2 + 0.3 &&
        Math.abs(pz - mp.pos.z) <= mp.spec.d / 2 + 0.3 &&
        topY > bestY
      ) {
        bestY = topY;
      }
    }

    for (const sg of this.spinningGears) {
      const topY = sg.spec.y + sg.spec.thickness / 2;
      const dist = Math.hypot(px - sg.spec.x, pz - sg.spec.z);
      if (topY <= py + 0.15 && dist <= sg.spec.radius + 0.25 && topY > bestY) {
        bestY = topY;
      }
    }

    if (bestY > -500) {
      const heightAbove = Math.max(0, py - bestY);
      const scale = Math.max(0.35, 1.0 - heightAbove * 0.11);
      this.contactShadow.visible = true;
      this.contactShadow.position.set(px, bestY + 0.025, pz);
      this.contactShadow.scale.setScalar(scale);
      (this.contactShadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0.12, 0.55 - heightAbove * 0.075);
    } else {
      this.contactShadow.visible = false;
    }
  }

  private updateEnemies(dt: number, wrenchActive: boolean): void {
    const forwardX = Math.sin(this.playerYaw);
    const forwardZ = Math.cos(this.playerYaw);

    for (const e of this.enemies) {
      if (!e.alive) {
        if (e.defeatTimer > 0) {
          e.defeatTimer -= dt;
          e.rig.group.scale.setScalar(Math.max(0.01, e.defeatTimer / 0.28));
          e.rig.group.rotation.y += dt * 16;
          e.rig.group.position.y += dt * 3.5;
          if (e.defeatTimer <= 0) {
            e.rig.group.visible = false;
          }
        }
        continue;
      }

      // Patrol ping-pong movement
      const dist = Math.max(0.1, e.start.distanceTo(e.end));
      const cycle = ((this.simTime * e.speed) / dist + e.phase) % 2;
      const t = cycle <= 1 ? cycle : 2 - cycle;
      const dir = cycle <= 1 ? 1 : -1;

      e.pos.lerpVectors(e.start, e.end, t);
      e.rig.group.position.copy(e.pos);
      e.rig.windupKey.rotation.y += dt * 5.2;
      e.rig.bodyMesh.position.y = Math.abs(Math.sin(this.simTime * 8.5)) * 0.05;

      // Face patrol direction
      _vA.subVectors(e.end, e.start).multiplyScalar(dir);
      if (_vA.lengthSq() > 0.001) {
        e.rig.group.rotation.y = Math.atan2(_vA.x, _vA.z);
      }

      // Distance check against Cogsworth
      const dx = e.pos.x - this.playerPos.x;
      const dz = e.pos.z - this.playerPos.z;
      const horizDist = Math.hypot(dx, dz);
      const dy = this.playerPos.y - e.pos.y;

      // 1. Wrench swing bash check!
      if (wrenchActive && horizDist < 2.35 && Math.abs(dy) < 1.35) {
        const dot = (dx * forwardX + dz * forwardZ) / Math.max(0.01, horizDist);
        if (dot > -0.25 || horizDist < 1.1) {
          this.defeatEnemy(e);
          continue;
        }
      }

      // 2. Contact check: Stomp from above vs Take damage
      const hitRadius = e.rig.radius + PLAYER_RADIUS;
      if (horizDist < hitRadius && dy > -0.55 && dy < e.rig.height + 0.35) {
        const isStomping = this.playerVel.y < -0.5 && dy > e.rig.height * 0.42;
        if (isStomping) {
          this.playerVel.y = 10.6;
          this.doubleJumpReady = true;
          this.defeatEnemy(e);
        } else if (this.hurtInvulnTimer <= 0) {
          // Knockback away from enemy
          const nx = -dx / Math.max(0.1, horizDist);
          const nz = -dz / Math.max(0.1, horizDist);
          this.playerVel.x = nx * 6.5;
          this.playerVel.z = nz * 6.5;
          this.playerVel.y = 6.2;
          this.applyPlayerDamage(false);
        }
      }
    }
  }

  private defeatEnemy(e: ActiveEnemy): void {
    e.alive = false;
    e.defeatTimer = 0.28;
    this.enemiesDefeated += 1;
    this.score += e.rig.type === 'boilerBot' ? 200 : 150;
    this.cameraShake = 0.45;
    this.audio.playWrenchHit();
    this.emitSparkBurst(e.pos.x, e.pos.y + 0.7, e.pos.z, 12);
    this.emitSteamBurst(e.pos.x, e.pos.y + 0.6, e.pos.z, 6, 1.5, 2.2);
    this.pushHudSnapshot();
  }

  private applyPlayerDamage(fellOut: boolean): void {
    this.health -= 1;
    this.hurtInvulnTimer = 1.6;
    this.cameraShake = 0.6;
    this.audio.playHurt();

    if (this.health <= 0) {
      this.health = 0;
      this.phase = 'gameOver';
      this.pushHudSnapshot();
      return;
    }

    if (fellOut) {
      this.playerPos.copy(this.respawnPos);
      this.playerPos.y += 0.6;
      this.playerVel.set(0, 0, 0);
      this.emitSteamBurst(this.playerPos.x, this.playerPos.y + 0.4, this.playerPos.z, 10, 1.8, 2.0);
    }
    this.pushHudSnapshot();
  }

  private checkCollectibles(): void {
    for (const c of this.collectibles) {
      if (c.collected) continue;
      const dx = this.playerPos.x - c.basePos.x;
      const dy = this.playerPos.y + 0.9 - c.basePos.y;
      const dz = this.playerPos.z - c.basePos.z;
      if (dx * dx + dy * dy + dz * dz < 1.25 * 1.25) {
        c.collected = true;
        c.group.visible = false;
        this.gearsCollected += 1;
        this.score += c.value;
        this.gearStreak += 1;
        this.gearStreakTimer = 2.4;
        this.audio.playGearCollect(this.gearStreak);
        this.emitSparkBurst(c.basePos.x, c.basePos.y, c.basePos.z, 9);
        this.pushHudSnapshot();
      }
    }
  }

  private checkCheckpoints(): void {
    for (const cp of this.checkpoints) {
      if (cp.rig.activated) continue;
      const dx = this.playerPos.x - cp.spec.x;
      const dy = this.playerPos.y - cp.spec.y;
      const dz = this.playerPos.z - cp.spec.z;
      if (dx * dx + dz * dz < 1.9 * 1.9 && Math.abs(dy) < 2.2) {
        cp.rig.activated = true;
        cp.rig.lantern.material = this.mats.checkpointOn;
        this.respawnPos.set(cp.spec.x, cp.spec.y + 0.2, cp.spec.z + 1.0);
        this.checkpointReached = true;
        this.score += 250;
        this.bannerText = 'Checkpoint Activated';
        this.bannerTimer = 2.2;
        this.audio.playCheckpoint();
        this.emitSparkBurst(cp.spec.x + 0.45, cp.spec.y + 2.0, cp.spec.z, 12);
        this.pushHudSnapshot();
      }
    }
  }

  private checkGoalGate(): void {
    const g = this.currentLevel.goal;
    const dx = this.playerPos.x - g.x;
    const dy = this.playerPos.y - g.y;
    const dz = this.playerPos.z - g.z;
    if (dx * dx + dz * dz < 2.1 * 2.1 && Math.abs(dy) < 2.5) {
      const isFinalLevel = this.currentLevel.id === TOTAL_LEVELS;
      const timeBonus = Math.max(0, Math.round((120 - this.elapsedLevelTime) * 10));
      const healthBonus = this.health * 150;
      this.score += 500 + timeBonus + healthBonus;
      this.phase = isFinalLevel ? 'gameComplete' : 'levelComplete';
      this.playerVel.set(0, 0, 0);
      this.audio.playLevelClear();
      this.emitSparkBurst(g.x, g.y + 1.8, g.z, 22);
      this.emitSteamBurst(g.x, g.y + 1.2, g.z, 12, 2.6, 3.8);

      this.pushHudSnapshot();
      this.callbacks.onLevelCompleted({
        levelId: this.currentLevel.id,
        score: this.score,
        timeSeconds: this.elapsedLevelTime,
        gearsCollected: this.gearsCollected,
        gearsTotal: this.collectibles.length,
        isFinalLevel,
      });
    }
  }

  private emitRobotExhaust(dt: number, interval: number): void {
    this.exhaustEmitTimer -= dt;
    if (this.exhaustEmitTimer <= 0) {
      this.exhaustEmitTimer = interval;
      this.robot.exhaustTip.getWorldPosition(_exhaustWorld);
      this.spawnParticle(
        'steam',
        _exhaustWorld.x,
        _exhaustWorld.y,
        _exhaustWorld.z,
        (Math.random() - 0.5) * 0.35,
        1.15 + Math.random() * 0.45,
        (Math.random() - 0.5) * 0.35,
        0.75,
        0.14,
        0.48,
      );
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      if (!p.active) continue;
      p.age += dt;
      if (p.age >= p.maxAge) {
        p.active = false;
        p.sprite.visible = false;
        continue;
      }
      const u = p.age / p.maxAge;
      if (p.kind === 'spark') {
        p.vel.y -= 9.5 * dt;
      } else {
        p.vel.multiplyScalar(1 - dt * 1.4);
      }
      p.sprite.position.addScaledVector(p.vel, dt);
      const scale = THREE.MathUtils.lerp(p.startScale, p.endScale, u);
      p.sprite.scale.setScalar(scale);
      p.sprite.material.opacity = (1 - u) * (p.kind === 'steam' ? 0.62 : 0.95);
    }
  }

  private updateCamera(dt: number): void {
    const aspect = this.camera.aspect;
    const isPortrait = aspect < 0.88;

    if (this.phase === 'title') {
      const orbitX = Math.sin(this.simTime * 0.35) * 0.65;
      _camTargetPos.set(
        this.playerPos.x + (isPortrait ? 0.2 : 1.35) + orbitX,
        this.playerPos.y + (isPortrait ? 2.45 : 2.05),
        this.playerPos.z + (isPortrait ? 7.2 : 5.2),
      );
      _camTargetLook.set(
        this.playerPos.x + (isPortrait ? 0 : 0.65),
        this.playerPos.y + (isPortrait ? 1.55 : 1.15),
        this.playerPos.z,
      );
    } else if (this.phase === 'levelComplete' || this.phase === 'gameComplete') {
      _camTargetPos.set(this.playerPos.x - 1.2, this.playerPos.y + 2.6, this.playerPos.z + 6.4);
      _camTargetLook.set(this.playerPos.x, this.playerPos.y + 1.15, this.playerPos.z);
    } else {
      const distZ = isPortrait ? 14.2 : aspect < 1.35 ? 12.2 : 11.0;
      const heightY = isPortrait ? 5.6 : 4.85;
      const leadX = isPortrait ? 1.6 : 2.4;
      _camTargetPos.set(
        this.playerPos.x + leadX * 0.45,
        this.playerPos.y + heightY,
        this.playerPos.z * 0.45 + distZ,
      );
      _camTargetLook.set(this.playerPos.x + leadX, this.playerPos.y + 1.35, this.playerPos.z * 0.55);
    }

    this.cameraCurrentPos.x = THREE.MathUtils.damp(this.cameraCurrentPos.x, _camTargetPos.x, 5.2, dt);
    this.cameraCurrentPos.y = THREE.MathUtils.damp(this.cameraCurrentPos.y, _camTargetPos.y, 4.4, dt);
    this.cameraCurrentPos.z = THREE.MathUtils.damp(this.cameraCurrentPos.z, _camTargetPos.z, 5.2, dt);

    this.cameraCurrentLook.x = THREE.MathUtils.damp(this.cameraCurrentLook.x, _camTargetLook.x, 6.8, dt);
    this.cameraCurrentLook.y = THREE.MathUtils.damp(this.cameraCurrentLook.y, _camTargetLook.y, 5.8, dt);
    this.cameraCurrentLook.z = THREE.MathUtils.damp(this.cameraCurrentLook.z, _camTargetLook.z, 6.8, dt);

    this.camera.position.copy(this.cameraCurrentPos);
    if (this.cameraShake > 0.01) {
      const amp = this.cameraShake * 0.24;
      this.camera.position.x += (Math.random() - 0.5) * amp;
      this.camera.position.y += (Math.random() - 0.5) * amp;
    }
    this.camera.lookAt(this.cameraCurrentLook);

    // Keep shadow frustum tightly centered around Cogsworth
    this.keyLight.position.set(this.playerPos.x + 10, this.playerPos.y + 18, this.playerPos.z + 12);
    this.keyLight.target.position.set(this.playerPos.x, this.playerPos.y, this.playerPos.z);
    this.keyLight.target.updateMatrixWorld();
  }

  private pushHudSnapshot(): void {
    this.callbacks.onHudUpdate({
      phase: this.phase,
      levelId: this.currentLevel.id,
      levelName: this.currentLevel.name,
      levelSubtitle: this.currentLevel.subtitle,
      gearsCollected: this.gearsCollected,
      gearsTotal: this.collectibles.length,
      score: this.score,
      health: this.health,
      maxHealth: MAX_HEALTH,
      elapsedSeconds: this.elapsedLevelTime,
      checkpointReached: this.checkpointReached,
      bannerText: this.bannerText,
      enemiesDefeated: this.enemiesDefeated,
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private loop = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastPerfTime) / 1000;
    this.lastPerfTime = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.stepSimulation(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.loop);
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.clearLevelObjects();
    this.robot.root.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        (obj as THREE.Mesh).geometry.dispose();
      }
    });
    this.contactShadow.geometry.dispose();
    this.envTexture.dispose();
    this.mats.dispose();
    this.audio.dispose();
    this.renderer.dispose();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
