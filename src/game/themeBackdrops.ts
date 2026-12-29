import * as THREE from 'three';
import { SteampunkMaterialLibrary } from './materials';
import { LevelId, ScenarioTheme } from './types';
import { createCogwheelGeometry, createWorkshopBackdrop, WorkshopBackdropRig } from './worldBuilders';

function buildPalmTree(mats: SteampunkMaterialLibrary): THREE.Group {
  const tree = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28 - i * 0.03, 0.34 - i * 0.03, 1.35, 8),
      mats.woodPlank,
    );
    seg.position.set(i * 0.14, 0.65 + i * 1.25, 0);
    seg.rotation.z = -0.09 * i;
    tree.add(seg);
  }
  const crown = new THREE.Group();
  crown.position.set(0.65, 6.4, 0);
  for (let f = 0; f < 6; f++) {
    const angle = (f / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.65), mats.palmLeaf);
    frond.position.set(Math.cos(angle) * 1.2, -0.15, Math.sin(angle) * 1.2);
    frond.rotation.y = -angle;
    frond.rotation.z = -0.32;
    crown.add(frond);
  }
  for (let c = 0; c < 3; c++) {
    const nut = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), mats.brownBoot);
    const a = (c / 3) * Math.PI * 2;
    nut.position.set(Math.cos(a) * 0.25, -0.25, Math.sin(a) * 0.25);
    crown.add(nut);
  }
  tree.add(crown);
  return tree;
}

function buildPineTree(mats: SteampunkMaterialLibrary, snowy: boolean): THREE.Group {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 2.2, 8), mats.brownBoot);
  trunk.position.y = 1.1;
  tree.add(trunk);

  for (let i = 0; i < 3; i++) {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(2.2 - i * 0.45, 2.8 - i * 0.25, 8),
      mats.pineFoliage,
    );
    cone.position.y = 2.8 + i * 1.6;
    tree.add(cone);

    if (snowy) {
      const cap = new THREE.Mesh(
        new THREE.ConeGeometry(1.55 - i * 0.34, 1.2, 8),
        mats.snowSurface,
      );
      cap.position.y = 3.55 + i * 1.6;
      tree.add(cap);
    }
  }
  return tree;
}

function buildEiffelTower(mats: SteampunkMaterialLibrary): THREE.Group {
  const tower = new THREE.Group();
  // Four tapered legs
  const legOffsets: [number, number][] = [
    [-3.4, -3.4],
    [3.4, -3.4],
    [-3.4, 3.4],
    [3.4, 3.4],
  ];
  for (const [lx, lz] of legOffsets) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.05, 11.5, 6), mats.brassWeathered);
    leg.position.set(lx * 0.65, 5.5, lz * 0.65);
    leg.rotation.z = lx > 0 ? 0.22 : -0.22;
    leg.rotation.x = lz > 0 ? -0.22 : 0.22;
    tower.add(leg);
  }
  // Base arch
  const arch = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.38, 8, 16, Math.PI), mats.brassWeathered);
  arch.position.set(0, 2.2, 2.2);
  tower.add(arch);

  // First & second observation decks
  const deck1 = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.9, 7.2), mats.darkIron);
  deck1.position.y = 9.5;
  const midShaft = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 2.5, 9.0, 4), mats.brassWeathered);
  midShaft.rotation.y = Math.PI / 4;
  midShaft.position.y = 14.2;
  const deck2 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.75, 3.8), mats.darkIron);
  deck2.position.y = 18.6;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 1.15, 12.5, 4), mats.brassPolished);
  spire.rotation.y = Math.PI / 4;
  spire.position.y = 25.0;
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), mats.lampGlow);
  beacon.position.y = 31.6;

  tower.add(deck1, midShaft, deck2, spire, beacon);
  return tower;
}

function buildPagoda(mats: SteampunkMaterialLibrary): THREE.Group {
  const pagoda = new THREE.Group();
  for (let tier = 0; tier < 3; tier++) {
    const scale = 1 - tier * 0.2;
    const baseY = tier * 3.6;
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(5.2 * scale, 2.6, 5.2 * scale),
      mats.templeRed,
    );
    body.position.y = baseY + 1.3;
    const roof = new THREE.Mesh(
      new THREE.ConeGeometry(4.8 * scale, 1.45, 4),
      mats.darkIron,
    );
    roof.rotation.y = Math.PI / 4;
    roof.position.y = baseY + 3.2;
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(6.5 * scale, 0.2, 6.5 * scale),
      mats.templeGold,
    );
    trim.position.y = baseY + 2.55;
    pagoda.add(body, roof, trim);
  }
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.26, 2.6, 8), mats.templeGold);
  finial.position.y = 12.5;
  pagoda.add(finial);
  return pagoda;
}

