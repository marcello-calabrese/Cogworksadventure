import * as THREE from 'three';
import { SteampunkMaterialLibrary } from './materials';
import {
  CheckpointSpec,
  EnemySpec,
  LevelId,
  MovingPlatformSpec,
  ScenarioTheme,
  SpinningGearSpec,
  StaticPlatformSpec,
  SteamVentSpec,
} from './types';

function resolveThemeDeckMaterials(
  theme: ScenarioTheme,
  style: StaticPlatformSpec['style'],
  mats: SteampunkMaterialLibrary,
): { deck: THREE.Material; trim: THREE.Material; under: THREE.Material } {
  switch (theme) {
    case 'beach':
      return {
        deck: style === 'brassBridge' ? mats.woodPlank : mats.sandDeck,
        trim: mats.woodPlank,
        under: mats.brownBoot,
      };
    case 'toyshop':
      return {
        deck: style === 'brassBridge' ? mats.toyYellow : style === 'crate' ? mats.toyBlue : mats.toyChecker,
        trim: mats.toyRed,
        under: mats.toyBlue,
      };
    case 'spaceship':
      return {
        deck: style === 'crate' ? mats.scifiHull : mats.scifiDeck,
        trim: mats.scifiGlowCyan,
        under: mats.scifiHull,
      };
    case 'jungle':
      return {
        deck: style === 'brassBridge' ? mats.woodPlank : mats.jungleStone,
        trim: mats.jungleGrass,
        under: mats.brownBoot,
      };
    case 'snow':
      return {
        deck: style === 'brassBridge' ? mats.glacierIce : mats.snowSurface,
        trim: mats.glacierIce,
        under: mats.darkBuilding,
      };
    case 'kungfu':
      return {
        deck: style === 'brassBridge' ? mats.templeRed : mats.templeStone,
        trim: mats.templeGold,
        under: mats.templeRed,
      };
    case 'tokyo':
      return {
        deck: style === 'brassBridge' ? mats.scifiDeck : mats.tokyoAsphalt,
        trim: mats.neonPink,
        under: mats.darkBuilding,
      };
    case 'paris':
      return {
        deck: style === 'brassBridge' ? mats.parisLimestone : mats.parisCobble,
        trim: mats.brassPolished,
        under: mats.parisLimestone,
      };
    case 'racing':
      return {
        deck: style === 'crate' ? mats.toyRed : mats.racingTrack,
        trim: mats.racingCurb,
        under: mats.darkBuilding,
      };
    case 'arcade':
      return {
        deck: mats.arcadeGrid,
        trim: style === 'brassBridge' ? mats.neonLime : mats.neonPink,
        under: mats.darkBuilding,
      };
    case 'atlantis':
      return {
        deck: mats.cloudMarble,
        trim: mats.coralPink,
        under: mats.tealPipe,
      };
    case 'desert':
      return {
        deck: mats.desertSandstone,
        trim: mats.brassPolished,
        under: mats.canyonRock,
      };
    case 'castle':
      return {
        deck: style === 'brassBridge' ? mats.woodPlank : mats.templeStone,
        trim: mats.templeRed,
        under: mats.darkIron,
      };
    case 'canyon':
      return {
        deck: style === 'brassBridge' ? mats.woodPlank : mats.canyonRock,
        trim: mats.desertSandstone,
        under: mats.brownBoot,
      };
    case 'venice':
      return {
        deck: style === 'brassBridge' ? mats.parisLimestone : mats.parisCobble,
        trim: mats.coralPink,
        under: mats.woodPlank,
      };
    case 'candy':
      return {
        deck: style === 'brassBridge' ? mats.candyStripe : mats.candyFrosting,
        trim: mats.toyYellow,
        under: mats.coralPink,
      };
    case 'sky':
      return {
        deck: mats.cloudMarble,
        trim: mats.brassPolished,
        under: mats.glacierIce,
      };
    case 'workshop':
    default:
      return {
        deck:
          style === 'brassBridge'
            ? mats.brassBridge
            : style === 'crate'
              ? mats.steelCrate
              : mats.diamondDeck,
        trim: mats.brassPolished,
        under: mats.darkIron,
      };
  }
}

