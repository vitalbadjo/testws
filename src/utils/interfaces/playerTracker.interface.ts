import type { IGameServer } from './gameServer.interface';
import type {
  IColor,
  IPosition,
  IViewBox,
  ISocket,
  ICell,
} from './common.interface';

import type { ServerWebSocket } from 'bun';
import type { PlayerStats } from '../../PlayerStats.ts';
import type { PlayerRig } from '../../PlayerRig.ts';

export interface IPlayerTracker {
  outsideBorderSince: number;
  showAllPlayers: boolean;
  locked: boolean;
  jwt: string;
  sendRig: boolean;
  respawnCount: number;
  joinCount: number;
  gameServer: IGameServer;
  socket: ServerWebSocket<ISocket>;
  pID: number;
  isRemoved: boolean;
  isCloseReq: boolean;
  _name: string;
  _skin: string;
  _nameUtf8: Buffer | null;
  _skinUtf8: Buffer | null;
  color: IColor;
  viewNodes: ICell[];
  clientNodes: ICell[];
  cells: ICell[];
  mergeOverride: boolean;
  _score: number;
  _scale: number;
  massChanged: boolean;
  tickLeaderboard: number;
  team: number;
  isSpectating: boolean;
  centerPos: IPosition;
  mouse: IPosition;
  viewBox: IViewBox;
  scrambleX: number;
  scrambleY: number;
  scrambleID: number;
  connectedTime: number;
  spawnMass: number;
  frozenUntil: number;
  customSpeed: number;
  recMode: boolean;
  isBot: boolean;
  stats: PlayerStats;
  respawn: boolean;
  invulnerableUntil: number;

  rig: PlayerRig;

  setName(name: string): void;
  setSkin(skin: string): void;
  getScale(): number;
  updateScale(): void;
  joinGame(name: string, skin?: string | null): void;
  checkConnection(): void;
  updateTick(): void;
  sendUpdate(): void;
  updateViewNodes(length: number): void;
  pressSplit(): void;
  pressEject(): void;
  pressRespawn(): void;
  pressRespawnSaveMass(): void;
  pressExit(callback?: () => void): void;
  pressInvulnerable(): void;
  pressVirus(): void;
  pressFreeze(): void;
  getSpecTarget(): IPlayerTracker | null;
  setCenterPos(x: number, y: number): void;
  onCellEaten(cell: ICell): void;
  onEndGame(won: boolean): void;
  isFrozen(): boolean;
  onPlayerDeath(): void;
  getId(): string;
  onDisconnect(): void;

  setTopPosition(number: number): void;

  beforeSpawn(): void;

  setEmoji(emoji: number): void;
  getEmoji(): number;
  unlock(): void;

  getMass(): number;

  canRespawn(): boolean;
}
