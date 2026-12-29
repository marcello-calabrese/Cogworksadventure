export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'levelComplete'
  | 'gameComplete'
  | 'gameOver';

export type LevelId = number;

export const TOTAL_LEVELS = 20;

export type ScenarioTheme =
  | 'workshop'
  | 'beach'
  | 'toyshop'
  | 'spaceship'
  | 'jungle'
  | 'snow'
  | 'kungfu'
  | 'tokyo'
  | 'paris'
  | 'racing'
  | 'arcade'
  | 'atlantis'
  | 'desert'
  | 'castle'
  | 'canyon'
  | 'venice'
  | 'candy'
  | 'sky';

export type TouchControlsMode = 'auto' | 'show' | 'hide';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface StaticPlatformSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  style?: 'deck' | 'brassBridge' | 'crate' | 'pipeDeck';
  rails?: boolean;
}

export interface MovingPlatformSpec {
  id: string;
  start: Vec3Tuple;
  end: Vec3Tuple;
  w: number;
  h: number;
  d: number;
  speed: number;
  phase?: number;
  style?: 'piston' | 'shuttle';
}

export interface SpinningGearSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  thickness: number;
  teeth: number;
  angularSpeed: number; // radians/sec around Y
  tint?: 'brass' | 'copper' | 'steel';
}

export interface SteamVentSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  radius: number;
  boostVelocity: number;
  cycleSeconds?: number;
  activeRatio?: number;
  phase?: number;
}

export interface CollectibleGearSpec {
  id: string;
  x: number;
  y: number;
  z: number;
  value?: number;
}

export interface EnemySpec {
  id: string;
  type: 'beetle' | 'boilerBot';
  start: Vec3Tuple;
  end: Vec3Tuple;
  speed: number;
  phase?: number;
}

export interface CheckpointSpec {
  id: string;
  x: number;
  y: number;
  z: number;
}

export interface LevelDefinition {
  id: LevelId;
  theme: ScenarioTheme;
  name: string;
  subtitle: string;
  description: string;
  spawn: Vec3Tuple;
  goal: Vec3Tuple;
  killY: number;
  skyColor: number;
  fogColor: number;
  sunTint: number;
  hemiSky?: number;
  hemiGround?: number;
  platforms: StaticPlatformSpec[];
  movingPlatforms: MovingPlatformSpec[];
  spinningGears: SpinningGearSpec[];
  steamVents: SteamVentSpec[];
  collectibles: CollectibleGearSpec[];
  enemies: EnemySpec[];
  checkpoints: CheckpointSpec[];
}

export interface HudSnapshot {
  phase: GamePhase;
  levelId: LevelId;
  levelName: string;
  levelSubtitle: string;
  gearsCollected: number;
  gearsTotal: number;
  score: number;
  health: number;
  maxHealth: number;
  elapsedSeconds: number;
  checkpointReached: boolean;
  bannerText: string | null;
  enemiesDefeated: number;
}

export interface InputState {
  moveX: number;
  moveZ: number;
  jumpPressed: boolean;
  jumpBuffered: boolean;
  wrenchPressed: boolean;
  cameraYawDelta: number;
}

export interface LevelBestRecord {
  bestScore: number;
  bestTime: number;
  bestGears: number;
  totalGears: number;
}

export interface ProgressData {
  highestUnlockedLevel: LevelId;
  completedLevels: LevelId[];
  records: Record<number, LevelBestRecord>;
  muted: boolean;
  touchControlsMode: TouchControlsMode;
}
