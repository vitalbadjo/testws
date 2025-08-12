import { BinaryWriter } from './BinaryWriter';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import type { ISocket } from '../utils/interfaces/common.interface.ts';

export class UpdateLeaderboard {
  private playerTracker: IPlayerTracker;
  private readonly leaderboard: any[];
  private readonly leaderboardType: number;
  private readonly leaderboardCount: number;

  constructor(
    playerTracker: IPlayerTracker,
    leaderboard: any[],
    leaderboardType: number,
  ) {
    this.playerTracker = playerTracker;
    this.leaderboard = leaderboard;
    this.leaderboardType = leaderboardType;
    this.leaderboardCount = Math.min(
      this.leaderboard.length,
      10,
    );
  }

  private writeCount(writer: BinaryWriter, flag1: number, flag2: number): void {
    writer.writeUInt8(flag1);
    writer.writeUInt32(flag2 >>> 0);
  }

  build(): Buffer {
    switch (this.leaderboardType) {
      case 48:
        return this.userText();
      case 50:
        return this.buildTeam();
      case 51:
        return this.buildBattleRoyale();
      default:
        return Buffer.alloc(0);
    }
  }

  private userText(): Buffer {
    const writer = new BinaryWriter();
    this.writeCount(writer, 0x30, this.leaderboard.length);
    for (const item of this.leaderboard) {
      let name = item.data?.playerTracker?._name || '';
      if (!name) {
        name = item;
      }

      writer.writeStringZeroUtf8(name);
    }
    return writer.toBuffer();
  }

  private buildTeam(): Buffer {
    const writer = new BinaryWriter();
    this.writeCount(writer, 0x32, this.leaderboard.length);
    for (const value of this.leaderboard) {
      let sanitizedValue = typeof value === 'number' ? value : 0;
      sanitizedValue = Math.max(0, Math.min(1, sanitizedValue));
      writer.writeFloat(sanitizedValue);
    }
    return writer.toBuffer();
  }

  private buildBattleRoyale(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x33);
    const lb = JSON.parse(JSON.stringify(this.leaderboard));

    writer.writeStringZeroUtf8(JSON.stringify(lb));

    return writer.toBuffer();
  }
}
