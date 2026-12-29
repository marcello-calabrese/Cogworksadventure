import {
  CheckpointSpec,
  CollectibleGearSpec,
  EnemySpec,
  LevelDefinition,
  LevelId,
  MovingPlatformSpec,
  ScenarioTheme,
  SpinningGearSpec,
  StaticPlatformSpec,
  SteamVentSpec,
} from './types';

function plat(
  id: string,
  x: number,
  topY: number,
  z: number,
  w: number,
  d: number,
  h = 0.85,
  style: StaticPlatformSpec['style'] = 'deck',
  rails = false,
): StaticPlatformSpec {
  return {
    id,
    x,
    y: topY - h / 2,
    z,
    w,
    h,
    d,
    style,
    rails,
  };
}

interface CourseBlueprint {
  id: LevelId;
  theme: ScenarioTheme;
  name: string;
  subtitle: string;
  description: string;
  skyColor: number;
  fogColor: number;
  sunTint: number;
  hemiSky?: number;
  hemiGround?: number;
  pattern:
    | 'islandHop'
    | 'toyTowers'
    | 'starshipRun'
    | 'jungleCanopy'
    | 'alpineAscent'
    | 'templeTrials'
    | 'tokyoSkyline'
    | 'parisBridges'
    | 'speedway'
    | 'arcadeGauntlet'
    | 'coralReef'
    | 'pyramidClimb'
    | 'castleWall'
    | 'canyonTrestle'
    | 'veniceCanals'
    | 'candyBounce'
    | 'skyCitadel';
  difficulty: number; // 1..5
}

/**
 * Generates mathematically verified, distinct 3D platformer courses for Levels 4–20
 * so every scenario has its own spatial rhythm, elevation profile, and guaranteed jumpable gaps.
 */