/**
 * Generates an extruded mechanical cogwheel geometry centered on origin,
 * oriented flat in XZ (rotates around Y axis) when flatOnXZ = true.
 */
export function createCogwheelGeometry(
  outerRadius: number,
  thickness: number,
  teeth: number,
  holeRadius: number,
  flatOnXZ = true,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootRadius = outerRadius * 0.84;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.46;
    const a3 = a0 + step * 0.64;

    const p0x = Math.cos(a0) * rootRadius;
    const p0y = Math.sin(a0) * rootRadius;
    const p1x = Math.cos(a1) * outerRadius;
    const p1y = Math.sin(a1) * outerRadius;
    const p2x = Math.cos(a2) * outerRadius;
    const p2y = Math.sin(a2) * outerRadius;
    const p3x = Math.cos(a3) * rootRadius;
    const p3y = Math.sin(a3) * rootRadius;

    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(p1x, p1y);
    shape.lineTo(p2x, p2y);
    shape.lineTo(p3x, p3y);
  }
  shape.closePath();

  if (holeRadius > 0.05) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, holeRadius, 0, Math.PI * 2, false);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.06, thickness * 0.18),
    bevelSize: Math.min(0.05, outerRadius * 0.025),
    bevelSegments: 2,
  });
  geo.center();
  if (flatOnXZ) {
    geo.rotateX(-Math.PI / 2);
  }
  return geo;
}

export function createStaticPlatformMesh(
  spec: StaticPlatformSpec,
  mats: SteampunkMaterialLibrary,
  theme: ScenarioTheme = 'workshop',
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, spec.y, spec.z);

  const themed = resolveThemeDeckMaterials(theme, spec.style, mats);

  // Main deck slab (centered at spec.x, spec.y, spec.z; top surface at y + h/2)
  const slab = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), themed.deck);
  slab.receiveShadow = true;
  slab.castShadow = true;
  group.add(slab);

  // Edge trim framing the top lip
  const trimThickness = 0.11;
  const trimY = spec.h / 2 - 0.04;
  const frontBackGeo = new THREE.BoxGeometry(spec.w + 0.08, trimThickness, 0.14);
  const leftRightGeo = new THREE.BoxGeometry(0.14, trimThickness, spec.d + 0.08);

  const fTrim = new THREE.Mesh(frontBackGeo, themed.trim);
  fTrim.position.set(0, trimY, spec.d / 2);
  const bTrim = new THREE.Mesh(frontBackGeo, themed.trim);
  bTrim.position.set(0, trimY, -spec.d / 2);
  const lTrim = new THREE.Mesh(leftRightGeo, themed.trim);
  lTrim.position.set(-spec.w / 2, trimY, 0);
  const rTrim = new THREE.Mesh(leftRightGeo, themed.trim);
  rTrim.position.set(spec.w / 2, trimY, 0);
  group.add(fTrim, bTrim, lTrim, rTrim);

  // Underside support beam
  const underBeam = new THREE.Mesh(
    new THREE.BoxGeometry(spec.w * 0.86, Math.min(0.45, spec.h * 0.6), spec.d * 0.82),
    themed.under,
  );
  underBeam.position.y = -spec.h / 2 - Math.min(0.22, spec.h * 0.3);
  underBeam.castShadow = true;
  group.add(underBeam);

  // Optional back safety railing
  if (spec.rails) {
    const railY = spec.h / 2 + 0.55;
    const railZ = -spec.d / 2 + 0.12;
    const topRail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.055, spec.w - 0.3, 10),
      themed.trim,
    );
    topRail.rotation.z = Math.PI / 2;
    topRail.position.set(0, railY, railZ);
    group.add(topRail);

    const postCount = Math.max(2, Math.round(spec.w / 2.6) + 1);
    for (let i = 0; i < postCount; i++) {
      const px = -spec.w / 2 + 0.25 + (i / (postCount - 1)) * (spec.w - 0.5);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.56, 10), themed.under);
      post.position.set(px, spec.h / 2 + 0.28, railZ);
      group.add(post);
    }
  }

  return group;
}

