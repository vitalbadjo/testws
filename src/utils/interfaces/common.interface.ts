import type { PlayerCell } from '../../entity';
import type { IPlayerTracker } from './playerTracker.interface';
import type { IGameServer } from './gameServer.interface';
import type { IPacketHandler } from './packetHandler.interface';
import type { IQuadNodeItem } from './quadNode.interface';
import type { ServerWebSocket } from 'bun';
import type { RigItem } from '../../PlayerRig.ts';
import type { MeResponse } from '../../proto/void/v1/void_pb';
import type { BackendError } from '../../backend/backend.ts';
import type { FakeSocket } from '../../ai/FakeSocket.ts';

export interface IColor {
  r: number;
  g: number;
  b: number;
}

export interface IPosition {
  x: number;
  y: number;
}

export interface IBorderParams {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}
export interface IBorder extends IBorderParams {
  width: number;
  height: number;
}

export interface IViewBox extends IBorder {
  halfWidth: number;
  halfHeight: number;
}

export interface IBound extends IViewBox {
  cx?: number;
  cy?: number;
}

export interface IMinionControl {
  control: boolean;
  split: boolean;
  eject: boolean;
  frozen: boolean;
  collect: boolean;
  follow: boolean;
}

export interface ICell {
  gameServer: IGameServer;
  owner: IPlayerTracker | null;
  tickOfBirth: number;
  color: IColor;
  position: IPosition;
  radius: number;
  _size: number;
  _mass: number;
  cellType: number;
  isAgitated: boolean;
  killedBy: ICell | null;
  isMoving: boolean;
  boostDistance: number;
  boostDirection: { x: number; y: number; angle?: number };
  isRemoved: boolean;
  nodeID: number;
  spiked?: boolean;
  quadItem: IQuadNodeItem | null;
  canRemerge?: boolean;

  setSize(size: number): void;
  canEat(cell: ICell): boolean;
  getAge(): number;
  onEat?(cell: ICell): void;
  setBoost(dist: number, angle: number): void;
  checkBorder(border: IBorderParams): void;
  onEaten?(cell: this): void;
  onAdd(gameServer: IGameServer): void;
  onRemove(gameServer: IGameServer): void;
  isInBorder(border: IBorder): boolean;
}

export interface IVirusCell extends ICell {
  spiked: boolean;
  isMotherCell: boolean;
  color: IColor;
}

export type IFreezeCell = ICell;

export interface IPlayerCell extends ICell {
  cellType: number;
  canRemerge: boolean;
  getSpeed(dist: number): number;
}

export interface IMotherCell extends IVirusCell {
  minSize: number;
}

export interface IFoodCell extends ICell {
  tickOfBirth: number;
  bonus?: RigItem;
}

export interface ISocket {
  oldClient?: ServerWebSocket<ISocket> | FakeSocket;
  headers: Record<string, string>;
  params: Record<string, string>;
  isCloseReq: boolean;
  closeReason: { reason: number; message: string };
  remotePort: number | undefined;
  remoteAddress: string | undefined;
  closeTime: number;
  playerTracker: IPlayerTracker;
  packetHandler: IPacketHandler;
  lastAliveTime: number;
  isConnected: boolean;
  error: BackendError | null;
  me: MeResponse;
  waitlisted: boolean;
}

export interface IGameMode {
  ID: number;
  name: string;
  decayMod: number;
  packetLB: number;
  isTeams: boolean;
  isTournament: boolean;
  rankOne: IPlayerTracker | null;

  onServerInit?(gameServer: IGameServer): void;
  onTick?(gameServer: IGameServer): void;
  onPlayerInit?(player: IPlayerTracker): void;
  onPlayerSpawn(gameServer: IGameServer, player: IPlayerTracker): boolean;
  onPlayerDeath?(): void;
  onCellAdd(cell: ICell | PlayerCell): void;
  onCellRemove(cell: ICell | PlayerCell): void;
  onCellMove?(cell: ICell | PlayerCell): void;
  onChange?(gameServer: IGameServer): void;
  updateLB(gameServer: IGameServer, lb: ServerWebSocket<ISocket>[]): void;
  canJoin(): boolean;
  getTopPosition?(player: IPlayerTracker): number;
  killPlayer(player: IPlayerTracker): void;
}