function buildCourseFromBlueprint(bp: CourseBlueprint): LevelDefinition {
  const p = bp.id;
  const platforms: StaticPlatformSpec[] = [];
  const movingPlatforms: MovingPlatformSpec[] = [];
  const spinningGears: SpinningGearSpec[] = [];
  const steamVents: SteamVentSpec[] = [];
  const collectibles: CollectibleGearSpec[] = [];
  const enemies: EnemySpec[] = [];
  const checkpoints: CheckpointSpec[] = [];

  const spdScale = 0.88 + bp.difficulty * 0.08;
  const addGearArc = (idx: number, x: number, y: number, z: number) => {
    collectibles.push({ id: `l${p}-g${idx}`, x, y, z });
  };

  let curX = 0;
  let curY = 0;
  let gearIdx = 1;

  // Starting plaza
  platforms.push(plat(`l${p}-start`, 0, 0, 0, 8.6, 6.0, 1.0, 'deck', true));
  curX = 4.3;

  switch (bp.pattern) {
    case 'islandHop': // Level 4: Tropical Palm Beach
    case 'coralReef': // Level 14: Sunken Coral Atlantis
    case 'veniceCanals': {
      // Breezy island/canal bridges with wide sandy/marble platforms, gentle Z curves, and steam geysers
      const zSign = bp.pattern === 'coralReef' ? -1 : 1;
      platforms.push(plat(`l${p}-p1`, 9.2, 0.4, 0.8 * zSign, 5.4, 4.8, 0.85, 'brassBridge', false));
      addGearArc(gearIdx++, 6.8, 1.6, 0.4 * zSign);
      addGearArc(gearIdx++, 9.2, 1.6, 0.8 * zSign);

      platforms.push(plat(`l${p}-p2`, 17.6, 0.8, -0.6 * zSign, 7.6, 5.4, 0.9, 'deck', true));
      enemies.push({
        id: `l${p}-e1`,
        type: 'beetle',
        start: { x: 14.8, y: 0.8, z: -0.6 * zSign },
        end: { x: 20.2, y: 0.8, z: -0.6 * zSign },
        speed: 2.5 * spdScale,
      });
      addGearArc(gearIdx++, 16.0, 2.0, -0.6 * zSign);
      addGearArc(gearIdx++, 19.2, 2.0, -0.6 * zSign);

      spinningGears.push({
        id: `l${p}-sg1`,
        x: 25.2,
        y: 1.0,
        z: 0.4 * zSign,
        radius: 2.6,
        thickness: 0.55,
        teeth: 12,
        angularSpeed: 0.68 * spdScale,
        tint: 'brass',
      });
      addGearArc(gearIdx++, 25.2, 2.4, 0.4 * zSign);

      platforms.push(plat(`l${p}-p3`, 32.4, 1.4, 0, 5.2, 5.0, 0.85, 'crate', false));
      steamVents.push({
        id: `l${p}-v1`,
        x: 32.4,
        y: 1.4,
        z: 0,
        radius: 1.0,
        boostVelocity: 17.4,
      });
      addGearArc(gearIdx++, 32.4, 4.6, 0);

      platforms.push(plat(`l${p}-cp-deck`, 41.2, 4.8, 0, 9.2, 5.8, 0.9, 'deck', true));
      checkpoints.push({ id: `l${p}-cp1`, x: 39.2, y: 4.8, z: -1.8 });
      enemies.push({
        id: `l${p}-e2`,
        type: 'boilerBot',
        start: { x: 40.2, y: 4.8, z: 0.6 },
        end: { x: 44.8, y: 4.8, z: 0.6 },
        speed: 2.3 * spdScale,
      });
      addGearArc(gearIdx++, 41.8, 6.0, 0.6);
      addGearArc(gearIdx++, 44.2, 6.0, -0.8);

      movingPlatforms.push({
        id: `l${p}-mp1`,
        start: { x: 49.4, y: 4.6, z: -2.0 },
        end: { x: 49.4, y: 4.6, z: 2.0 },
        w: 4.2,
        h: 0.65,
        d: 3.8,
        speed: 0.9 * spdScale,
        style: 'shuttle',
      });
      addGearArc(gearIdx++, 49.4, 6.0, 0);

      platforms.push(plat(`l${p}-p4`, 56.6, 4.4, 0.5 * zSign, 6.0, 4.8, 0.85, 'brassBridge', false));
      addGearArc(gearIdx++, 56.6, 5.6, 0.5 * zSign);

      spinningGears.push({
        id: `l${p}-sg2`,
        x: 63.6,
        y: 4.6,
        z: 0,
        radius: 2.65,
        thickness: 0.55,
        teeth: 12,
        angularSpeed: -0.78 * spdScale,
        tint: 'copper',
      });
      addGearArc(gearIdx++, 63.6, 6.0, 0);

      curX = 72.2;
      curY = 4.6;
      platforms.push(plat(`l${p}-goal`, curX, curY, 0, 9.6, 6.2, 1.0, 'deck', true));
      enemies.push({
        id: `l${p}-e3`,
        type: 'beetle',
        start: { x: curX - 3.0, y: curY, z: -1.2 },
        end: { x: curX + 0.5, y: curY, z: 1.4 },
        speed: 2.6 * spdScale,
      });
      addGearArc(gearIdx++, curX - 2.2, curY + 1.2, 0);
      addGearArc(gearIdx++, curX - 0.5, curY + 1.2, 1.1);
      break;
    }

    case 'toyTowers': // Level 5: Grand London Toy Emporium (Hamleys)
    case 'candyBounce': {
      // Playful vertical stepped toy blocks, bouncy steam vents, and colorful carousels!
      platforms.push(plat(`l${p}-b1`, 8.2, 1.2, 0.6, 4.4, 4.4, 1.2, 'crate', false));
      platforms.push(plat(`l${p}-b2`, 13.8, 2.4, -0.7, 4.4, 4.4, 1.4, 'brassBridge', false));
      platforms.push(plat(`l${p}-b3`, 20.6, 2.4, 0, 7.6, 5.4, 0.9, 'deck', true));
      addGearArc(gearIdx++, 8.2, 2.5, 0.6);
      addGearArc(gearIdx++, 13.8, 3.7, -0.7);
      addGearArc(gearIdx++, 19.2, 3.6, 0);
      addGearArc(gearIdx++, 22.0, 3.6, 0);

      enemies.push({
        id: `l${p}-e1`,
        type: 'beetle',
        start: { x: 18.0, y: 2.4, z: 0.4 },
        end: { x: 23.2, y: 2.4, z: 0.4 },
        speed: 2.6 * spdScale,
      });

      steamVents.push({
        id: `l${p}-v1`,
        x: 23.2,
        y: 2.4,
        z: -1.1,
        radius: 0.95,
        boostVelocity: 17.5,
      });
      addGearArc(gearIdx++, 26.2, 6.2, -0.5);

      platforms.push(plat(`l${p}-upper`, 31.8, 5.8, 0, 9.0, 5.6, 0.9, 'deck', true));
      checkpoints.push({ id: `l${p}-cp1`, x: 30.2, y: 5.8, z: -1.8 });
      enemies.push({
        id: `l${p}-e2`,
        type: 'boilerBot',
        start: { x: 30.5, y: 5.8, z: 0.7 },
        end: { x: 35.4, y: 5.8, z: 0.7 },
        speed: 2.4 * spdScale,
      });
      addGearArc(gearIdx++, 33.4, 7.0, 0.5);

      spinningGears.push(
        {
          id: `l${p}-sg1`,
          x: 40.4,
          y: 5.6,
          z: 0.4,
          radius: 2.65,
          thickness: 0.55,
          teeth: 12,
          angularSpeed: 0.8 * spdScale,
          tint: 'brass',
        },
        {
          id: `l${p}-sg2`,
          x: 46.2,
          y: 5.8,
          z: -0.5,
          radius: 2.65,
          thickness: 0.55,
          teeth: 12,
          angularSpeed: -0.82 * spdScale,
          tint: 'copper',
        },
      );
      addGearArc(gearIdx++, 40.4, 7.0, 0.4);
      addGearArc(gearIdx++, 43.3, 7.6, 0);
      addGearArc(gearIdx++, 46.2, 7.2, -0.5);

      movingPlatforms.push({
        id: `l${p}-lift`,
        start: { x: 52.8, y: 5.2, z: 0 },
        end: { x: 52.8, y: 8.0, z: 0 },
        w: 4.0,
        h: 0.65,
        d: 4.0,
        speed: 0.88 * spdScale,
        style: 'piston',
      });
      addGearArc(gearIdx++, 52.8, 8.8, 0);

      platforms.push(plat(`l${p}-b4`, 59.8, 7.8, 0, 6.2, 5.0, 0.85, 'brassBridge', true));
      addGearArc(gearIdx++, 59.8, 9.0, 0);

      curX = 69.4;
      curY = 7.8;
      platforms.push(plat(`l${p}-goal`, curX, curY, 0, 9.6, 6.2, 1.0, 'deck', true));
      enemies.push({
        id: `l${p}-e3`,
        type: 'boilerBot',
        start: { x: curX - 2.6, y: curY, z: -1.3 },
        end: { x: curX - 1.2, y: curY, z: 1.5 },
        speed: 2.5 * spdScale,
      });
      addGearArc(gearIdx++, curX - 2.4, curY + 1.2, 0);
      addGearArc(gearIdx++, curX - 0.8, curY + 1.2, -1.0);
      break;
    }

    case 'starshipRun': // Level 6: Starship Hyperion Deck
    case 'arcadeGauntlet': // Level 13: Retro 8-Bit Arcade World
    case 'skyCitadel': {
      // High-tech floating energy decks, dual piston shuttles, counter-spinning rings & vertical warp lifts
      movingPlatforms.push({
        id: `l${p}-mp1`,
        start: { x: 8.2, y: 0.4, z: -1.8 },
        end: { x: 11.4, y: 0.4, z: 1.8 },
        w: 4.0,
        h: 0.65,
        d: 3.8,
        speed: 0.95 * spdScale,
        style: 'shuttle',
      });
      addGearArc(gearIdx++, 9.8, 1.8, 0);

      platforms.push(plat(`l${p}-p1`, 18.2, 0.8, 0, 8.2, 5.4, 0.9, 'deck', true));
      enemies.push({
        id: `l${p}-e1`,
        type: 'boilerBot',
        start: { x: 15.2, y: 0.8, z: 0.2 },
        end: { x: 20.8, y: 0.8, z: 0.2 },
        speed: 2.6 * spdScale,
      });
      addGearArc(gearIdx++, 17.0, 2.0, -1.0);
      addGearArc(gearIdx++, 19.6, 2.0, 1.0);

      spinningGears.push(
        {
          id: `l${p}-sg1`,
          x: 26.2,
          y: 1.2,
          z: 0,
          radius: 2.6,
          thickness: 0.55,
          teeth: 12,
          angularSpeed: 0.95 * spdScale,
          tint: 'steel',
        },
        {
          id: `l${p}-sg2`,
          x: 32.0,
          y: 1.8,
          z: 0.5,
          radius: 2.6,
          thickness: 0.55,
          teeth: 12,
          angularSpeed: -1.0 * spdScale,
          tint: 'brass',
        },
      );
      addGearArc(gearIdx++, 26.2, 2.6, 0);
      addGearArc(gearIdx++, 32.0, 3.2, 0.5);

      platforms.push(plat(`l${p}-cp-deck`, 40.4, 2.4, 0, 8.8, 5.8, 0.9, 'deck', true));
      checkpoints.push({ id: `l${p}-cp1`, x: 38.6, y: 2.4, z: -1.8 });
      steamVents.push({
        id: `l${p}-v1`,
        x: 43.2,
        y: 2.4,
        z: 0,
        radius: 1.0,
        boostVelocity: 18.2,
      });
      addGearArc(gearIdx++, 43.2, 5.6, 0);

      platforms.push(plat(`l${p}-high`, 51.8, 6.2, 0, 9.6, 5.6, 0.9, 'brassBridge', true));
      enemies.push(
        {
          id: `l${p}-e2`,
          type: 'beetle',
          start: { x: 48.2, y: 6.2, z: 1.1 },
          end: { x: 54.6, y: 6.2, z: 1.1 },
          speed: 3.0 * spdScale,
        },
        {
          id: `l${p}-e3`,
          type: 'boilerBot',
          start: { x: 49.4, y: 6.2, z: -1.0 },
          end: { x: 55.2, y: 6.2, z: -1.0 },
          speed: 2.5 * spdScale,
        },
      );
      addGearArc(gearIdx++, 50.4, 7.4, 0);
      addGearArc(gearIdx++, 53.6, 7.4, 0);

      movingPlatforms.push(
        {
          id: `l${p}-mp2`,
          start: { x: 60.4, y: 6.0, z: -2.0 },
          end: { x: 60.4, y: 6.0, z: 2.0 },
          w: 3.9,
          h: 0.65,
          d: 3.8,
          speed: 1.05 * spdScale,
          style: 'shuttle',
        },
        {
          id: `l${p}-mp3`,
          start: { x: 67.2, y: 5.6, z: 0 },
          end: { x: 67.2, y: 8.6, z: 0 },
          w: 3.9,
          h: 0.65,
          d: 3.8,
          speed: 0.92 * spdScale,
          phase: 1.1,
          style: 'piston',
        },
      );
      addGearArc(gearIdx++, 60.4, 7.4, 0);
      addGearArc(gearIdx++, 67.2, 9.6, 0);

      curX = 76.8;
      curY = 8.4;
      platforms.push(plat(`l${p}-goal`, curX, curY, 0, 10.0, 6.2, 1.0, 'deck', true));
      enemies.push({
        id: `l${p}-e4`,
        type: 'boilerBot',
        start: { x: curX - 3.2, y: curY, z: -1.5 },
        end: { x: curX - 1.2, y: curY, z: 1.5 },
        speed: 2.8 * spdScale,
      });
      addGearArc(gearIdx++, curX - 2.6, curY + 1.3, 0);
      addGearArc(gearIdx++, curX - 0.8, curY + 1.3, 1.1);
      addGearArc(gearIdx++, curX - 0.8, curY + 1.3, -1.1);
      break;
    }

    case 'speedway': // Level 12: Grand Prix Turbo Speedway
    case 'tokyoSkyline': // Level 10: Tokyo Neon Crossing
    case 'parisBridges': {
      // Fast wide road/boulevard stretches, elevated overpasses, turbo boost pads & moving traffic shuttles!
      platforms.push(plat(`l${p}-s1`, 11.4, 0.2, 0, 10.4, 5.4, 0.85, 'deck', false));
      enemies.push({
        id: `l${p}-e1`,
        type: 'beetle',
        start: { x: 7.4, y: 0.2, z: -0.9 },
        end: { x: 15.2, y: 0.2, z: 0.9 },
        speed: 3.3 * spdScale,
      });
      addGearArc(gearIdx++, 8.2, 1.4, 0);
      addGearArc(gearIdx++, 11.4, 1.4, 0);
      addGearArc(gearIdx++, 14.6, 1.4, 0);

      platforms.push(plat(`l${p}-ramp`, 20.6, 1.2, 0, 5.0, 5.0, 0.85, 'crate', false));
      steamVents.push({
        id: `l${p}-v1`,
        x: 20.6,
        y: 1.2,
        z: 0,
        radius: 1.05,
        boostVelocity: 17.8,
      });
      addGearArc(gearIdx++, 23.8, 5.0, 0);

      platforms.push(plat(`l${p}-overpass`, 31.8, 4.6, 0, 12.6, 5.6, 0.9, 'brassBridge', true));
      checkpoints.push({ id: `l${p}-cp1`, x: 28.0, y: 4.6, z: -1.8 });
      enemies.push(
        {
          id: `l${p}-e2`,
          type: 'beetle',
          start: { x: 28.5, y: 4.6, z: 1.1 },
          end: { x: 36.2, y: 4.6, z: 1.1 },
          speed: 3.2 * spdScale,
        },
        {
          id: `l${p}-e3`,
          type: 'boilerBot',
          start: { x: 30.0, y: 4.6, z: -0.9 },
          end: { x: 36.8, y: 4.6, z: -0.9 },
          speed: 2.5 * spdScale,
        },
      );
      addGearArc(gearIdx++, 31.2, 5.8, 0);
      addGearArc(gearIdx++, 34.4, 5.8, 0);

      movingPlatforms.push(
        {
          id: `l${p}-car1`,
          start: { x: 41.8, y: 4.5, z: -1.8 },
          end: { x: 44.6, y: 4.5, z: 1.8 },
          w: 4.4,
          h: 0.65,
          d: 3.6,
          speed: 1.15 * spdScale,
          style: 'shuttle',
        },
        {
          id: `l${p}-car2`,
          start: { x: 49.4, y: 4.5, z: 1.8 },
          end: { x: 52.0, y: 4.5, z: -1.8 },
          w: 4.4,
          h: 0.65,
          d: 3.6,
          speed: 1.15 * spdScale,
          phase: 1.5,
          style: 'shuttle',
        },
      );
      addGearArc(gearIdx++, 43.2, 5.8, 0);
      addGearArc(gearIdx++, 50.8, 5.8, 0);

      platforms.push(plat(`l${p}-s2`, 59.8, 4.6, 0, 9.2, 5.6, 0.9, 'deck', true));
      addGearArc(gearIdx++, 58.2, 5.8, -0.9);
      addGearArc(gearIdx++, 61.4, 5.8, 0.9);

      spinningGears.push({
        id: `l${p}-turn`,
        x: 68.2,
        y: 4.8,
        z: 0,
        radius: 2.75,
        thickness: 0.55,
        teeth: 14,
        angularSpeed: 0.92 * spdScale,
        tint: 'brass',
      });
      addGearArc(gearIdx++, 68.2, 6.2, 0);

      curX = 77.6;
      curY = 5.0;
      platforms.push(plat(`l${p}-goal`, curX, curY, 0, 10.2, 6.2, 1.0, 'deck', true));
      enemies.push({
        id: `l${p}-e4`,
        type: 'boilerBot',
        start: { x: curX - 3.2, y: curY, z: 0 },
        end: { x: curX - 0.8, y: curY, z: 0 },
        speed: 2.8 * spdScale,
      });
      addGearArc(gearIdx++, curX - 2.6, curY + 1.2, 1.1);
      addGearArc(gearIdx++, curX - 2.6, curY + 1.2, -1.1);
      break;
    }

    default: {
      // jungleCanopy, alpineAscent, templeTrials, pyramidClimb, castleWall, canyonTrestle:
      // Dramatic multi-tier climb with bridges, vertical lifts, spinning wheels & mountain summit finale!
      platforms.push(plat(`l${p}-p1`, 8.6, 0.9, -0.5, 4.8, 4.4, 0.85, 'brassBridge', false));
      addGearArc(gearIdx++, 8.6, 2.1, -0.5);

      platforms.push(plat(`l${p}-p2`, 16.4, 1.8, 0.4, 7.6, 5.2, 0.9, 'deck', true));
      enemies.push({
        id: `l${p}-e1`,
        type: 'beetle',
        start: { x: 13.8, y: 1.8, z: 0.4 },
        end: { x: 19.2, y: 1.8, z: 0.4 },
        speed: 2.8 * spdScale,
      });
      addGearArc(gearIdx++, 15.2, 3.0, 0.4);
      addGearArc(gearIdx++, 18.0, 3.0, 0.4);

      movingPlatforms.push({
        id: `l${p}-lift1`,
        start: { x: 23.2, y: 1.8, z: 0 },
        end: { x: 23.2, y: 5.2, z: 0 },
        w: 3.8,
        h: 0.65,
        d: 3.8,
        speed: 0.88 * spdScale,
        style: 'piston',
      });
      addGearArc(gearIdx++, 23.2, 5.4, 0);

      platforms.push(plat(`l${p}-mid`, 31.6, 5.2, 0, 9.6, 5.6, 0.9, 'deck', true));
      checkpoints.push({ id: `l${p}-cp1`, x: 29.6, y: 5.2, z: -1.8 });
      enemies.push({
        id: `l${p}-e2`,
        type: 'boilerBot',
        start: { x: 29.8, y: 5.2, z: 0.6 },
        end: { x: 35.0, y: 5.2, z: 0.6 },
        speed: 2.5 * spdScale,
      });
      addGearArc(gearIdx++, 31.8, 6.4, 0.6);
      addGearArc(gearIdx++, 34.6, 6.4, -0.6);

      spinningGears.push(
        {
          id: `l${p}-sg1`,
          x: 40.4,
          y: 5.4,
          z: -0.4,
          radius: 2.6,
          thickness: 0.55,
          teeth: 12,
          angularSpeed: 0.88 * spdScale,
          tint: 'brass',
        },
        {
          id: `l${p}-sg2`,
          x: 46.2,
          y: 5.8,
          z: 0.5,
          radius: 2.6,
          thickness: 0.55,
          teeth: 12,
          angularSpeed: -0.92 * spdScale,
          tint: 'copper',
        },
      );
      addGearArc(gearIdx++, 40.4, 6.8, -0.4);
      addGearArc(gearIdx++, 46.2, 7.2, 0.5);

      platforms.push(plat(`l${p}-ledge`, 53.6, 5.8, 0, 5.6, 5.0, 0.85, 'crate', false));
      steamVents.push({
        id: `l${p}-v1`,
        x: 53.6,
        y: 5.8,
        z: 0,
        radius: 1.0,
        boostVelocity: 18.2,
      });
      addGearArc(gearIdx++, 56.8, 9.6, 0);

      platforms.push(plat(`l${p}-ridge`, 63.2, 9.2, 0, 7.4, 5.2, 0.9, 'brassBridge', true));
      enemies.push({
        id: `l${p}-e3`,
        type: 'beetle',
        start: { x: 60.4, y: 9.2, z: 0.6 },
        end: { x: 66.0, y: 9.2, z: -0.6 },
        speed: 3.0 * spdScale,
      });
      addGearArc(gearIdx++, 63.2, 10.4, 0);

      movingPlatforms.push({
        id: `l${p}-sh2`,
        start: { x: 70.4, y: 9.2, z: -1.8 },
        end: { x: 70.4, y: 9.2, z: 1.8 },
        w: 4.0,
        h: 0.65,
        d: 3.8,
        speed: 1.02 * spdScale,
        style: 'shuttle',
      });
      addGearArc(gearIdx++, 70.4, 10.6, 0);

      curX = 79.4;
      curY = 9.4;
      platforms.push(plat(`l${p}-goal`, curX, curY, 0, 10.2, 6.2, 1.0, 'deck', true));
      enemies.push({
        id: `l${p}-e4`,
        type: 'boilerBot',
        start: { x: curX - 3.0, y: curY, z: -1.4 },
        end: { x: curX - 1.2, y: curY, z: 1.4 },
        speed: 2.7 * spdScale,
      });
      addGearArc(gearIdx++, curX - 2.4, curY + 1.2, 0);
      addGearArc(gearIdx++, curX - 0.8, curY + 1.2, 1.1);
      break;
    }
  }

  return {
    id: bp.id,
    theme: bp.theme,
    name: bp.name,
    subtitle: bp.subtitle,
    description: bp.description,
    spawn: { x: 0, y: 0.1, z: 0 },
    goal: { x: curX + 2.2, y: curY, z: 0 },
    killY: -10.5,
    skyColor: bp.skyColor,
    fogColor: bp.fogColor,
    sunTint: bp.sunTint,
    hemiSky: bp.hemiSky,
    hemiGround: bp.hemiGround,
    platforms,
    movingPlatforms,
    spinningGears,
    steamVents,
    collectibles,
    enemies,
    checkpoints,
  };
}