export function createMovingPlatformMesh(
  spec: MovingPlatformSpec,
  mats: SteampunkMaterialLibrary,
  theme: ScenarioTheme = 'workshop',
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.start.x, spec.start.y, spec.start.z);

  const themed = resolveThemeDeckMaterials(theme, 'brassBridge', mats);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(spec.w, spec.h, spec.d), themed.deck);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Side bumper rails
  for (const sz of [-1, 1]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(spec.w + 0.12, 0.14, 0.14), themed.trim);
    bar.position.set(0, 0, sz * (spec.d / 2));
    group.add(bar);
  }

  // Glowing corner indicator bulbs
  for (const sx of [-1, 1]) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 8),
      theme === 'spaceship' || theme === 'arcade' ? mats.scifiGlowCyan : mats.lampGlow,
    );
    bulb.position.set(sx * (spec.w / 2 - 0.18), spec.h / 2 + 0.06, spec.d / 2 - 0.15);
    group.add(bulb);
  }

  // Underside piston drum
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.65, 14), themed.under);
  drum.position.y = -spec.h / 2 - 0.32;
  group.add(drum);

  return group;
}

export function createSpinningGearPlatform(
  spec: SpinningGearSpec,
  mats: SteampunkMaterialLibrary,
  theme: ScenarioTheme = 'workshop',
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, spec.y, spec.z);

  const mat =
    theme === 'snow'
      ? mats.glacierIce
      : theme === 'arcade'
        ? mats.arcadeGrid
        : theme === 'spaceship'
          ? mats.scifiDeck
          : theme === 'candy'
            ? mats.candyStripe
            : theme === 'toyshop'
              ? mats.toyYellow
              : spec.tint === 'copper'
                ? mats.copperPolished
                : spec.tint === 'steel'
                  ? mats.diamondDeck
                  : mats.brassPolished;

  const gearGeo = createCogwheelGeometry(spec.radius, spec.thickness, spec.teeth, spec.radius * 0.24, true);
  const gearMesh = new THREE.Mesh(gearGeo, mat);
  gearMesh.castShadow = true;
  gearMesh.receiveShadow = true;
  group.add(gearMesh);

  // Center cap hub flush with top surface
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(spec.radius * 0.28, spec.radius * 0.3, spec.thickness + 0.06, 16),
    mats.darkIron,
  );
  hub.receiveShadow = true;
  group.add(hub);

  // Bolt ring on hub
  const boltRing = new THREE.Mesh(
    new THREE.TorusGeometry(spec.radius * 0.45, 0.065, 8, 20),
    theme === 'spaceship' || theme === 'arcade' ? mats.scifiGlowCyan : mats.brassWeathered,
  );
  boltRing.rotation.x = Math.PI / 2;
  boltRing.position.y = spec.thickness / 2 + 0.02;
  group.add(boltRing);

  // Axle shaft beneath gear
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 4.5, 12), mats.darkIron);
  axle.position.y = -2.3;
  group.add(axle);

  return group;
}

export function createSteamVentMesh(
  spec: SteamVentSpec,
  mats: SteampunkMaterialLibrary,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(spec.x, spec.y, spec.z);

  const housing = new THREE.Mesh(
    new THREE.CylinderGeometry(spec.radius, spec.radius * 1.12, 0.26, 20),
    mats.brassWeathered,
  );
  housing.position.y = 0.13;
  housing.receiveShadow = true;
  housing.castShadow = true;
  group.add(housing);

  const grate = new THREE.Mesh(new THREE.CylinderGeometry(spec.radius * 0.86, spec.radius * 0.86, 0.06, 18), mats.steamGrate);
  grate.position.y = 0.26;
  group.add(grate);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(spec.radius * 0.94, 0.08, 10, 20), mats.copperPolished);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.26;
  group.add(rim);

  return group;
}

export function createCollectibleGearMesh(mats: SteampunkMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  const geo = createCogwheelGeometry(0.42, 0.12, 8, 0.13, false);
  const mesh = new THREE.Mesh(geo, mats.gearCollectible);
  mesh.castShadow = true;
  group.add(mesh);
  return group;
}

