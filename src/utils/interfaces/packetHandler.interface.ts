import type { IGameServer } from './gameServer.interface';

import type { ISocket } from './common.interface';
import type { ServerWebSocket } from 'bun';
import type { FakeSocket } from '../../ai/FakeSocket.ts';

export interface IPacketBase {
  build(): Buffer;
}

export interface IPacketHandler {
  gameServer: IGameServer;
  socket: ServerWebSocket<ISocket> | FakeSocket;
  handshakeProtocol: number | null;
  handshakeKey: number | null;
  lastChatTick: number;
  lastStatTick: number;
  pressEject: boolean;
  pressRespawn: boolean;
  pressRespawnSaveMass: boolean;
  pressExit: boolean;
  pressInvulnerable: boolean;
  pressVirus: boolean;
  pressFreeze: boolean;
  pressSplit: boolean;
  mouseData: Buffer | null;
  intervalID: ReturnType<typeof setInterval> | null;
  tickRainbow: number;

  handleMessage(message: string | Buffer): void;
  process(): void;
  nickName(name: string, skin?: string): void;
}
