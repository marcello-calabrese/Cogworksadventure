import * as THREE from 'three';
import { SteampunkMaterialLibrary } from './materials';

export interface RobotRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  wrenchArc: THREE.Mesh;
  exhaustTip: THREE.Object3D;
  eyeMeshes: THREE.Mesh[];
  updateAnimation: (params: RobotAnimParams) => void;
}

export interface RobotAnimParams {
  time: number;
  speedRatio: number; // 0..1 horizontal speed
  grounded: boolean;
  velY: number;
  doubleJumpSpin: number; // 0..1 progress
  wrenchSwingProgress: number; // 0..1 (0 when idle)
  victoryMode: boolean;
  titleWaveMode: boolean;
  hurtFlash: boolean;
  landingSquash: number; // 0..1
}

function createExtrudedGearBadge(outerR: number, innerR: number, teeth: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.45;
    const a3 = a0 + step * 0.72;
    const pts: [number, number][] = [
      [Math.cos(a0) * innerR, Math.sin(a0) * innerR],
      [Math.cos(a1) * outerR, Math.sin(a1) * outerR],
      [Math.cos(a2) * outerR, Math.sin(a2) * outerR],
      [Math.cos(a3) * innerR, Math.sin(a3) * innerR],
    ];
    if (i === 0) shape.moveTo(pts[0][0], pts[0][1]);
    else shape.lineTo(pts[0][0], pts[0][1]);
    shape.lineTo(pts[1][0], pts[1][1]);
    shape.lineTo(pts[2][0], pts[2][1]);
    shape.lineTo(pts[3][0], pts[3][1]);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR * 0.46, 0, Math.PI * 2, false);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.2,
    bevelSize: depth * 0.18,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createMustacheGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Classic curled steampunk plumber mustache silhouette
  shape.moveTo(0, 0.045);
  shape.bezierCurveTo(0.08, 0.075, 0.21, 0.055, 0.275, 0.085);
  shape.bezierCurveTo(0.325, 0.11, 0.34, 0.045, 0.275, -0.015);
  shape.bezierCurveTo(0.2, -0.085, 0.085, -0.07, 0, -0.025);
  shape.bezierCurveTo(-0.085, -0.07, -0.2, -0.085, -0.275, -0.015);
  shape.bezierCurveTo(-0.34, 0.045, -0.325, 0.11, -0.275, 0.085);
  shape.bezierCurveTo(-0.21, 0.055, -0.08, 0.075, 0, 0.045);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createWrenchGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Open-end spanner silhouette
  shape.moveTo(-0.045, -0.26);
  shape.lineTo(0.045, -0.26);
  shape.lineTo(0.052, 0.14);
  // Open jaw C-head
  shape.lineTo(0.145, 0.22);
  shape.lineTo(0.135, 0.34);
  shape.lineTo(0.058, 0.34);
  shape.lineTo(0.052, 0.23);
  shape.lineTo(-0.052, 0.23);
  shape.lineTo(-0.058, 0.34);
  shape.lineTo(-0.135, 0.34);
  shape.lineTo(-0.145, 0.22);
  shape.lineTo(-0.052, 0.14);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.008,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function enableShadows(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
    }
  });
}

/**
 * Constructs Cogsworth, an articulated 3D clockwork plumber-robot matching
 * the attached reference artwork, pivoted cleanly at bottom-center (y = 0).
 */