export interface CheckpointRig {
  group: THREE.Group;
  lantern: THREE.Mesh;
  activated: boolean;
}

export function createCheckpointBellMesh(
  spec: CheckpointSpec,
  mats: SteampunkMaterialLibrary,
): CheckpointRig {
  const group = new THREE.Group();
  group.position.set(spec.x, spec.y, spec.z);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.22, 14), mats.darkIron);
  base.position.y = 0.11;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 2.2, 12), mats.brassPolished);
  pole.position.y = 1.2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.08), mats.brassWeathered);
  arm.position.set(0.24, 2.2, 0);

  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 14), mats.checkpointOff);
  lantern.position.set(0.46, 1.98, 0);

  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 14), mats.copperPolished);
  cap.position.set(0.46, 2.2, 0);

  group.add(base, pole, arm, lantern, cap);
  group.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  return { group, lantern, activated: false };
}

export interface GoalGateRig {
  group: THREE.Group;
  leftGear: THREE.Mesh;
  rightGear: THREE.Mesh;
  portalMesh: THREE.Mesh;
}

export function createGoalGateMesh(mats: SteampunkMaterialLibrary): GoalGateRig {
  const group = new THREE.Group();

  // Twin brass pillars
  for (const sx of [-1.45, 1.45]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 3.2, 16), mats.brassPolished);
    pillar.position.set(sx, 1.6, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), mats.lampGlow);
    lamp.position.set(sx, 3.35, 0);
    group.add(lamp);
  }

  // Arched brass lintel
  const arch = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.22, 12, 26, Math.PI), mats.copperPolished);
  arch.position.set(0, 2.8, 0);
  arch.castShadow = true;
  group.add(arch);

  // Decorative spinning gears mounted on top flanks
  const gearGeo = createCogwheelGeometry(0.58, 0.16, 10, 0.16, false);
  const leftGear = new THREE.Mesh(gearGeo, mats.brassPolished);
  leftGear.position.set(-1.55, 2.95, 0.26);
  const rightGear = new THREE.Mesh(gearGeo, mats.brassPolished);
  rightGear.position.set(1.55, 2.95, 0.26);
  group.add(leftGear, rightGear);

  // Glowing exit workshop portal shimmer
  const portalMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 3.1), mats.goalArchGlow);
  portalMesh.position.set(0, 1.65, 0);
  group.add(portalMesh);

  return { group, leftGear, rightGear, portalMesh };
}

export interface EnemyRig {
  group: THREE.Group;
  windupKey: THREE.Object3D;
  bodyMesh: THREE.Object3D;
  radius: number;
  height: number;
  type: EnemySpec['type'];
}