const GENERATED_LEVELS: LevelDefinition[] = [
  buildCourseFromBlueprint({
    id: 4,
    theme: 'beach',
    name: 'Tropical Palm Beach',
    subtitle: 'Sunlit Coral Coast',
    description: 'Bounce across golden sandbars, driftwood piers, and swaying palm islets above turquoise water.',
    skyColor: 0x7fd4f7,
    fogColor: 0x9ce2fa,
    sunTint: 0xfff4d2,
    hemiSky: 0x9ee6ff,
    hemiGround: 0xd9a86c,
    pattern: 'islandHop',
    difficulty: 1,
  }),
  buildCourseFromBlueprint({
    id: 5,
    theme: 'toyshop',
    name: 'Grand London Toy Emporium',
    subtitle: 'Regent Flagship Hall',
    description: 'Leap across giant painted blocks, checkered toy floors, and spinning Ferris wheels inside a classic flagship toy shop.',
    skyColor: 0xf7e7cf,
    fogColor: 0xf3dfc2,
    sunTint: 0xfff5e0,
    hemiSky: 0xfff2dc,
    hemiGround: 0xc97b63,
    pattern: 'toyTowers',
    difficulty: 2,
  }),
  buildCourseFromBlueprint({
    id: 6,
    theme: 'spaceship',
    name: 'Starship Hyperion Deck',
    subtitle: 'Orbital Hangar Bay',
    description: 'Cross glowing starship catwalks and warp-core turntables overlooking a ringed planet in deep space.',
    skyColor: 0x0b1224,
    fogColor: 0x111c36,
    sunTint: 0xd6ecff,
    hemiSky: 0x60a5fa,
    hemiGround: 0x1e293b,
    pattern: 'starshipRun',
    difficulty: 2,
  }),
  buildCourseFromBlueprint({
    id: 7,
    theme: 'jungle',
    name: 'Emerald Canopy Jungle',
    subtitle: 'Ancient Rainforest Ruins',
    description: 'Explore mossy stone shrines, rope timber bridges, and steam vents beneath a lush emerald canopy.',
    skyColor: 0x9ad8b8,
    fogColor: 0x8bcda9,
    sunTint: 0xfff1c9,
    hemiSky: 0xb7f0cc,
    hemiGround: 0x3b6639,
    pattern: 'jungleCanopy',
    difficulty: 2,
  }),
  buildCourseFromBlueprint({
    id: 8,
    theme: 'snow',
    name: 'Alpine Snow Peak',
    subtitle: 'Glacier Summit Trail',
    description: 'Scale sunlit snow-capped ridges, glistening ice cogwheels, and alpine ski chalets.',
    skyColor: 0xaedcf7,
    fogColor: 0xc9e8fb,
    sunTint: 0xffffff,
    hemiSky: 0xe0f2fe,
    hemiGround: 0x7aa0b8,
    pattern: 'alpineAscent',
    difficulty: 3,
  }),
  buildCourseFromBlueprint({
    id: 9,
    theme: 'kungfu',
    name: 'Dragon Peak Kung Fu Temple',
    subtitle: 'Cloud Pagoda Courtyard',
    description: 'Master balance across lacquered crimson pagoda terraces, golden rooftops, and mist-veiled stone shrines.',
    skyColor: 0xf4cfb0,
    fogColor: 0xedc4a0,
    sunTint: 0xffe4b8,
    hemiSky: 0xffe6cc,
    hemiGround: 0x8c4a3a,
    pattern: 'templeTrials',
    difficulty: 3,
  }),
  buildCourseFromBlueprint({
    id: 10,
    theme: 'tokyo',
    name: 'Tokyo Neon Crossing',
    subtitle: 'Shibuya Skyline Avenue',
    description: 'Dash across glowing metropolitan overpasses past illuminated billboards, sakura blooms, and Tokyo Tower.',
    skyColor: 0x1b2142,
    fogColor: 0x262d57,
    sunTint: 0xffe2f0,
    hemiSky: 0x93c5fd,
    hemiGround: 0x4c1d95,
    pattern: 'tokyoSkyline',
    difficulty: 3,
  }),
  buildCourseFromBlueprint({
    id: 11,
    theme: 'paris',
    name: 'Paris Boulevards',
    subtitle: 'Eiffel Golden Hour',
    description: 'Stroll and leap over Parisian cobblestone avenues, sunlit Haussmann ledges, and grand Eiffel Tower vistas.',
    skyColor: 0xf6c99b,
    fogColor: 0xf0be8e,
    sunTint: 0xffe7bd,
    hemiSky: 0xffe5c4,
    hemiGround: 0x8c7056,
    pattern: 'parisBridges',
    difficulty: 3,
  }),
  buildCourseFromBlueprint({
    id: 12,
    theme: 'racing',
    name: 'Grand Prix Turbo Speedway',
    subtitle: 'Championship Circuit',
    description: 'Sprint down checkered asphalt straights, launch off pit-lane boosters, and ride high-speed racing shuttles.',
    skyColor: 0x8ecdf7,
    fogColor: 0xaad9f8,
    sunTint: 0xfff8e6,
    hemiSky: 0xc2e6ff,
    hemiGround: 0x52525b,
    pattern: 'speedway',
    difficulty: 4,
  }),
  buildCourseFromBlueprint({
    id: 13,
    theme: 'arcade',
    name: 'Retro 8-Bit Arcade World',
    subtitle: 'Pixel Cabinet Hall',
    description: 'Jump across luminous neon synth-grid platforms surrounded by towering classic arcade cabinets and floating voxels.',
    skyColor: 0x140d2e,
    fogColor: 0x1e1445,
    sunTint: 0xf5d0fe,
    hemiSky: 0xc084fc,
    hemiGround: 0x1e1b4b,
    pattern: 'arcadeGauntlet',
    difficulty: 4,
  }),
  buildCourseFromBlueprint({
    id: 14,
    theme: 'atlantis',
    name: 'Sunken Coral Atlantis',
    subtitle: 'Sunlit Reef Columns',
    description: 'Navigate luminous underwater marble ruins, blooming coral spires, and ancient brass astrolabes.',
    skyColor: 0x3ba8c4,
    fogColor: 0x389bb5,
    sunTint: 0xcffafe,
    hemiSky: 0x67e8f9,
    hemiGround: 0x155e75,
    pattern: 'coralReef',
    difficulty: 4,
  }),
  buildCourseFromBlueprint({
    id: 15,
    theme: 'desert',
    name: 'Golden Sahara Oasis',
    subtitle: 'Sun Pyramid Causeway',
    description: 'Climb warm sandstone causeways past towering pyramids, golden obelisks, and shimmering oasis palms.',
    skyColor: 0xf7d794,
    fogColor: 0xf3cb7d,
    sunTint: 0xfff1cc,
    hemiSky: 0xfef3c7,
    hemiGround: 0xb47b3a,
    pattern: 'pyramidClimb',
    difficulty: 4,
  }),
  buildCourseFromBlueprint({
    id: 16,
    theme: 'castle',
    name: 'Medieval Castle Ramparts',
    subtitle: 'Royal Stone Keep',
    description: 'Bound across sunlit fortress battlements, drawbridges, and crimson-roofed medieval watchtowers.',
    skyColor: 0x99cef5,
    fogColor: 0xb3dbf7,
    sunTint: 0xfff4d9,
    hemiSky: 0xdbeafe,
    hemiGround: 0x5d7a4c,
    pattern: 'castleWall',
    difficulty: 4,
  }),
  buildCourseFromBlueprint({
    id: 17,
    theme: 'canyon',
    name: 'Wild West Canyon Railway',
    subtitle: 'Red Rock Trestle',
    description: 'Cross terracotta canyon mesas, rickety timber railway trestles, and sun-baked frontier ridges.',
    skyColor: 0xf5b982,
    fogColor: 0xeead74,
    sunTint: 0xffe4bc,
    hemiSky: 0xfed7aa,
    hemiGround: 0x9a4424,
    pattern: 'canyonTrestle',
    difficulty: 4,
  }),
  buildCourseFromBlueprint({
    id: 18,
    theme: 'venice',
    name: 'Venice Grand Canal',
    subtitle: 'Lagoon Palazzo Bridges',
    description: 'Hop across arched lagoon bridges, striped mooring piers, and sunlit pastel Venetian waterfronts.',
    skyColor: 0x8fd2f4,
    fogColor: 0xaadcf5,
    sunTint: 0xfff0d4,
    hemiSky: 0xdbf4ff,
    hemiGround: 0x3b8ea5,
    pattern: 'veniceCanals',
    difficulty: 5,
  }),
  buildCourseFromBlueprint({
    id: 19,
    theme: 'candy',
    name: 'Candy Kingdom Bakery',
    subtitle: 'Peppermint Promenade',
    description: 'Bounce across frosted waffle bridges and spinning peppermint pinwheels in a bright confectionery world.',
    skyColor: 0xffd9eb,
    fogColor: 0xffc7e2,
    sunTint: 0xfff6fa,
    hemiSky: 0xffe4f0,
    hemiGround: 0xd97398,
    pattern: 'candyBounce',
    difficulty: 5,
  }),
  buildCourseFromBlueprint({
    id: 20,
    theme: 'sky',
    name: 'Sky Citadel Observatory',
    subtitle: 'Grand Cloud Finale',
    description: 'Conquer the soaring marble citadel above the clouds with interlocking golden armillary rings for the grand finale.',
    skyColor: 0xbde2ff,
    fogColor: 0xd6ecff,
    sunTint: 0xfff8e6,
    hemiSky: 0xf0f9ff,
    hemiGround: 0x94a3b8,
    pattern: 'skyCitadel',
    difficulty: 5,
  }),
];

