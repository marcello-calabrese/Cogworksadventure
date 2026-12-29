import * as THREE from 'three';

/**
 * Procedural PBR textures and steampunk material palette matching
 * the bright sunlit clockwork workshop aesthetic and hero robot artwork.
 */
export class SteampunkMaterialLibrary {
  public readonly textures: THREE.Texture[] = [];
  public readonly materials: THREE.Material[] = [];

  // Robot Hero Materials
  public readonly redPaintedMetal: THREE.MeshPhysicalMaterial;
  public readonly blueOverallsMetal: THREE.MeshPhysicalMaterial;
  public readonly brassPolished: THREE.MeshStandardMaterial;
  public readonly brassWeathered: THREE.MeshStandardMaterial;
  public readonly copperPolished: THREE.MeshStandardMaterial;
  public readonly whiteGlove: THREE.MeshStandardMaterial;
  public readonly brownBoot: THREE.MeshStandardMaterial;
  public readonly darkIron: THREE.MeshStandardMaterial;
  public readonly mustacheGrille: THREE.MeshStandardMaterial;
  public readonly cyanEyeGlow: THREE.MeshStandardMaterial;
  public readonly cyanIrisRing: THREE.MeshStandardMaterial;
  public readonly yellowTrim: THREE.MeshStandardMaterial;
  public readonly gaugeFace: THREE.MeshStandardMaterial;

  // Workshop Environment Materials
  public readonly diamondDeck: THREE.MeshStandardMaterial;
  public readonly brassBridge: THREE.MeshStandardMaterial;
  public readonly steelCrate: THREE.MeshStandardMaterial;
  public readonly tealPipe: THREE.MeshStandardMaterial;
  public readonly redPipe: THREE.MeshStandardMaterial;
  public readonly warmWall: THREE.MeshStandardMaterial;
  public readonly windowLight: THREE.MeshStandardMaterial;
  public readonly lampGlow: THREE.MeshStandardMaterial;
  public readonly clockFace: THREE.MeshStandardMaterial;
  public readonly steamGrate: THREE.MeshStandardMaterial;
  public readonly goalArchGlow: THREE.MeshStandardMaterial;

  // Enemy & Effects Materials
  public readonly enemyShell: THREE.MeshStandardMaterial;
  public readonly enemyAccent: THREE.MeshStandardMaterial;
  public readonly enemyEyeGlow: THREE.MeshStandardMaterial;
  public readonly gearCollectible: THREE.MeshStandardMaterial;
  public readonly checkpointOff: THREE.MeshStandardMaterial;
  public readonly checkpointOn: THREE.MeshStandardMaterial;
  public readonly contactShadow: THREE.MeshBasicMaterial;
  public readonly steamParticle: THREE.SpriteMaterial;
  public readonly sparkParticle: THREE.SpriteMaterial;

  // Scenario World Materials (20 Scenarios)
  public readonly sandDeck: THREE.MeshStandardMaterial;
  public readonly oceanWater: THREE.MeshStandardMaterial;
  public readonly woodPlank: THREE.MeshStandardMaterial;
  public readonly palmLeaf: THREE.MeshStandardMaterial;
  public readonly toyChecker: THREE.MeshStandardMaterial;
  public readonly toyRed: THREE.MeshStandardMaterial;
  public readonly toyBlue: THREE.MeshStandardMaterial;
  public readonly toyYellow: THREE.MeshStandardMaterial;
  public readonly toyGreen: THREE.MeshStandardMaterial;
  public readonly toyCream: THREE.MeshStandardMaterial;
  public readonly scifiDeck: THREE.MeshStandardMaterial;
  public readonly scifiHull: THREE.MeshStandardMaterial;
  public readonly scifiGlowCyan: THREE.MeshStandardMaterial;
  public readonly scifiGlowMagenta: THREE.MeshStandardMaterial;
  public readonly jungleStone: THREE.MeshStandardMaterial;
  public readonly jungleGrass: THREE.MeshStandardMaterial;
  public readonly snowSurface: THREE.MeshStandardMaterial;
  public readonly glacierIce: THREE.MeshStandardMaterial;
  public readonly pineFoliage: THREE.MeshStandardMaterial;
  public readonly templeRed: THREE.MeshStandardMaterial;
  public readonly templeGold: THREE.MeshStandardMaterial;
  public readonly templeStone: THREE.MeshStandardMaterial;
  public readonly tokyoAsphalt: THREE.MeshStandardMaterial;
  public readonly neonPink: THREE.MeshStandardMaterial;
  public readonly neonLime: THREE.MeshStandardMaterial;
  public readonly parisLimestone: THREE.MeshStandardMaterial;
  public readonly parisCobble: THREE.MeshStandardMaterial;
  public readonly racingTrack: THREE.MeshStandardMaterial;
  public readonly racingCurb: THREE.MeshStandardMaterial;
  public readonly arcadeGrid: THREE.MeshStandardMaterial;
  public readonly coralPink: THREE.MeshStandardMaterial;
  public readonly desertSandstone: THREE.MeshStandardMaterial;
  public readonly canyonRock: THREE.MeshStandardMaterial;
  public readonly candyFrosting: THREE.MeshStandardMaterial;
  public readonly candyStripe: THREE.MeshStandardMaterial;
  public readonly cloudMarble: THREE.MeshStandardMaterial;
  public readonly darkBuilding: THREE.MeshStandardMaterial;
  public readonly sakuraPink: THREE.MeshStandardMaterial;