export function createEnemyRig(type: EnemySpec['type'], mats: SteampunkMaterialLibrary): EnemyRig {
  const group = new THREE.Group();
  const bodyMesh = new THREE.Group();
  group.add(bodyMesh);

  if (type === 'beetle') {
    // Riveted Clockwork Beetle
    const chassis = new THREE.Mesh(new THREE.SphereGeometry(0.52, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58), mats.enemyShell);
    chassis.position.y = 0.28;
    chassis.scale.set(1.05, 0.92, 1.2);
    bodyMesh.add(chassis);

    const underRim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.52, 0.22, 16), mats.brassWeathered);
    underRim.position.y = 0.2;
    bodyMesh.add(underRim);

    // Warning stripe ridge
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.95), mats.enemyAccent);
    ridge.position.y = 0.62;
    bodyMesh.add(ridge);

    // Glowing amber front eyes
    for (const sx of [-0.2, 0.2]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mats.enemyEyeGlow);
      eye.position.set(sx, 0.42, 0.5);
      bodyMesh.add(eye);
    }

    // Brass bumper horn
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 10), mats.brassPolished);
    horn.rotation.x = Math.PI / 2.2;
    horn.position.set(0, 0.34, 0.68);
    bodyMesh.add(horn);

    // Four stubby iron wheels
    for (const sx of [-0.46, 0.46]) {
      for (const sz of [-0.28, 0.28]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12), mats.darkIron);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(sx, 0.14, sz);
        bodyMesh.add(wheel);
      }
    }

    // Spinning brass wind-up key on top!
    const windupKey = new THREE.Group();
    windupKey.position.set(0, 0.78, -0.1);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.26, 10), mats.brassPolished);
    stem.position.y = 0.12;
    const loopL = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 14), mats.brassPolished);
    loopL.position.set(-0.13, 0.26, 0);
    const loopR = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 14), mats.brassPolished);
    loopR.position.set(0.13, 0.26, 0);
    windupKey.add(stem, loopL, loopR);
    bodyMesh.add(windupKey);

    bodyMesh.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
      }
    });

    return { group, windupKey, bodyMesh, radius: 0.62, height: 1.0, type };
  }

  // Boiler Bot (taller brass-banded mechanical guard)
  const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.5, 0.95, 16), mats.enemyShell);
  hull.position.y = 0.65;
  bodyMesh.add(hull);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.44, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), mats.enemyAccent);
  dome.position.y = 1.12;
  bodyMesh.add(dome);

  // Brass waist band
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.06, 10, 20), mats.brassPolished);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.65;
  bodyMesh.add(band);

  // Glowing visor slit
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.14), mats.enemyEyeGlow);
  visor.position.set(0, 0.92, 0.41);
  bodyMesh.add(visor);

  // Side piston arms
  for (const sx of [-0.56, 0.56]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.18), mats.brassWeathered);
    arm.position.set(sx, 0.68, 0.08);
    bodyMesh.add(arm);
  }

  // Tread base
  const treads = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.24, 0.84), mats.darkIron);
  treads.position.y = 0.12;
  bodyMesh.add(treads);

  // Top spinning pressure valve wheel
  const windupKey = new THREE.Group();
  windupKey.position.set(0, 1.56, 0);
  const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10), mats.brassPolished);
  const valveWheel = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.045, 8, 16), mats.redPipe);
  valveWheel.rotation.x = Math.PI / 2;
  valveWheel.position.y = 0.12;
  windupKey.add(valveStem, valveWheel);
  bodyMesh.add(windupKey);

  bodyMesh.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });

  return { group, windupKey, bodyMesh, radius: 0.66, height: 1.65, type };
}

export interface WorkshopBackdropRig {
  group: THREE.Group;
  wallGears: { mesh: THREE.Object3D; speed: number }[];
}

/**
 * Builds the bright, sunlit Victorian steampunk workshop backdrop surrounding
 * the 3D course: arched sunny factory windows, massive spinning wall cogwheels,
 * red/teal/brass overhead pipelines, glowing cage lamps, and an ornate clock.
 */
