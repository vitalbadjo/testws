import { BinaryWriter } from './BinaryWriter';
import type { IBorder } from '../utils/interfaces/common.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';

export class SetBorder {
  private readonly playerTracker: IPlayerTracker;
  private readonly border: IBorder;
  private readonly gameType: number | null;
  private readonly serverName: string | null;

  constructor(
    playerTracker: IPlayerTracker,
    border: IBorder,
    gameType: number | null,
    serverName: string | null,
  ) {
    this.playerTracker = playerTracker;
    this.border = border;
    this.gameType = gameType;
    this.serverName = serverName;
  }

  build(): Buffer {
    const { scrambleX, scrambleY } = this.playerTracker;
    const b = this.border;

    if (this.gameType == null) {
      const buffer = Buffer.alloc(33);
      buffer.writeUInt8(0x40, 0);
      buffer.writeDoubleLE(b.minX + scrambleX, 1);
      buffer.writeDoubleLE(b.minY + scrambleY, 9);
      buffer.writeDoubleLE(b.maxX + scrambleX, 17);
      buffer.writeDoubleLE(b.maxY + scrambleY, 25);
      return buffer;
    }

    const writer = new BinaryWriter();
    writer.writeUInt8(0x40);
    writer.writeDouble(b.minX + scrambleX);
    writer.writeDouble(b.minY + scrambleY);
    writer.writeDouble(b.maxX + scrambleX);
    writer.writeDouble(b.maxY + scrambleY);
    writer.writeUInt32(this.gameType);

    const name = this.serverName || '';
    writer.writeStringZeroUtf8(name);

    return writer.toBuffer();
  }
}