export function buildCogsworthRobot(mats: SteampunkMaterialLibrary): RobotRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const eyeMeshes: THREE.Mesh[] = [];

  // ========================
  // LEGS & RIVETED BOOTS
  // ========================
  const buildLeg = (side: -1 | 1): THREE.Group => {
    const legPivot = new THREE.Group();
    legPivot.position.set(side * 0.21, 0.66, 0);

    // Hip brass ball joint
    const hip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 12), mats.brassWeathered);
    legPivot.add(hip);

    // Upper blue thigh
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.24, 14), mats.blueOverallsMetal);
    thigh.position.y = -0.14;
    legPivot.add(thigh);

    // Knee brass mechanical hinge
    const knee = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.19, 14), mats.brassPolished);
    knee.rotation.z = Math.PI / 2;
    knee.position.y = -0.28;
    legPivot.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.14), mats.darkIron);
    kneeCap.position.set(0, -0.28, 0.03);
    legPivot.add(kneeCap);

    // Lower blue shin guard
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.115, 0.22, 14), mats.blueOverallsMetal);
    shin.position.y = -0.42;
    legPivot.add(shin);

    // Ankle brass bolt
    const ankleBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.24, 12), mats.brassPolished);
    ankleBolt.rotation.z = Math.PI / 2;
    ankleBolt.position.y = -0.52;
    legPivot.add(ankleBolt);

    // Chunky brown riveted boot (sits flush at y = -0.66 -> world y = 0)
    const bootBase = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.14, 0.36), mats.brownBoot);
    bootBase.position.set(0, -0.56, 0.05);
    legPivot.add(bootBase);

    const bootToe = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 12), mats.brownBoot);
    bootToe.scale.set(0.95, 0.72, 1.05);
    bootToe.position.set(0, -0.565, 0.19);
    legPivot.add(bootToe);

    // Yellow trim lace band
    const bootLace = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.035, 0.09), mats.yellowTrim);
    bootLace.position.set(0, -0.49, 0.09);
    legPivot.add(bootLace);

    // Heavy iron tread sole
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.06, 0.44), mats.darkIron);
    sole.position.set(0, -0.63, 0.08);
    legPivot.add(sole);

    return legPivot;
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // ========================
  // TORSO, BLUE OVERALLS, PRESSURE GAUGE & STEAM PACK
  // ========================
  const torso = new THREE.Group();
  torso.position.set(0, 0.98, 0);
  bodyGroup.add(torso);

  // Upper red metallic chest
  const upperChest = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.38, 18), mats.redPaintedMetal);
  upperChest.position.y = 0.14;
  torso.add(upperChest);

  // Blue riveted overalls lower hull & rounded belly
  const overallsBody = new THREE.Mesh(new THREE.SphereGeometry(0.37, 20, 16), mats.blueOverallsMetal);
  overallsBody.scale.set(1.0, 0.92, 0.95);
  overallsBody.position.y = -0.1;
  torso.add(overallsBody);

  // Overalls front chest bib
  const bib = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.14), mats.blueOverallsMetal);
  bib.position.set(0, 0.08, 0.28);
  torso.add(bib);

  // Two blue overalls shoulder straps
  for (const side of [-1, 1]) {
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.32, 0.56), mats.blueOverallsMetal);
    strap.position.set(side * 0.16, 0.21, 0.02);
    torso.add(strap);

    // Glowing brass overall buttons
    const button = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 14), mats.yellowTrim);
    button.rotation.x = Math.PI / 2;
    button.position.set(side * 0.16, 0.11, 0.36);
    torso.add(button);

    // Diagonal brass hydraulic struts on belly (signature detail from artwork)
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.24, 10), mats.brassPolished);
    piston.position.set(side * 0.14, -0.05, 0.355);
    piston.rotation.z = side * 0.48;
    torso.add(piston);
  }

  // Chest analog pressure gauge
  const gaugeGroup = new THREE.Group();
  gaugeGroup.position.set(0.06, 0.24, 0.34);
  const gaugeCasing = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.05, 16), mats.brassPolished);
  gaugeCasing.rotation.x = Math.PI / 2;
  const gaugeDial = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), mats.gaugeFace);
  gaugeDial.position.z = 0.028;
  gaugeGroup.add(gaugeCasing, gaugeDial);
  torso.add(gaugeGroup);

  // Brass collar ring
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.042, 10, 20), mats.brassWeathered);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.33;
  torso.add(collar);

  // Belt & leather tool pouch on left hip
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 10, 22), mats.brownBoot);
  belt.rotation.x = Math.PI / 2;
  belt.position.y = -0.1;
  torso.add(belt);

  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.15), mats.brownBoot);
  pistonShadowFix(pouch);
  pouch.position.set(0.38, -0.14, 0.02);
  torso.add(pouch);

  // Back twin steam exhaust pipes (like artwork!)
  const steamPack = new THREE.Group();
  steamPack.position.set(0, 0.08, -0.34);
  const boilerCan = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.42, 16), mats.brassWeathered);
  steamPack.add(boilerCan);

  for (const sx of [-0.09, 0.09]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.046, 0.38, 12), mats.brassPolished);
    pipe.position.set(sx, 0.28, -0.02);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.015, 8, 14), mats.copperPolished);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(sx, 0.47, -0.02);
    steamPack.add(pipe, rim);
  }
  const exhaustTip = new THREE.Object3D();
  exhaustTip.position.set(-0.09, 0.52, -0.02);
  steamPack.add(exhaustTip);
  torso.add(steamPack);

  // ========================
  // ARMS, WHITE GLOVES & BRASS WRENCH
  // ========================
  const buildArm = (side: -1 | 1): { pivot: THREE.Group; handMount: THREE.Group } => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.42, 1.24, 0);

    // Brass shoulder ball joint
    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 12), mats.brassPolished);
    pivot.add(shoulder);

    // Upper red arm
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.078, 0.24, 14), mats.redPaintedMetal);
    upper.position.y = -0.15;
    pivot.add(upper);

    // Brass elbow sphere
    const elbow = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), mats.brassPolished);
    elbow.position.y = -0.29;
    pivot.add(elbow);

    // Lower red forearm
    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.088, 0.22, 14), mats.redPaintedMetal);
    forearm.position.y = -0.43;
    pivot.add(forearm);

    // White mechanical articulated glove
    const handMount = new THREE.Group();
    handMount.position.y = -0.58;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.092, 0.06, 12), mats.whiteGlove);
    cuff.position.y = 0.04;
    const palm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.12), mats.whiteGlove);
    palm.position.y = -0.04;
    const knuckles = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.05, 0.13), mats.darkIron);
    knuckles.position.set(0, -0.1, 0.01);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.06, 4, 8), mats.whiteGlove);
    thumb.position.set(-side * 0.095, -0.04, 0.04);
    thumb.rotation.z = side * 0.5;
    handMount.add(cuff, palm, knuckles, thumb);
    pivot.add(handMount);

    return { pivot, handMount };
  };

  const leftArmBuilt = buildArm(-1);
  const rightArmBuilt = buildArm(1);
  const leftArm = leftArmBuilt.pivot;
  const rightArm = rightArmBuilt.pivot;
  bodyGroup.add(leftArm, rightArm);

  // Brass Wrench held in right mechanical glove
  const wrenchMesh = new THREE.Mesh(createWrenchGeometry(), mats.brassPolished);
  wrenchMesh.position.set(0.02, -0.08, 0.14);
  wrenchMesh.rotation.x = Math.PI / 2;
  wrenchMesh.rotation.z = -0.25;
  wrenchMesh.scale.setScalar(1.22);
  rightArmBuilt.handMount.add(wrenchMesh);

  // Glowing golden wrench swipe arc (shown during active swing)
  const arcGeo = new THREE.RingGeometry(0.55, 1.18, 22, 1, -Math.PI * 0.45, Math.PI * 0.9);
  const arcMat = new THREE.MeshBasicMaterial({
    color: 0xffd166,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  mats.materials.push(arcMat);
  const wrenchArc = new THREE.Mesh(arcGeo, arcMat);
  wrenchArc.rotation.x = -Math.PI / 2;
  wrenchArc.position.set(0, 1.0, 0.3);
  bodyGroup.add(wrenchArc);

  // ========================
  // HEAD, CYAN OPTICAL EYES, COPPER NOSE, GRILLE MUSTACHE & RED CAP
  // ========================
  const head = new THREE.Group();
  head.position.set(0, 1.54, 0);
  bodyGroup.add(head);

  // Mechanical neck post
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 14), mats.darkIron);
  neck.position.y = -0.18;
  head.add(neck);

  // Main head casing (red painted metal upper, brushed iron lower jaw)
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.34, 22, 18), mats.redPaintedMetal);
  skull.scale.set(1.04, 0.96, 1.02);
  head.add(skull);

  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.23, 0.18, 18), mats.darkIron);
  jaw.position.set(0, -0.16, 0.02);
  head.add(jaw);

  // Brass ear audio dials on both sides
  for (const side of [-1, 1]) {
    const earOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.075, 16), mats.brassPolished);
    earOuter.rotation.z = Math.PI / 2;
    earOuter.position.set(side * 0.35, -0.02, 0);
    const earInner = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.085, 14), mats.darkIron);
    earInner.rotation.z = Math.PI / 2;
    earInner.position.set(side * 0.355, -0.02, 0);
    head.add(earOuter, earInner);
  }

  // Dual Glowing Cyan Optical Lens Eyes
  for (const side of [-1, 1]) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.135, 0.03, 0.28);
    eyeGroup.rotation.y = side * 0.16;

    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.024, 12, 20), mats.brassPolished);
    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 18), mats.cyanIrisRing);
    iris.rotation.x = Math.PI / 2;
    const glowLens = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), mats.cyanEyeGlow);
    glowLens.scale.set(1, 1, 0.45);
    glowLens.position.z = 0.015;
    eyeMeshes.push(glowLens);

    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.036, 12), mats.darkIron);
    pupil.position.z = 0.055;

    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.016, 10), mats.whiteGlove);
    glint.position.set(-0.022, 0.024, 0.058);

    eyeGroup.add(bezel, iris, glowLens, pupil, glint);
    head.add(eyeGroup);
  }

  // Rounded Burnished Copper Nose
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.098, 16, 14), mats.copperPolished);
  nose.scale.set(1.08, 0.9, 1.05);
  nose.position.set(0, -0.045, 0.355);
  head.add(nose);

  // Iconic Perforated Steel Mustache
  const mustache = new THREE.Mesh(createMustacheGeometry(), mats.mustacheGrille);
  mustache.position.set(0, -0.14, 0.335);
  head.add(mustache);

  // Red Riveted Plumber Cap + Wide Curved Brim
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.16, -0.01);
  capGroup.rotation.x = -0.1;

  const capDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.375, 22, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    mats.redPaintedMetal,
  );
  capDome.scale.set(1.04, 0.95, 1.08);
  capGroup.add(capDome);

  // Front cap visor brim
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.42, 0.055, 20, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    mats.redPaintedMetal,
  );
  brim.position.set(0, 0.01, 0.13);
  brim.rotation.x = 0.08;
  capGroup.add(brim);

  // Cap band brass rivets
  for (let i = -2; i <= 2; i++) {
    const angle = i * 0.32;
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), mats.brassPolished);
    rivet.position.set(Math.sin(angle) * 0.385, 0.05, Math.cos(angle) * 0.385);
    capGroup.add(rivet);
  }

  // Signature Brass Gear-and-Wrench Cap Emblem!
  const emblemGroup = new THREE.Group();
  emblemGroup.position.set(0, 0.17, 0.355);
  emblemGroup.rotation.x = -0.25;
  const emblemGear = new THREE.Mesh(createExtrudedGearBadge(0.11, 0.082, 8, 0.03), mats.brassPolished);
  const emblemBar = new THREE.Mesh(new THREE.BoxGeometry(0.125, 0.032, 0.038), mats.brassPolished);
  emblemBar.rotation.z = Math.PI / 4;
  emblemGroup.add(emblemGear, emblemBar);
  capGroup.add(emblemGroup);

  head.add(capGroup);

  enableShadows(root);
  wrenchArc.castShadow = false;
  wrenchArc.receiveShadow = false;

  // ========================
  // PROCEDURAL ANIMATION CONTROLLER
  // ========================
  const updateAnimation = (p: RobotAnimParams): void => {
    const strideFreq = 11.5;
    const cycle = p.time * strideFreq;

    // Squash & stretch on landing or takeoff
    const squashY = 1 - p.landingSquash * 0.18;
    const squashXZ = 1 + p.landingSquash * 0.11;
    bodyGroup.scale.set(squashXZ, squashY, squashXZ);

    // Subtle eye blink every ~4 seconds
    const blinkPhase = p.time % 4.2;
    const eyeScaleY = blinkPhase > 4.05 ? 0.15 : 1;
    for (const eye of eyeMeshes) {
      eye.scale.y = eyeScaleY;
    }

    // Hurt blink feedback
    root.visible = !p.hurtFlash || Math.floor(p.time * 18) % 2 === 0;

    if (p.victoryMode || p.titleWaveMode) {
      // Friendly wave pose matching the attached robot artwork!
      const bob = Math.sin(p.time * (p.victoryMode ? 6 : 2.6)) * (p.victoryMode ? 0.09 : 0.025);
      bodyGroup.position.y = Math.max(0, bob);
      bodyGroup.rotation.set(0, 0, 0);

      leftLeg.rotation.set(0, 0, -0.05);
      rightLeg.rotation.set(0, 0, 0.05);

      // Left arm raised and waving happily (like the picture!)
      leftArm.rotation.x = -0.15;
      leftArm.rotation.z = -2.45 + Math.sin(p.time * 5.2) * 0.24;

      // Right arm resting at hip holding brass wrench
      rightArm.rotation.x = 0.15;
      rightArm.rotation.z = 0.28;

      head.rotation.y = Math.sin(p.time * 1.4) * 0.14;
      head.rotation.z = Math.sin(p.time * 2.2) * 0.06;
      (wrenchArc.material as THREE.MeshBasicMaterial).opacity = 0;
      return;
    }

    // Double jump acrobatic spin
    if (p.doubleJumpSpin > 0 && p.doubleJumpSpin < 1) {
      bodyGroup.rotation.x = p.doubleJumpSpin * Math.PI * 2;
    } else {
      bodyGroup.rotation.x = THREE.MathUtils.lerp(bodyGroup.rotation.x, p.speedRatio * 0.12, 0.2);
    }

    if (!p.grounded) {
      // Airborne pose
      bodyGroup.position.y = 0;
      const airPitch = THREE.MathUtils.clamp(p.velY * 0.045, -0.45, 0.45);
      leftLeg.rotation.x = -0.45 + airPitch;
      rightLeg.rotation.x = 0.35 - airPitch;
      leftLeg.rotation.z = 0;
      rightLeg.rotation.z = 0;

      leftArm.rotation.x = -0.35;
      leftArm.rotation.z = -0.85;
      if (p.wrenchSwingProgress <= 0) {
        rightArm.rotation.x = -0.35;
        rightArm.rotation.z = 0.85;
      }
      head.rotation.x = -airPitch * 0.35;
      head.rotation.y = 0;
      head.rotation.z = 0;
    } else if (p.speedRatio > 0.08) {
      // Energetic mechanical running cycle
      const amp = Math.min(1, p.speedRatio) * 0.78;
      leftLeg.rotation.x = Math.sin(cycle) * amp;
      rightLeg.rotation.x = -Math.sin(cycle) * amp;
      leftLeg.rotation.z = 0;
      rightLeg.rotation.z = 0;

      leftArm.rotation.x = -Math.sin(cycle) * amp * 0.82;
      leftArm.rotation.z = -0.18;
      if (p.wrenchSwingProgress <= 0) {
        rightArm.rotation.x = Math.sin(cycle) * amp * 0.82;
        rightArm.rotation.z = 0.18;
      }

      bodyGroup.position.y = Math.abs(Math.sin(cycle)) * 0.065 * p.speedRatio;
      bodyGroup.rotation.z = Math.cos(cycle) * 0.045 * p.speedRatio;
      head.rotation.y = Math.sin(cycle * 0.5) * 0.05;
      head.rotation.x = 0;
      head.rotation.z = 0;
    } else {
      // Idle breathing stance
      bodyGroup.position.y = Math.sin(p.time * 2.4) * 0.018;
      bodyGroup.rotation.z = 0;
      leftLeg.rotation.set(0, 0, -0.04);
      rightLeg.rotation.set(0, 0, 0.04);
      leftArm.rotation.set(0.05, 0, -0.22 + Math.sin(p.time * 2.4) * 0.04);
      if (p.wrenchSwingProgress <= 0) {
        rightArm.rotation.set(0.12, 0, 0.24 - Math.sin(p.time * 2.4) * 0.04);
      }
      head.rotation.y = Math.sin(p.time * 1.1) * 0.12;
      head.rotation.x = 0;
      head.rotation.z = 0;
    }

    // Active Wrench Swing override on right arm + golden swipe arc
    const arcMatRef = wrenchArc.material as THREE.MeshBasicMaterial;
    if (p.wrenchSwingProgress > 0 && p.wrenchSwingProgress < 1) {
      const s = p.wrenchSwingProgress;
      const swingAngle = -1.6 + Math.sin(s * Math.PI) * 3.1;
      rightArm.rotation.x = -1.35;
      rightArm.rotation.y = swingAngle;
      rightArm.rotation.z = 0.95;

      wrenchArc.rotation.z = -swingAngle * 0.8;
      arcMatRef.opacity = Math.sin(s * Math.PI) * 0.72;
    } else {
      rightArm.rotation.y = 0;
      arcMatRef.opacity = 0;
    }
  };

  return {
    root,
    bodyGroup,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    wrenchArc,
    exhaustTip,
    eyeMeshes,
    updateAnimation,
  };
}

function pistonShadowFix(mesh: THREE.Mesh): void {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
}