export function createWorkshopBackdrop(
  levelId: LevelId,
  mats: SteampunkMaterialLibrary,
  spanLength: number,
): WorkshopBackdropRig {
  const group = new THREE.Group();
  const wallGears: { mesh: THREE.Object3D; speed: number }[] = [];

  const backWallZ = -13.5;
  const wallWidth = spanLength + 46;
  const centerX = spanLength * 0.45;

  // Bright warm sunlit workshop rear wall
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(wallWidth, 34), mats.warmWall);
  backWall.position.set(centerX, 8, backWallZ);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Lower workshop subfloor (far below killY so there is never an empty void)
  const subFloor = new THREE.Mesh(new THREE.PlaneGeometry(wallWidth + 30, 60), mats.diamondDeck);
  subFloor.rotation.x = -Math.PI / 2;
  subFloor.position.set(centerX, -11.5, 0);
  group.add(subFloor);

  // Tall sunlit factory arched windows spaced along the rear wall
  const windowSpacing = 14;
  const startWinX = -10;
  const endWinX = spanLength + 16;

  for (let wx = startWinX; wx <= endWinX; wx += windowSpacing) {
    const winGroup = new THREE.Group();
    winGroup.position.set(wx, 11.2, backWallZ + 0.12);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 8.6), mats.windowLight);
    winGroup.add(glass);

    // Dark iron window mullions (matching the sunlit window in the user's image!)
    for (const mx of [-2.8, 0, 2.8]) {
      const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.24, 8.8, 0.28), mats.darkIron);
      vBar.position.x = mx;
      winGroup.add(vBar);
    }
    for (const my of [-4.3, -1.4, 1.4, 4.3]) {
      const hBar = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 0.28), mats.darkIron);
      hBar.position.y = my;
      winGroup.add(hBar);
    }
    group.add(winGroup);

    // Warm hanging workshop cage lamp between windows
    const lampX = wx + windowSpacing * 0.5;
    const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), mats.darkIron);
    lampCord.position.set(lampX, 11.5, backWallZ + 2.8);
    const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), mats.lampGlow);
    lampBulb.position.set(lampX, 9.7, backWallZ + 2.8);
    const lampHood = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.45, 12), mats.brassWeathered);
    lampHood.position.set(lampX, 10.1, backWallZ + 2.8);
    group.add(lampCord, lampBulb, lampHood);
  }

  // Sweeping horizontal overhead & rear steam pipelines (red, teal, brass — just like the artwork!)
  const pipeSpecs: { y: number; z: number; r: number; mat: THREE.Material }[] = [
    { y: 14.5, z: backWallZ + 1.2, r: 0.48, mat: mats.redPipe },
    { y: 12.8, z: backWallZ + 1.8, r: 0.36, mat: mats.tealPipe },
    { y: 4.2, z: backWallZ + 1.4, r: 0.42, mat: mats.brassPolished },
    { y: -1.8, z: backWallZ + 1.6, r: 0.5, mat: mats.redPipe },
    { y: 1.5, z: backWallZ + 2.1, r: 0.32, mat: mats.tealPipe },
  ];

  for (const ps of pipeSpecs) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(ps.r, ps.r, wallWidth, 12), ps.mat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(centerX, ps.y, ps.z);
    group.add(pipe);

    // Pipe flange collars along the pipe
    for (let fx = -6; fx <= spanLength + 12; fx += 9) {
      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(ps.r * 1.32, ps.r * 1.32, 0.32, 12),
        mats.brassWeathered,
      );
      collar.rotation.z = Math.PI / 2;
      collar.position.set(fx, ps.y, ps.z);
      group.add(collar);
    }
  }

  // Giant slowly rotating brass & bronze cogwheels mounted along the workshop wall
  const gearCount = Math.max(8, Math.floor(spanLength / 6.5));
  for (let i = 0; i < gearCount; i++) {
    const radius = 2.0 + ((i * 1.37) % 2.4);
    const teeth = Math.round(radius * 4.5);
    const gearGeo = createCogwheelGeometry(radius, 0.35, teeth, radius * 0.35, false);
    const gearMat = i % 3 === 0 ? mats.brassPolished : i % 3 === 1 ? mats.brassWeathered : mats.copperPolished;
    const gearMesh = new THREE.Mesh(gearGeo, gearMat);
    const gx = -4 + i * 7.2 + (levelId * 1.7) % 3;
    const gy = 2.5 + ((i * 3.1 + levelId * 2) % 9.5);
    const gz = backWallZ + 0.55 + (i % 2) * 0.55;
    gearMesh.position.set(gx, gy, gz);
    group.add(gearMesh);
    wallGears.push({ mesh: gearMesh, speed: (i % 2 === 0 ? 1 : -1) * (0.28 + (i % 3) * 0.14) });
  }

  // Grand ornate Victorian Workshop Clock Face mounted visibly on the back wall
  const clockPositions = [spanLength * 0.25, spanLength * 0.72];
  for (const cx of clockPositions) {
    const clockGroup = new THREE.Group();
    clockGroup.position.set(cx, 7.6, backWallZ + 0.85);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.28, 12, 28), mats.brassPolished);
    const face = new THREE.Mesh(new THREE.CircleGeometry(2.22, 28), mats.clockFace);
    face.position.z = -0.04;
    clockGroup.add(frame, face);
    group.add(clockGroup);
  }

  // Structural vertical factory columns framing depth
  for (let colX = -8; colX <= spanLength + 16; colX += 16) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.1, 32, 1.4), mats.darkIron);
    col.position.set(colX, 8, backWallZ + 0.9);
    group.add(col);
  }

  return { group, wallGears };
}