  constructor(maxAnisotropy: number) {
    const diamondColor = this.createDiamondPlateTexture(false, maxAnisotropy);
    const diamondBump = this.createDiamondPlateTexture(true, maxAnisotropy);
    const rivetBump = this.createRivetBumpTexture(maxAnisotropy);
    const mustacheMap = this.createMustacheGrilleTexture(maxAnisotropy);
    const gaugeMap = this.createGaugeDialTexture(maxAnisotropy);
    const clockMap = this.createClockFaceTexture(maxAnisotropy);
    const wallMap = this.createWorkshopWallTexture(maxAnisotropy);
    const grateMap = this.createSteamGrateTexture(maxAnisotropy);
    const shadowMap = this.createContactShadowTexture();
    const steamMap = this.createRadialPuffTexture('rgba(255,250,242,0.85)', 'rgba(255,250,242,0)');
    const sparkMap = this.createRadialPuffTexture('rgba(255,220,110,1)', 'rgba(255,140,20,0)');

    // Robot Hero Materials (contrasting roughness/metalness per adjacent part)
    this.redPaintedMetal = this.reg(
      new THREE.MeshPhysicalMaterial({
        color: 0xc93528,
        metalness: 0.34,
        roughness: 0.28,
        clearcoat: 0.65,
        clearcoatRoughness: 0.2,
        bumpMap: rivetBump,
        bumpScale: 0.012,
      }),
    );

    this.blueOverallsMetal = this.reg(
      new THREE.MeshPhysicalMaterial({
        color: 0x2c5c9e,
        metalness: 0.28,
        roughness: 0.48,
        clearcoat: 0.25,
        clearcoatRoughness: 0.42,
        bumpMap: rivetBump,
        bumpScale: 0.015,
      }),
    );

    this.brassPolished = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xe0aa46,
        metalness: 0.88,
        roughness: 0.22,
      }),
    );

    this.brassWeathered = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xb68236,
        metalness: 0.8,
        roughness: 0.38,
      }),
    );

    this.copperPolished = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xd07746,
        metalness: 0.84,
        roughness: 0.25,
      }),
    );

    this.whiteGlove = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xeeebe4,
        metalness: 0.16,
        roughness: 0.34,
      }),
    );

    this.brownBoot = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x623b24,
        metalness: 0.14,
        roughness: 0.68,
      }),
    );

    this.darkIron = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x343940,
        metalness: 0.78,
        roughness: 0.44,
      }),
    );

    this.mustacheGrille = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x4b5159,
        map: mustacheMap,
        metalness: 0.72,
        roughness: 0.46,
      }),
    );

    this.cyanEyeGlow = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x7ce8ff,
        emissive: 0x22c6f8,
        emissiveIntensity: 1.55,
        roughness: 0.12,
        metalness: 0.1,
      }),
    );

    this.cyanIrisRing = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x0c4a6e,
        emissive: 0x0284c7,
        emissiveIntensity: 0.45,
        roughness: 0.2,
        metalness: 0.4,
      }),
    );

    this.yellowTrim = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xf4cc4c,
        emissive: 0xb87c10,
        emissiveIntensity: 0.25,
        roughness: 0.32,
        metalness: 0.35,
      }),
    );

    this.gaugeFace = this.reg(
      new THREE.MeshStandardMaterial({
        map: gaugeMap,
        roughness: 0.25,
        metalness: 0.1,
      }),
    );

    // Workshop World Materials
    this.diamondDeck = this.reg(
      new THREE.MeshStandardMaterial({
        map: diamondColor,
        bumpMap: diamondBump,
        bumpScale: 0.045,
        metalness: 0.62,
        roughness: 0.42,
      }),
    );

    this.brassBridge = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xc99648,
        bumpMap: diamondBump,
        bumpScale: 0.035,
        metalness: 0.74,
        roughness: 0.34,
      }),
    );

    this.steelCrate = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xb97b45,
        bumpMap: rivetBump,
        bumpScale: 0.025,
        metalness: 0.45,
        roughness: 0.56,
      }),
    );

    this.tealPipe = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x3b7f86,
        metalness: 0.52,
        roughness: 0.36,
      }),
    );

    this.redPipe = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xb64336,
        metalness: 0.48,
        roughness: 0.4,
      }),
    );

    this.warmWall = this.reg(
      new THREE.MeshStandardMaterial({
        map: wallMap,
        roughness: 0.84,
        metalness: 0.06,
      }),
    );

    this.windowLight = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xfff8e4,
        emissive: 0xffe4ad,
        emissiveIntensity: 1.35,
        roughness: 0.2,
        metalness: 0,
      }),
    );

    this.lampGlow = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xfff1c9,
        emissive: 0xffb845,
        emissiveIntensity: 1.9,
        roughness: 0.15,
        metalness: 0,
      }),
    );

    this.clockFace = this.reg(
      new THREE.MeshStandardMaterial({
        map: clockMap,
        roughness: 0.38,
        metalness: 0.1,
      }),
    );

    this.steamGrate = this.reg(
      new THREE.MeshStandardMaterial({
        map: grateMap,
        metalness: 0.72,
        roughness: 0.38,
      }),
    );

    this.goalArchGlow = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x7ef2c2,
        emissive: 0x10b981,
        emissiveIntensity: 1.3,
        roughness: 0.2,
        metalness: 0.15,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      }),
    );

    // Enemy & Collectible Materials
    this.enemyShell = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x45354c,
        metalness: 0.62,
        roughness: 0.34,
      }),
    );

    this.enemyAccent = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xd9483b,
        metalness: 0.48,
        roughness: 0.36,
      }),
    );

    this.enemyEyeGlow = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xffc857,
        emissive: 0xff7b1c,
        emissiveIntensity: 1.7,
        roughness: 0.2,
      }),
    );

    this.gearCollectible = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xffd15c,
        emissive: 0xaa6408,
        emissiveIntensity: 0.42,
        metalness: 0.9,
        roughness: 0.18,
      }),
    );

    this.checkpointOff = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x8f8578,
        metalness: 0.72,
        roughness: 0.4,
      }),
    );

    this.checkpointOn = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x62e3ff,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.45,
        metalness: 0.25,
        roughness: 0.22,
      }),
    );

    this.contactShadow = this.reg(
      new THREE.MeshBasicMaterial({
        map: shadowMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.52,
      }),
    );

    this.steamParticle = this.reg(
      new THREE.SpriteMaterial({
        map: steamMap,
        transparent: true,
        depthWrite: false,
        opacity: 0.68,
      }),
    );

    this.sparkParticle = this.reg(
      new THREE.SpriteMaterial({
        map: sparkMap,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );

    // ========================
    // 20-SCENARIO WORLD MATERIALS
    // ========================
    const toyCheckerTex = this.createCheckerTexture('#f8efe0', '#d62828', maxAnisotropy, 3);
    const scifiTex = this.createScifiGridTexture(maxAnisotropy);
    const trackTex = this.createRacetrackTexture(maxAnisotropy);
    const curbTex = this.createStripeTexture('#e63946', '#ffffff', maxAnisotropy, 6);
    const arcadeTex = this.createArcadeGridTexture(maxAnisotropy);
    const cobbleTex = this.createCobbleTexture(maxAnisotropy);
    const candyStripeTex = this.createStripeTexture('#ff6b9d', '#fff5f7', maxAnisotropy, 4);
    const woodPlankTex = this.createWoodPlankTexture(maxAnisotropy);

    this.sandDeck = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xf4d38b, roughness: 0.9, metalness: 0.02 }),
    );
    this.oceanWater = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x16a8c6,
        emissive: 0x074b63,
        emissiveIntensity: 0.25,
        roughness: 0.18,
        metalness: 0.25,
      }),
    );
    this.woodPlank = this.reg(
      new THREE.MeshStandardMaterial({ map: woodPlankTex, roughness: 0.78, metalness: 0.05 }),
    );
    this.palmLeaf = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x2d8a47, roughness: 0.65, metalness: 0.04 }),
    );
    this.toyChecker = this.reg(
      new THREE.MeshStandardMaterial({ map: toyCheckerTex, roughness: 0.35, metalness: 0.12 }),
    );
    this.toyRed = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xd92626, roughness: 0.28, metalness: 0.1 }),
    );
    this.toyBlue = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.28, metalness: 0.1 }),
    );
    this.toyYellow = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.3, metalness: 0.1 }),
    );
    this.toyGreen = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.3, metalness: 0.1 }),
    );
    this.toyCream = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xfff3dc, roughness: 0.55, metalness: 0.04 }),
    );
    this.scifiDeck = this.reg(
      new THREE.MeshStandardMaterial({ map: scifiTex, roughness: 0.32, metalness: 0.76 }),
    );
    this.scifiHull = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x2a3548, roughness: 0.36, metalness: 0.82 }),
    );
    this.scifiGlowCyan = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x0ea5e9,
        emissiveIntensity: 1.5,
        roughness: 0.15,
      }),
    );
    this.scifiGlowMagenta = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xf472b6,
        emissive: 0xd946ef,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
    );
    this.jungleStone = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x707867, roughness: 0.88, metalness: 0.06 }),
    );
    this.jungleGrass = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x3f8f3c, roughness: 0.76, metalness: 0.02 }),
    );
    this.snowSurface = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xf3f8fc, roughness: 0.75, metalness: 0.06 }),
    );
    this.glacierIce = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x9ce3fa,
        emissive: 0x22789e,
        emissiveIntensity: 0.2,
        roughness: 0.16,
        metalness: 0.25,
      }),
    );
    this.pineFoliage = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x1f5c43, roughness: 0.78, metalness: 0.02 }),
    );
    this.templeRed = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xb92323, roughness: 0.38, metalness: 0.16 }),
    );
    this.templeGold = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.24, metalness: 0.85 }),
    );
    this.templeStone = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x9e9589, roughness: 0.82, metalness: 0.08 }),
    );
    this.tokyoAsphalt = this.reg(
      new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.65, metalness: 0.12 }),
    );
    this.neonPink = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0xff6b9d,
        emissive: 0xec4899,
        emissiveIntensity: 1.5,
        roughness: 0.18,
      }),
    );
    this.neonLime = this.reg(
      new THREE.MeshStandardMaterial({
        color: 0x86efac,
        emissive: 0x22c55e,
        emissiveIntensity: 1.35,
        roughness: 0.2,
      }),
    );
    this.parisLimestone = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xe9dec8, roughness: 0.76, metalness: 0.05 }),
    );
    this.parisCobble = this.reg(
      new THREE.MeshStandardMaterial({ map: cobbleTex, roughness: 0.8, metalness: 0.08 }),
    );
    this.racingTrack = this.reg(
      new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.58, metalness: 0.14 }),
    );
    this.racingCurb = this.reg(
      new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.45, metalness: 0.1 }),
    );
    this.arcadeGrid = this.reg(
      new THREE.MeshStandardMaterial({
        map: arcadeTex,
        emissive: 0x1e1b4b,
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.45,
      }),
    );
    this.coralPink = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xf4726c, roughness: 0.62, metalness: 0.05 }),
    );
    this.desertSandstone = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xdcb476, roughness: 0.86, metalness: 0.04 }),
    );
    this.canyonRock = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xb95a38, roughness: 0.88, metalness: 0.05 }),
    );
    this.candyFrosting = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xffd1e3, roughness: 0.42, metalness: 0.05 }),
    );
    this.candyStripe = this.reg(
      new THREE.MeshStandardMaterial({ map: candyStripeTex, roughness: 0.34, metalness: 0.08 }),
    );
    this.cloudMarble = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xf6f3ee, roughness: 0.32, metalness: 0.12 }),
    );
    this.darkBuilding = this.reg(
      new THREE.MeshStandardMaterial({ color: 0x262d3d, roughness: 0.52, metalness: 0.36 }),
    );
    this.sakuraPink = this.reg(
      new THREE.MeshStandardMaterial({ color: 0xffb7d5, roughness: 0.65, metalness: 0.02 }),
    );
  }

  private reg<T extends THREE.Material>(mat: T): T {
    this.materials.push(mat);
    return mat;
  }

  private regTex(tex: THREE.CanvasTexture, isColor: boolean, maxAnisotropy: number): THREE.CanvasTexture {
    tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.anisotropy = Math.min(maxAnisotropy, 8);
    tex.needsUpdate = true;
    this.textures.push(tex);
    return tex;
  }

  private createDiamondPlateTexture(isBump: boolean, maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = isBump ? '#505050' : '#858d94';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle steel panel seams
    ctx.strokeStyle = isBump ? '#222222' : '#596068';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, 252, 252);

    // Raised diamond tread pattern
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const alt = ((x + y) / step) % 2 === 0;
        ctx.save();
        ctx.translate(x + step / 2, y + step / 2);
        ctx.rotate(alt ? Math.PI / 4 : -Math.PI / 4);
        ctx.fillStyle = isBump ? '#d4d4d4' : '#a4acb3';
        ctx.beginPath();
        ctx.ellipse(0, 0, 9, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Corner rivets
    const rivets = [
      [14, 14],
      [242, 14],
      [14, 242],
      [242, 242],
      [128, 14],
      [128, 242],
      [14, 128],
      [242, 128],
    ];
    for (const [rx, ry] of rivets) {
      ctx.fillStyle = isBump ? '#ffffff' : '#c69e54';
      ctx.beginPath();
      ctx.arc(rx, ry, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return this.regTex(tex, !isBump, maxAnisotropy);
  }

  private createRivetBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle brushed grain
    ctx.strokeStyle = 'rgba(155,155,155,0.22)';
    for (let i = 0; i < 120; i++) {
      const y = Math.random() * 256;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();
    }

    // Seam + rivets around border
    ctx.strokeStyle = '#383838';
    ctx.lineWidth = 3;
    ctx.strokeRect(6, 6, 244, 244);

    ctx.fillStyle = '#e5e5e5';
    for (let i = 24; i <= 232; i += 52) {
      for (const [x, y] of [
        [i, 16],
        [i, 240],
        [16, i],
        [240, i],
      ]) {
        ctx.beginPath();
        ctx.arc(x, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return this.regTex(tex, false, maxAnisotropy);
  }

  private createMustacheGrilleTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#525860';
    ctx.fillRect(0, 0, 128, 128);

    ctx.fillStyle = '#15181c';
    for (let y = 6; y < 128; y += 12) {
      for (let x = 6; x < 128; x += 12) {
        const offset = (y / 12) % 2 === 0 ? 0 : 6;
        ctx.beginPath();
        ctx.arc((x + offset) % 128, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 1.5);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createGaugeDialTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#f8ecd4';
    ctx.fillRect(0, 0, 256, 256);

    ctx.translate(128, 128);

    // Outer brass bezel ring
    ctx.strokeStyle = '#9c6e26';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(0, 0, 114, 0, Math.PI * 2);
    ctx.stroke();

    // Red steam danger arc
    ctx.strokeStyle = '#cc3428';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 90, -0.35, 0.55);
    ctx.stroke();

    // Ticks
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
      ctx.strokeStyle = '#2d241c';
      ctx.lineWidth = i % 2 === 0 ? 5 : 3;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 76, Math.sin(a) * 76);
      ctx.lineTo(Math.cos(a) * 98, Math.sin(a) * 98);
      ctx.stroke();
    }

    // Needle
    ctx.strokeStyle = '#1f1a16';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-18, 12);
    ctx.lineTo(66, -42);
    ctx.stroke();

    ctx.fillStyle = '#b47d2a';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createClockFaceTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#f6ecd7';
    ctx.fillRect(0, 0, 512, 512);

    ctx.translate(256, 256);
    ctx.strokeStyle = '#8b6327';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(0, 0, 234, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#2d241c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, 204, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = '#2a2119';
      ctx.lineWidth = i % 3 === 0 ? 12 : 6;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 164, Math.sin(a) * 164);
      ctx.lineTo(Math.cos(a) * 198, Math.sin(a) * 198);
      ctx.stroke();
    }

    // Hour and minute hands
    ctx.strokeStyle = '#221b15';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(-92, -62);
    ctx.stroke();

    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(126, -90);
    ctx.stroke();

    ctx.fillStyle = '#c48f36';
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createWorkshopWallTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#d7c3a3';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle sunlit warm workshop brick courses
    const rows = 16;
    const cols = 8;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows; r++) {
      const offset = r % 2 === 0 ? 0 : cw / 2;
      for (let c = -1; c <= cols; c++) {
        const shade = (Math.sin(r * 13.7 + c * 7.3) * 0.5 + 0.5) * 16 - 8;
        ctx.fillStyle = `rgb(${214 + shade}, ${194 + shade}, ${163 + shade})`;
        ctx.fillRect(c * cw + offset + 2, r * rh + 2, cw - 4, rh - 4);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(6, 2);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createSteamGrateTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#2d3238';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.arc(128, 128, 114, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#73d6ee';
    for (let y = 52; y <= 204; y += 26) {
      ctx.fillRect(48, y, 160, 12);
    }

    const tex = new THREE.CanvasTexture(canvas);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createContactShadowTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
    grad.addColorStop(0, 'rgba(18, 14, 10, 0.85)');
    grad.addColorStop(0.6, 'rgba(18, 14, 10, 0.35)');
    grad.addColorStop(1, 'rgba(18, 14, 10, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }

  private createRadialPuffTexture(innerColor: string, outerColor: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
    grad.addColorStop(0, innerColor);
    grad.addColorStop(0.55, innerColor);
    grad.addColorStop(1, outerColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.textures.push(tex);
    return tex;
  }

  private createCheckerTexture(
    colorA: string,
    colorB: string,
    maxAnisotropy: number,
    repeat: number,
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const size = 64;
    for (let y = 0; y < 256; y += size) {
      for (let x = 0; x < 256; x += size) {
        ctx.fillStyle = ((x / size + y / size) % 2 === 0) ? colorA : colorB;
        ctx.fillRect(x, y, size, size);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createStripeTexture(
    colorA: string,
    colorB: string,
    maxAnisotropy: number,
    repeat: number,
  ): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    const stripe = 32;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? colorA : colorB;
      ctx.fillRect(i * stripe, 0, stripe, 256);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, 1);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createScifiGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#253145';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(6, 6, 244, 244);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    for (let i = 64; i < 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createRacetrackTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#31363f';
    ctx.fillRect(0, 0, 256, 256);
    // Subtle asphalt speckle
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    for (let i = 0; i < 220; i++) {
      ctx.fillRect((i * 73) % 256, (i * 41) % 256, 3, 3);
    }
    // Crisp white lane dashes along X
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(24, 122, 86, 12);
    ctx.fillRect(148, 122, 86, 12);
    // Edge yellow/white lines
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 12, 256, 8);
    ctx.fillRect(0, 236, 256, 8);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createArcadeGridTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#181438';
    ctx.fillRect(0, 0, 256, 256);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
    }
    ctx.strokeStyle = '#ec4899';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 256; i += 64) {
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createCobbleTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#8b8479';
    ctx.fillRect(0, 0, 256, 256);
    for (let r = 0; r < 8; r++) {
      const off = r % 2 === 0 ? 0 : 16;
      for (let c = -1; c < 9; c++) {
        const shade = ((r * 7 + c * 13) % 24) - 12;
        ctx.fillStyle = `rgb(${182 + shade}, ${173 + shade}, ${158 + shade})`;
        ctx.fillRect(c * 32 + off + 2, r * 32 + 2, 28, 28);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return this.regTex(tex, true, maxAnisotropy);
  }

  private createWoodPlankTexture(maxAnisotropy: number): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#9c6638';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 32) {
      const tone = ((y / 32) % 3) * 8 - 8;
      ctx.fillStyle = `rgb(${164 + tone}, ${108 + tone}, ${60 + tone})`;
      ctx.fillRect(0, y + 2, 256, 28);
      ctx.fillStyle = '#5e3a1c';
      ctx.fillRect(0, y, 256, 2);
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return this.regTex(tex, true, maxAnisotropy);
  }

  public dispose(): void {
    this.textures.forEach((t) => t.dispose());
    this.materials.forEach((m) => m.dispose());
  }
}
