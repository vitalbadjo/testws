import { BinaryWriter } from './BinaryWriter';
import type { IPacketBase } from '../utils/interfaces/packetHandler.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface.ts';

export enum EventType {
  Kill = 'kill',
  Hit = 'hit',
  Use = 'use',
  Join = 'join',
  Left = 'left',
}

class Player {
  private readonly name;
  constructor(player: IPlayerTracker) {
    this.name = player._name;
  }
}

export class KillData {
  private readonly player: Player;
  private readonly target: Player;

  constructor(player: IPlayerTracker, target: IPlayerTracker) {
    this.player = new Player(player);
    this.target = new Player(target);
  }
}

export class HitData {
  private readonly player: Player;
  private readonly target: Player;
  private readonly item: 'virus' | 'freeze';

  constructor(
    player: IPlayerTracker,
    target: IPlayerTracker,
    item: 'virus' | 'freeze',
  ) {
    this.player = new Player(player);
    this.target = new Player(target);
    this.item = item;
  }
}
export class UseData {
  private readonly item:
    | 'respawn'
    | 'respawnSaveMass'
    | 'invulnerability'
    | 'freeze'
    | 'virus'
    | 'split';
  private readonly player: Player;
  private cellIDs?: number[];

  constructor(
    player: IPlayerTracker,
    item:
      | 'respawn'
      | 'respawnSaveMass'
      | 'invulnerability'
      | 'freeze'
      | 'virus'
      | 'split',
    cellIDs?: number[],
  ) {
    this.player = new Player(player);
    this.item = item;
    this.cellIDs = cellIDs;
  }
}
export class JoinData {
  private player: Player;

  constructor(playerTracker: IPlayerTracker) {
    this.player = new Player(playerTracker);
  }
}
export class LeftData {
  private player: Player;

  constructor(playerTracker: IPlayerTracker) {
    this.player = new Player(playerTracker);
  }
}

export type DataType = KillData | HitData | UseData | JoinData | LeftData;

export class EventData {
  public readonly type: EventType;
  public readonly data: DataType;
  constructor(type: EventType, data: DataType) {
    this.type = type;
    this.data = data;
  }
}

export class EventPacket implements IPacketBase {
  private readonly event: any;

  constructor(event: EventData) {
    this.event = event;
  }

  build(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x64);
    writer.writeStringZeroUtf8(JSON.stringify(this.event));

    return writer.toBuffer();
  }
}