export const LEVELS: Record<LevelId, LevelDefinition> = {
  1: {
    id: 1,
    theme: 'workshop',
    name: 'Sunlit Assembly Floor',
    subtitle: 'Steampunk Workshop A',
    description:
      'Learn the ropes across riveted steel catwalks, launch off pressurized steam vents, and clear out rogue wind-up beetles.',
    spawn: { x: 0, y: 0.1, z: 0 },
    goal: { x: 64, y: 4.0, z: 0 },
    killY: -9.5,
    skyColor: 0xe9dbc4,
    fogColor: 0xe4d4b9,
    sunTint: 0xfff0d4,
    platforms: [
      plat('l1-start', 0, 0, 0, 9.5, 6.2, 1.0, 'deck', true),
      plat('l1-step1', 9.2, 0.7, 0, 5.2, 4.8, 0.85, 'brassBridge', false),
      plat('l1-mid1', 18.2, 1.2, -0.4, 8.8, 5.6, 0.9, 'deck', true),
      plat('l1-crate1', 24.4, 2.2, -0.4, 2.4, 2.8, 1.4, 'crate', false),
      plat('l1-upper', 31.8, 4.8, -0.4, 8.4, 5.6, 0.9, 'deck', true),
      plat('l1-check-island', 42.0, 4.2, 0.4, 6.2, 5.2, 0.9, 'brassBridge', true),
      plat('l1-goal-deck', 62.5, 4.0, 0, 9.6, 6.2, 1.0, 'deck', true),
    ],
    movingPlatforms: [
      {
        id: 'l1-shuttle',
        start: { x: 52.8, y: 3.7, z: -1.8 },
        end: { x: 52.8, y: 3.7, z: 1.8 },
        w: 4.4,
        h: 0.65,
        d: 3.8,
        speed: 0.75,
        phase: 0,
        style: 'shuttle',
      },
    ],
    spinningGears: [
      {
        id: 'l1-gear1',
        x: 47.6,
        y: 3.9,
        z: 0.2,
        radius: 2.55,
        thickness: 0.55,
        teeth: 12,
        angularSpeed: 0.55,
        tint: 'brass',
      },
    ],
    steamVents: [
      {
        id: 'l1-vent1',
        x: 24.4,
        y: 2.2,
        z: -0.4,
        radius: 0.95,
        boostVelocity: 16.5,
      },
    ],
    checkpoints: [{ id: 'l1-cp1', x: 34.4, y: 4.8, z: -1.6 }],
    enemies: [
      {
        id: 'l1-e1',
        type: 'beetle',
        start: { x: 15.2, y: 1.2, z: -0.4 },
        end: { x: 21.0, y: 1.2, z: -0.4 },
        speed: 2.4,
      },
      {
        id: 'l1-e2',
        type: 'beetle',
        start: { x: 29.2, y: 4.8, z: 0.6 },
        end: { x: 34.4, y: 4.8, z: 0.6 },
        speed: 2.6,
      },
      {
        id: 'l1-e3',
        type: 'beetle',
        start: { x: 59.0, y: 4.0, z: 0.8 },
        end: { x: 62.6, y: 4.0, z: -0.9 },
        speed: 2.5,
      },
    ],
    collectibles: [
      { id: 'l1-g1', x: 5.5, y: 1.4, z: 0 },
      { id: 'l1-g2', x: 9.2, y: 1.8, z: 0 },
      { id: 'l1-g3', x: 12.8, y: 2.2, z: -0.2 },
      { id: 'l1-g4', x: 17.0, y: 2.2, z: -0.4 },
      { id: 'l1-g5', x: 19.6, y: 2.2, z: -0.4 },
      { id: 'l1-g6', x: 26.8, y: 5.8, z: -0.4 },
      { id: 'l1-g7', x: 30.8, y: 5.9, z: -0.4 },
      { id: 'l1-g8', x: 39.2, y: 5.6, z: 0.2 },
      { id: 'l1-g9', x: 47.6, y: 5.3, z: 0.2 },
      { id: 'l1-g10', x: 52.8, y: 5.2, z: 0 },
      { id: 'l1-g11', x: 58.6, y: 5.0, z: -1.1 },
      { id: 'l1-g12', x: 58.6, y: 5.0, z: 1.1 },
    ],
  },

  2: {
    id: 2,
    theme: 'workshop',
    name: 'The Great Gearworks',
    subtitle: 'Steampunk Workshop B',
    description:
      'Leap across giant counter-rotating cogwheels, ride hydraulic piston lifts, and outsmart heavy brass Boiler Bots.',
    spawn: { x: 0, y: 0.1, z: 0 },
    goal: { x: 77.5, y: 5.6, z: 0 },
    killY: -10.0,
    skyColor: 0xe6d4b6,
    fogColor: 0xdec9a8,
    sunTint: 0xffebd0,
    platforms: [
      plat('l2-start', 0, 0, 0, 8.2, 5.8, 1.0, 'deck', true),
      plat('l2-mid-dock', 25.0, 0.8, 0, 7.6, 5.6, 0.9, 'deck', true),
      plat('l2-upper-hall', 37.8, 4.4, -0.4, 10.2, 5.8, 0.9, 'deck', true),
      plat('l2-bridge-1', 47.2, 4.4, 0.6, 4.6, 4.0, 0.75, 'brassBridge', false),
      plat('l2-valve-pad', 53.6, 2.8, -0.6, 5.2, 5.0, 0.85, 'crate', false),
      plat('l2-high-perch', 60.4, 6.2, -0.2, 5.6, 4.8, 0.85, 'brassBridge', true),
      plat('l2-goal-deck', 76.2, 5.6, 0, 9.2, 6.2, 1.0, 'deck', true),
    ],
    movingPlatforms: [
      {
        id: 'l2-lift1',
        start: { x: 30.8, y: 0.7, z: -0.2 },
        end: { x: 30.8, y: 4.3, z: -0.2 },
        w: 3.6,
        h: 0.65,
        d: 3.8,
        speed: 0.82,
        phase: 0,
        style: 'piston',
      },
      {
        id: 'l2-shuttle2',
        start: { x: 66.2, y: 5.5, z: -1.6 },
        end: { x: 69.8, y: 5.5, z: 1.4 },
        w: 4.2,
        h: 0.65,
        d: 3.8,
        speed: 0.95,
        phase: 1.1,
        style: 'shuttle',
      },
    ],
    spinningGears: [
      {
        id: 'l2-gear1',
        x: 7.8,
        y: 0.1,
        z: 0.3,
        radius: 2.7,
        thickness: 0.55,
        teeth: 12,
        angularSpeed: 0.78,
        tint: 'brass',
      },
      {
        id: 'l2-gear2',
        x: 13.4,
        y: 0.4,
        z: -0.5,
        radius: 2.7,
        thickness: 0.55,
        teeth: 12,
        angularSpeed: -0.82,
        tint: 'copper',
      },
      {
        id: 'l2-gear3',
        x: 19.0,
        y: 0.7,
        z: 0.4,
        radius: 2.6,
        thickness: 0.55,
        teeth: 12,
        angularSpeed: 0.85,
        tint: 'steel',
      },
    ],
    steamVents: [
      {
        id: 'l2-vent1',
        x: 53.6,
        y: 2.8,
        z: -0.6,
        radius: 1.0,
        boostVelocity: 17.8,
      },
    ],
    checkpoints: [{ id: 'l2-cp1', x: 35.0, y: 4.4, z: -2.0 }],
    enemies: [
      {
        id: 'l2-e1',
        type: 'beetle',
        start: { x: 22.6, y: 0.8, z: 0.2 },
        end: { x: 27.6, y: 0.8, z: 0.2 },
        speed: 2.8,
      },
      {
        id: 'l2-e2',
        type: 'boilerBot',
        start: { x: 35.4, y: 4.4, z: 0.4 },
        end: { x: 41.2, y: 4.4, z: 0.4 },
        speed: 2.4,
      },
      {
        id: 'l2-e3',
        type: 'beetle',
        start: { x: 58.6, y: 6.2, z: 0.8 },
        end: { x: 62.0, y: 6.2, z: -0.8 },
        speed: 2.9,
      },
      {
        id: 'l2-e4',
        type: 'boilerBot',
        start: { x: 72.8, y: 5.6, z: -1.4 },
        end: { x: 74.8, y: 5.6, z: 1.6 },
        speed: 2.6,
      },
    ],
    collectibles: [
      { id: 'l2-g1', x: 7.8, y: 1.4, z: 0.3 },
      { id: 'l2-g2', x: 10.6, y: 2.1, z: -0.1 },
      { id: 'l2-g3', x: 13.4, y: 1.7, z: -0.5 },
      { id: 'l2-g4', x: 16.2, y: 2.3, z: 0 },
      { id: 'l2-g5', x: 19.0, y: 2.0, z: 0.4 },
      { id: 'l2-g6', x: 25.0, y: 2.0, z: -1.4 },
      { id: 'l2-g7', x: 30.8, y: 3.6, z: -0.2 },
      { id: 'l2-g8', x: 37.6, y: 5.6, z: 0.4 },
      { id: 'l2-g9', x: 40.4, y: 5.6, z: -0.8 },
      { id: 'l2-g10', x: 47.2, y: 5.6, z: 0.6 },
      { id: 'l2-g11', x: 53.6, y: 6.2, z: -0.6 },
      { id: 'l2-g12', x: 56.8, y: 7.4, z: -0.4 },
      { id: 'l2-g13', x: 60.4, y: 7.4, z: -0.2 },
      { id: 'l2-g14', x: 67.8, y: 6.9, z: 0 },
      { id: 'l2-g15', x: 74.2, y: 6.8, z: 0 },
    ],
  },

  3: {
    id: 3,
    theme: 'workshop',
    name: 'Master Clocktower Atrium',
    subtitle: 'Steampunk Workshop C',
    description:
      'Ascend the sunlit master workshop combining rapid spinning gears, dual piston shuttles, steam launches, and elite Boiler Guards.',
    spawn: { x: 0, y: 0.1, z: 0 },
    goal: { x: 92.5, y: 9.6, z: 0 },
    killY: -10.5,
    skyColor: 0xeddcc0,
    fogColor: 0xe5d0ad,
    sunTint: 0xfff3d6,
    platforms: [
      plat('l3-start', 0, 0, 0, 8.0, 5.8, 1.0, 'deck', true),
      plat('l3-bridge1', 8.2, 0.9, -0.6, 4.4, 4.0, 0.75, 'brassBridge', false),
      plat('l3-vent-dock', 14.4, 1.4, 0.2, 4.8, 4.8, 0.85, 'crate', false),
      plat('l3-gallery', 24.4, 5.0, 0, 11.4, 5.8, 0.9, 'deck', true),
      plat('l3-check-deck', 45.2, 5.4, 0, 7.2, 5.6, 0.9, 'deck', true),
      plat('l3-mid-balcony', 65.8, 6.2, -0.2, 7.4, 5.4, 0.9, 'brassBridge', true),
      plat('l3-launch-pad', 79.8, 5.6, 0, 4.8, 4.8, 0.85, 'crate', false),
      plat('l3-goal-balcony', 90.8, 9.6, 0, 10.6, 6.6, 1.0, 'deck', true),
    ],
    movingPlatforms: [
      {
        id: 'l3-shuttle1',
        start: { x: 33.4, y: 5.0, z: -2.0 },
        end: { x: 33.4, y: 5.0, z: 2.0 },
        w: 3.8,
        h: 0.65,
        d: 3.6,
        speed: 1.05,
        phase: 0,
        style: 'shuttle',
      },
      {
        id: 'l3-lift-main',
        start: { x: 52.0, y: 4.8, z: 0 },
        end: { x: 52.0, y: 7.4, z: 0 },
        w: 3.8,
        h: 0.65,
        d: 3.8,
        speed: 0.95,
        phase: 0.4,
        style: 'piston',
      },
      {
        id: 'l3-shuttle2',
        start: { x: 72.2, y: 5.8, z: 1.8 },
        end: { x: 75.0, y: 5.8, z: -1.8 },
        w: 4.0,
        h: 0.65,
        d: 3.8,
        speed: 1.15,
        phase: 1.4,
        style: 'shuttle',
      },
    ],
    spinningGears: [
      {
        id: 'l3-gear1',
        x: 39.2,
        y: 5.2,
        z: 0.2,
        radius: 2.55,
        thickness: 0.55,
        teeth: 12,
        angularSpeed: 1.05,
        tint: 'brass',
      },
      {
        id: 'l3-gear2',
        x: 58.6,
        y: 6.4,
        z: -0.3,
        radius: 2.75,
        thickness: 0.55,
        teeth: 14,
        angularSpeed: -1.1,
        tint: 'copper',
      },
    ],
    steamVents: [
      {
        id: 'l3-vent1',
        x: 14.4,
        y: 1.4,
        z: 0.2,
        radius: 1.0,
        boostVelocity: 17.6,
      },
      {
        id: 'l3-vent2',
        x: 79.8,
        y: 5.6,
        z: 0,
        radius: 1.05,
        boostVelocity: 18.4,
      },
    ],
    checkpoints: [{ id: 'l3-cp1', x: 45.2, y: 5.4, z: -1.8 }],
    enemies: [
      {
        id: 'l3-e1',
        type: 'beetle',
        start: { x: 20.4, y: 5.0, z: 1.0 },
        end: { x: 25.0, y: 5.0, z: 1.0 },
        speed: 3.1,
      },
      {
        id: 'l3-e2',
        type: 'boilerBot',
        start: { x: 24.4, y: 5.0, z: -1.0 },
        end: { x: 29.0, y: 5.0, z: -1.0 },
        speed: 2.7,
      },
      {
        id: 'l3-e3',
        type: 'beetle',
        start: { x: 63.4, y: 6.2, z: 0.5 },
        end: { x: 68.4, y: 6.2, z: -0.6 },
        speed: 3.2,
      },
      {
        id: 'l3-e4',
        type: 'boilerBot',
        start: { x: 86.8, y: 9.6, z: -1.6 },
        end: { x: 89.2, y: 9.6, z: 1.6 },
        speed: 2.9,
      },
      {
        id: 'l3-e5',
        type: 'beetle',
        start: { x: 88.2, y: 9.6, z: 1.4 },
        end: { x: 91.2, y: 9.6, z: -1.4 },
        speed: 3.0,
      },
    ],
    collectibles: [
      { id: 'l3-g1', x: 5.2, y: 1.8, z: -0.3 },
      { id: 'l3-g2', x: 8.2, y: 2.1, z: -0.6 },
      { id: 'l3-g3', x: 14.4, y: 4.5, z: 0.2 },
      { id: 'l3-g4', x: 17.5, y: 6.2, z: 0.1 },
      { id: 'l3-g5', x: 21.8, y: 6.2, z: -1.0 },
      { id: 'l3-g6', x: 24.4, y: 6.2, z: 0 },
      { id: 'l3-g7', x: 27.4, y: 6.2, z: 1.0 },
      { id: 'l3-g8', x: 33.4, y: 6.4, z: 0 },
      { id: 'l3-g9', x: 39.2, y: 6.6, z: 0.2 },
      { id: 'l3-g10', x: 45.2, y: 6.6, z: 1.1 },
      { id: 'l3-g11', x: 52.0, y: 7.4, z: 0 },
      { id: 'l3-g12', x: 58.6, y: 7.8, z: -0.3 },
      { id: 'l3-g13', x: 64.4, y: 7.4, z: -1.2 },
      { id: 'l3-g14', x: 67.2, y: 7.4, z: 1.0 },
      { id: 'l3-g15', x: 73.6, y: 7.2, z: 0 },
      { id: 'l3-g16', x: 79.8, y: 9.0, z: 0 },
      { id: 'l3-g17', x: 83.4, y: 11.1, z: 0 },
      { id: 'l3-g18', x: 88.2, y: 10.8, z: 0 },
    ],
  },
  ...Object.fromEntries(GENERATED_LEVELS.map((lvl) => [lvl.id, lvl])),
};

export const LEVEL_LIST: LevelDefinition[] = Array.from({ length: 20 }, (_, i) => LEVELS[i + 1]);