function buildArcadeCabinet(mats: SteampunkMaterialLibrary, screenMat: THREE.Material): THREE.Group {
  const cab = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(3.8, 7.6, 3.2), mats.darkBuilding);
  base.position.y = 3.8;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.4), screenMat);
  screen.position.set(0, 5.0, 1.65);
  const marquee = new THREE.Mesh(new THREE.BoxGeometry(3.9, 1.1, 3.4), mats.neonPink);
  marquee.position.set(0, 7.3, 0.1);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.55, 1.4), mats.scifiGlowCyan);
  deck.position.set(0, 3.3, 1.9);
  cab.add(base, screen, marquee, deck);
  return cab;
}

/**
 * Generates bespoke 3D environmental scenery & animated landmarks for all 20 scenarios.
 */
export function createScenarioBackdrop(
  theme: ScenarioTheme,
  levelId: LevelId,
  mats: SteampunkMaterialLibrary,
  spanLength: number,
): WorkshopBackdropRig {
  if (theme === 'workshop') {
    return createWorkshopBackdrop(levelId, mats, spanLength);
  }

  const group = new THREE.Group();
  const wallGears: { mesh: THREE.Object3D; speed: number }[] = [];
  const centerX = spanLength * 0.48;
  const totalWidth = spanLength + 70;
  const backZ = -15.5;

  switch (theme) {
    case 'beach': {
      // Turquoise tropical ocean plane
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 60, 120), mats.oceanWater);
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(centerX, -8.5, -10);
      group.add(sea);

      // Warm golden sun
      const sun = new THREE.Mesh(new THREE.SphereGeometry(5.5, 20, 16), mats.lampGlow);
      sun.position.set(centerX + 8, 19, -46);
      group.add(sun);

      // Distant sandy islets with palm trees and beach umbrellas
      for (let x = -8; x <= spanLength + 16; x += 14) {
        const island = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 8.2, 4.2, 14), mats.sandDeck);
        island.position.set(x, -7.2, backZ - 2 - (x % 6));
        group.add(island);

        const palm = buildPalmTree(mats);
        palm.position.set(x - 1.5, -5.2, backZ - 2 - (x % 6));
        palm.rotation.y = x * 0.7;
        palm.scale.setScalar(1.15);
        group.add(palm);

        // Striped beach umbrella
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 8), mats.whiteGlove);
        pole.position.set(x + 2.2, -3.7, backZ - 1);
        const canopy = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.9, 10), mats.racingCurb);
        canopy.position.set(x + 2.2, -2.0, backZ - 1);
        group.add(pole, canopy);
      }
      break;
    }

    case 'toyshop': {
      // Iconic Hamleys-inspired flagship red & cream multi-story toy emporium!
      const wall = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth, 38), mats.toyCream);
      wall.position.set(centerX, 9, backZ);
      group.add(wall);

      const floor = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth, 56), mats.toyChecker);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(centerX, -11.5, 0);
      group.add(floor);

      // Grand red flagship columns & golden balcony rails
      for (let x = -8; x <= spanLength + 16; x += 12) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.5, 34, 1.6), mats.toyRed);
        col.position.set(x, 8, backZ + 0.9);
        const goldCap = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.7, 2.0), mats.brassPolished);
        goldCap.position.set(x, 15.5, backZ + 0.9);
        group.add(col, goldCap);

        // Stacked giant alphabet / toy display blocks & wrapped gifts
        const blockMats = [mats.toyRed, mats.toyBlue, mats.toyYellow, mats.toyGreen];
        for (let b = 0; b < 3; b++) {
          const blk = new THREE.Mesh(
            new THREE.BoxGeometry(2.6 - b * 0.35, 2.6 - b * 0.35, 2.4),
            blockMats[(Math.abs(Math.round(x)) + b) % blockMats.length],
          );
          blk.position.set(x + 5.5, -3 + b * 2.45, backZ + 1.8);
          blk.rotation.y = (b - 1) * 0.25;
          group.add(blk);
        }

        // Hanging bunting banner
        const banner = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.7, 3), blockMats[Math.abs(Math.round(x)) % 4]);
        banner.rotation.x = Math.PI;
        banner.position.set(x + 6, 13.8, backZ + 3.2);
        group.add(banner);
      }

      // Giant slowly rotating toy Ferris wheel / pinwheel in the atrium center
      const wheelGeo = createCogwheelGeometry(5.6, 0.4, 12, 3.8, false);
      const wheel = new THREE.Mesh(wheelGeo, mats.toyYellow);
      wheel.position.set(centerX, 9.5, backZ + 1.4);
      group.add(wheel);
      wallGears.push({ mesh: wheel, speed: 0.35 });
      break;
    }

    case 'spaceship': {
      // Deep space hull bay with starfield & ringed planet
      const deckFloor = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth, 56), mats.scifiHull);
      deckFloor.rotation.x = -Math.PI / 2;
      deckFloor.position.set(centerX, -11.5, 0);
      group.add(deckFloor);

      // Distant glowing stars
      for (let i = 0; i < 65; i++) {
        const star = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 0.28, 0.28),
          i % 3 === 0 ? mats.scifiGlowCyan : mats.windowLight,
        );
        star.position.set(
          -15 + ((i * 19.7) % (spanLength + 40)),
          -4 + ((i * 7.3) % 28),
          -34 - (i % 12),
        );
        group.add(star);
      }

      // Giant ringed alien planet outside panoramic starship viewport
      const planet = new THREE.Mesh(new THREE.SphereGeometry(6.8, 22, 16), mats.copperPolished);
      planet.position.set(centerX + 4, 11.5, -36);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.55, 8, 32), mats.scifiGlowCyan);
      ring.rotation.x = Math.PI / 2.6;
      ring.rotation.y = 0.25;
      planet.add(ring);
      group.add(planet);

      // Starship bulkhead ribs & glowing cyan/magenta conduits
      for (let x = -8; x <= spanLength + 16; x += 13) {
        const rib = new THREE.Mesh(new THREE.BoxGeometry(1.4, 28, 2.2), mats.scifiHull);
        rib.position.set(x, 6, backZ + 1.5);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 24, 0.4), mats.scifiGlowCyan);
        strip.position.set(x, 6, backZ + 2.6);
        group.add(rib, strip);
      }

      // Rotating warp-core energy rings
      for (const rx of [centerX - 18, centerX + 18]) {
        const warpRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.28, 10, 24), mats.scifiGlowMagenta);
        warpRing.position.set(rx, 8.5, backZ + 2.2);
        group.add(warpRing);
        wallGears.push({ mesh: warpRing, speed: 0.75 });
      }
      break;
    }

    case 'jungle': {
      // Lush rainforest floor
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 30, 80), mats.jungleGrass);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(centerX, -10.5, -8);
      group.add(floor);

      // Ancient mossy stone temple pyramid in background
      for (let step = 0; step < 5; step++) {
        const w = 18 - step * 3;
        const tier = new THREE.Mesh(new THREE.BoxGeometry(w, 2.2, w), mats.jungleStone);
        tier.position.set(centerX, -9 + step * 2.2, backZ - 11);
        group.add(tier);
      }

      // Towering rainforest trees & hanging vines
      for (let x = -10; x <= spanLength + 18; x += 9.5) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.95, 22, 8), mats.brownBoot);
        trunk.position.set(x, 1, backZ - (Math.abs(Math.round(x)) % 5));
        const canopy = new THREE.Mesh(new THREE.SphereGeometry(4.2, 12, 10), mats.palmLeaf);
        canopy.scale.set(1.25, 0.7, 1.1);
        canopy.position.set(x, 12.2, backZ - (Math.abs(Math.round(x)) % 5));
        group.add(trunk, canopy);

        const vine = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 9.5, 6), mats.jungleGrass);
        vine.position.set(x + 2.2, 8.2, backZ + 2.5);
        group.add(vine);
      }
      break;
    }

    case 'snow': {
      // Snowy valley ground
      const snowGround = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 90), mats.snowSurface);
      snowGround.rotation.x = -Math.PI / 2;
      snowGround.position.set(centerX, -10.5, -8);
      group.add(snowGround);

      // Towering alpine mountain range
      for (let x = -14; x <= spanLength + 24; x += 18) {
        const h = 24 + (Math.abs(Math.round(x * 3)) % 14);
        const peak = new THREE.Mesh(new THREE.ConeGeometry(13, h, 6), mats.darkBuilding);
        peak.position.set(x, -10 + h / 2, backZ - 15);
        const snowCap = new THREE.Mesh(new THREE.ConeGeometry(6.8, h * 0.48, 6), mats.snowSurface);
        snowCap.position.set(x, -10 + h * 0.78, backZ - 15);
        group.add(peak, snowCap);
      }

      // Snowy pine forest & alpine ski lodges
      for (let x = -8; x <= spanLength + 16; x += 10) {
        const pine = buildPineTree(mats, true);
        pine.position.set(x, -9.8, backZ + 1.5 - (Math.abs(Math.round(x)) % 4));
        pine.scale.setScalar(1.35);
        group.add(pine);

        if (Math.abs(Math.round(x)) % 20 === 0) {
          const chalet = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.0, 4.2), mats.woodPlank);
          chalet.position.set(x + 4.5, -8, backZ + 1);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(4.4, 2.4, 4), mats.snowSurface);
          roof.rotation.y = Math.PI / 4;
          roof.position.set(x + 4.5, -4.8, backZ + 1);
          const win = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), mats.lampGlow);
          win.position.set(x + 4.5, -7.8, backZ + 3.15);
          group.add(chalet, roof, win);
        }
      }
      break;
    }

    case 'kungfu': {
      // Mist courtyard stone floor
      const courtyard = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 80), mats.templeStone);
      courtyard.rotation.x = -Math.PI / 2;
      courtyard.position.set(centerX, -10.5, -8);
      group.add(courtyard);

      // Rising mist mountain silhouettes
      for (let x = -10; x <= spanLength + 20; x += 22) {
        const peak = new THREE.Mesh(new THREE.ConeGeometry(12, 26, 7), mats.templeStone);
        peak.position.set(x, 2, backZ - 16);
        group.add(peak);
      }

      // Vermilion Pagodas & Ceremonial Red Torii Arches + Cherry Blossoms
      for (let x = 2; x <= spanLength + 10; x += 20) {
        const pagoda = buildPagoda(mats);
        pagoda.position.set(x, -6.5, backZ - 1.5);
        pagoda.scale.setScalar(1.3);
        group.add(pagoda);

        // Red lantern pillars
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 9, 10), mats.templeRed);
        post.position.set(x + 9, -2, backZ + 2.5);
        const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.75, 12, 10), mats.lampGlow);
        lantern.position.set(x + 9, 2.8, backZ + 2.5);
        const blossom = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 10), mats.sakuraPink);
        blossom.position.set(x + 12, 1.5, backZ + 1.5);
        group.add(post, lantern, blossom);
      }
      break;
    }

    case 'tokyo': {
      // Urban asphalt avenue below
      const road = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 70), mats.darkBuilding);
      road.rotation.x = -Math.PI / 2;
      road.position.set(centerX, -11.0, -5);
      group.add(road);

      // Iconic Red & White Tokyo Tower silhouette in center skyline
      const tower = buildEiffelTower(mats);
      tower.traverse((c) => {
        if ((c as THREE.Mesh).isMesh) {
          (c as THREE.Mesh).material = (c.position.y > 16 && c.position.y < 22) ? mats.whiteGlove : mats.toyRed;
        }
      });
      tower.position.set(centerX + 4, -8, backZ - 14);
      tower.scale.setScalar(1.05);
      group.add(tower);

      // Illuminated Tokyo skyscrapers with vibrant pink/cyan/lime billboards & sakura trees
      const signMats = [mats.neonPink, mats.scifiGlowCyan, mats.neonLime, mats.lampGlow];
      for (let x = -10; x <= spanLength + 18; x += 9.5) {
        const bh = 16 + (Math.abs(Math.round(x * 5)) % 15);
        const bldg = new THREE.Mesh(new THREE.BoxGeometry(6.8, bh, 6.2), mats.darkBuilding);
        bldg.position.set(x, -10 + bh / 2, backZ - 3);
        group.add(bldg);

        const sign = new THREE.Mesh(
          new THREE.BoxGeometry(4.2, 2.4, 0.4),
          signMats[Math.abs(Math.round(x)) % signMats.length],
        );
        sign.position.set(x, 2.5 + (Math.abs(Math.round(x)) % 7), backZ + 0.35);
        group.add(sign);

        // Street-side cherry blossom canopy
        if (Math.abs(Math.round(x)) % 2 === 0) {
          const sakura = new THREE.Mesh(new THREE.SphereGeometry(2.4, 12, 10), mats.sakuraPink);
          sakura.position.set(x + 4.5, -2.5, backZ + 3.2);
          group.add(sakura);
        }
      }
      break;
    }

    case 'paris': {
      // Golden-hour Parisian boulevard cobbles
      const street = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 70), mats.parisCobble);
      street.rotation.x = -Math.PI / 2;
      street.position.set(centerX, -11.0, -5);
      group.add(street);

      // Grand Eiffel Tower monument rising proudly in backdrop
      const eiffel = buildEiffelTower(mats);
      eiffel.position.set(centerX, -9.5, backZ - 13);
      eiffel.scale.setScalar(1.22);
      group.add(eiffel);

      // Haussmann cream-limestone facades with mansard roofs & warm streetlamps
      for (let x = -10; x <= spanLength + 18; x += 13) {
        if (Math.abs(x - centerX) < 10) continue; // Keep Eiffel Tower center view clear!
        const facade = new THREE.Mesh(new THREE.BoxGeometry(9.6, 17, 6.2), mats.parisLimestone);
        facade.position.set(x, -2, backZ - 2.5);
        const mansard = new THREE.Mesh(new THREE.BoxGeometry(9.8, 3.2, 6.4), mats.darkBuilding);
        mansard.position.set(x, 8.1, backZ - 2.5);
        const awning = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 1.8), mats.templeRed);
        awning.position.set(x, -3.5, backZ + 1.2);
        group.add(facade, mansard, awning);

        // Classic Parisian wrought-iron globe lamp
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 6.2, 8), mats.darkIron);
        pole.position.set(x + 5.5, -6, backZ + 3.0);
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), mats.lampGlow);
        globe.position.set(x + 5.5, -2.6, backZ + 3.0);
        group.add(pole, globe);
      }
      break;
    }

    case 'racing': {
      // Stadium tarmac apron
      const tarmac = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 80), mats.darkBuilding);
      tarmac.rotation.x = -Math.PI / 2;
      tarmac.position.set(centerX, -10.5, -6);
      group.add(tarmac);

      // Racing grandstands, floodlight masts, tire barriers & parked Formula racers
      for (let x = -6; x <= spanLength + 16; x += 16) {
        // Grandstand bleachers
        for (let row = 0; row < 3; row++) {
          const seat = new THREE.Mesh(new THREE.BoxGeometry(11, 1.4, 2.2), row % 2 === 0 ? mats.toyRed : mats.whiteGlove);
          seat.position.set(x, -6 + row * 1.8, backZ - 1 - row * 1.8);
          group.add(seat);
        }

        // Tall stadium floodlight tower
        const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 18, 8), mats.darkIron);
        mast.position.set(x + 7.5, -1, backZ - 2);
        const lightBank = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.2, 0.8), mats.windowLight);
        lightBank.position.set(x + 7.5, 8.2, backZ - 1.6);
        group.add(mast, lightBank);

        // Decorative stylized 3D race car on pit apron
        const carBody = new THREE.Mesh(
          new THREE.BoxGeometry(3.8, 0.8, 1.6),
          x % 32 === 0 ? mats.toyRed : mats.toyBlue,
        );
        carBody.position.set(x + 2, -9.6, backZ + 4.5);
        const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 1.8), mats.toyYellow);
        spoiler.position.set(x + 0.3, -8.9, backZ + 4.5);
        group.add(carBody, spoiler);
      }

      // Iconic checkered overhead gantry arch
      const gantry = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 12), mats.toyChecker);
      gantry.position.set(centerX, 11.5, -2);
      group.add(gantry);
      break;
    }

    case 'arcade': {
      // Glowing synth-grid digital floor
      const gridFloor = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 80), mats.arcadeGrid);
      gridFloor.rotation.x = -Math.PI / 2;
      gridFloor.position.set(centerX, -10.5, -6);
      group.add(gridFloor);

      // Giant glowing retro synth sun
      const synthSun = new THREE.Mesh(new THREE.CircleGeometry(9.5, 28), mats.neonPink);
      synthSun.position.set(centerX, 11.5, backZ - 14);
      group.add(synthSun);

      // Giant retro 3D Arcade Cabinets & floating pixel cubes
      const screenMats = [mats.scifiGlowCyan, mats.neonLime, mats.lampGlow, mats.neonPink];
      for (let x = -6; x <= spanLength + 16; x += 11) {
        const cab = buildArcadeCabinet(mats, screenMats[Math.abs(Math.round(x)) % screenMats.length]);
        cab.position.set(x, -7.5, backZ - 1);
        cab.scale.setScalar(1.35);
        group.add(cab);

        // Floating rotating voxel pixel blocks
        const pixel = new THREE.Mesh(
          new THREE.BoxGeometry(1.6, 1.6, 1.6),
          screenMats[(Math.abs(Math.round(x)) + 2) % screenMats.length],
        );
        pixel.position.set(x + 5, 6.5 + (Math.abs(Math.round(x)) % 5), backZ + 2.2);
        group.add(pixel);
        wallGears.push({ mesh: pixel, speed: 0.9 });
      }
      break;
    }

    case 'atlantis': {
      const seabed = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 80), mats.sandDeck);
      seabed.rotation.x = -Math.PI / 2;
      seabed.position.set(centerX, -10.5, -6);
      group.add(seabed);

      for (let x = -8; x <= spanLength + 16; x += 11) {
        const colH = 10 + (Math.abs(Math.round(x * 3)) % 9);
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.05, colH, 12), mats.cloudMarble);
        col.position.set(x, -10.5 + colH / 2, backZ + 1);
        group.add(col);

        const coral = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), mats.coralPink);
        coral.position.set(x + 4.5, -8.5, backZ + 2.5);
        group.add(coral);
      }
      const astroRing = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.35, 10, 26), mats.brassPolished);
      astroRing.position.set(centerX, 8, backZ - 2);
      group.add(astroRing);
      wallGears.push({ mesh: astroRing, speed: 0.45 });
      break;
    }

    case 'desert': {
      const dunes = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 50, 90), mats.sandDeck);
      dunes.rotation.x = -Math.PI / 2;
      dunes.position.set(centerX, -10.5, -8);
      group.add(dunes);

      for (let x = -6; x <= spanLength + 20; x += 24) {
        const pyr = new THREE.Mesh(new THREE.ConeGeometry(14, 19, 4), mats.desertSandstone);
        pyr.rotation.y = Math.PI / 4;
        pyr.position.set(x, -1.2, backZ - 12);
        group.add(pyr);

        const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.95, 12, 4), mats.brassWeathered);
        obelisk.position.set(x + 11, -4.5, backZ + 1);
        group.add(obelisk);

        const palm = buildPalmTree(mats);
        palm.position.set(x + 14, -10, backZ + 2.5);
        group.add(palm);
      }
      break;
    }

    case 'castle': {
      const meadow = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 50, 90), mats.jungleGrass);
      meadow.rotation.x = -Math.PI / 2;
      meadow.position.set(centerX, -10.5, -8);
      group.add(meadow);

      const curtainWall = new THREE.Mesh(new THREE.BoxGeometry(totalWidth, 16, 2.5), mats.templeStone);
      curtainWall.position.set(centerX, -2, backZ - 2);
      group.add(curtainWall);

      for (let x = -8; x <= spanLength + 18; x += 15) {
        const turret = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.8, 22, 12), mats.templeStone);
        turret.position.set(x, 1, backZ - 1);
        const roof = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5.2, 12), mats.templeRed);
        roof.position.set(x, 14.5, backZ - 1);
        const banner = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.2), mats.toyBlue);
        banner.position.set(x, 6.2, backZ + 1.85);
        group.add(turret, roof, banner);
      }
      break;
    }

    case 'canyon': {
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 50, 90), mats.canyonRock);
      floor.rotation.x = -Math.PI / 2;
      floor.position.set(centerX, -10.5, -8);
      group.add(floor);

      for (let x = -10; x <= spanLength + 20; x += 16) {
        const mesa = new THREE.Mesh(new THREE.CylinderGeometry(6.5, 9.5, 18, 7), mats.canyonRock);
        mesa.position.set(x, -1.5, backZ - 10);
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 6.8, 1.5, 7), mats.desertSandstone);
        cap.position.set(x, 7.8, backZ - 10);
        group.add(mesa, cap);

        // Saguaro cactus
        const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 5.2, 8), mats.palmLeaf);
        stem.position.set(x + 7, -7.8, backZ + 2.5);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 2.2, 8), mats.palmLeaf);
        arm.position.set(x + 7.8, -6.5, backZ + 2.5);
        arm.rotation.z = -0.5;
        group.add(stem, arm);
      }
      break;
    }

    case 'venice': {
      const canal = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 50, 80), mats.oceanWater);
      canal.rotation.x = -Math.PI / 2;
      canal.position.set(centerX, -9.8, -6);
      group.add(canal);

      const palazzoMats = [mats.parisLimestone, mats.coralPink, mats.desertSandstone, mats.toyCream];
      for (let x = -8; x <= spanLength + 18; x += 11.5) {
        const pal = new THREE.Mesh(
          new THREE.BoxGeometry(9.2, 16, 6.2),
          palazzoMats[Math.abs(Math.round(x)) % palazzoMats.length],
        );
        pal.position.set(x, -1.5, backZ - 2.5);
        const roof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.4, 6.6), mats.canyonRock);
        roof.position.set(x, 7.0, backZ - 2.5);
        group.add(pal, roof);

        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 5.5, 8), mats.racingCurb);
        pole.position.set(x + 4, -7.2, backZ + 3.8);
        group.add(pole);
      }
      break;
    }

    case 'candy': {
      const frostingFloor = new THREE.Mesh(new THREE.PlaneGeometry(totalWidth + 40, 80), mats.candyFrosting);
      frostingFloor.rotation.x = -Math.PI / 2;
      frostingFloor.position.set(centerX, -10.5, -6);
      group.add(frostingFloor);

      for (let x = -8; x <= spanLength + 18; x += 10.5) {
        // Giant spinning peppermint lollipop!
        const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 11, 8), mats.whiteGlove);
        stick.position.set(x, -4.5, backZ + 1);
        const pop = new THREE.Mesh(
          new THREE.CylinderGeometry(2.6, 2.6, 0.65, 18),
          Math.abs(Math.round(x)) % 2 === 0 ? mats.candyStripe : mats.toyYellow,
        );
        pop.rotation.x = Math.PI / 2;
        pop.position.set(x, 2.2, backZ + 1);
        group.add(stick, pop);
        wallGears.push({ mesh: pop, speed: 0.65 });
      }
      break;
    }

    case 'sky': {
      // Fluffy cloud sea below floating marble citadel
      for (let x = -14; x <= spanLength + 24; x += 9) {
        const cloud = new THREE.Mesh(new THREE.SphereGeometry(5.6, 12, 10), mats.cloudMarble);
        cloud.scale.set(1.6, 0.55, 1.2);
        cloud.position.set(x, -9.2 + (Math.abs(Math.round(x)) % 3), backZ + 2 - (Math.abs(Math.round(x)) % 8));
        group.add(cloud);
      }

      // Floating gleaming marble towers & rotating golden armillary rings
      for (let x = 0; x <= spanLength + 12; x += 18) {
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.5, 18, 12), mats.cloudMarble);
        spire.position.set(x, 3, backZ - 4);
        const dome = new THREE.Mesh(new THREE.SphereGeometry(2.2, 14, 12), mats.brassPolished);
        dome.position.set(x, 12.2, backZ - 4);
        group.add(spire, dome);
      }

      const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(7.2, 0.42, 10, 32), mats.brassPolished);
      ringOuter.position.set(centerX, 11, backZ - 2);
      const ringInner = new THREE.Mesh(new THREE.TorusGeometry(5.1, 0.32, 10, 28), mats.scifiGlowCyan);
      ringInner.position.set(centerX, 11, backZ - 2);
      group.add(ringOuter, ringInner);
      wallGears.push({ mesh: ringOuter, speed: 0.38 }, { mesh: ringInner, speed: -0.62 });
      break;
    }
  }

  return { group, wallGears };
}
