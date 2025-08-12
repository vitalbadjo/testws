import { BinaryWriter } from './BinaryWriter';

interface PlayerTracker {
  scrambleX: number;
  scrambleY: number;
}

export class UpdatePosition {
  private playerTracker: PlayerTracker;
  private readonly x: number;
  private readonly y: number;
  private readonly scale: number;

  constructor(
    playerTracker: PlayerTracker,
    x: number,
    y: number,
    scale: number,
  ) {
    this.playerTracker = playerTracker;
    this.x = x;
    this.y = y;
    this.scale = scale;
  }

  build(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x11);
    writer.writeFloat(this.x + this.playerTracker.scrambleX);
    writer.writeFloat(this.y + this.playerTracker.scrambleY);
    writer.writeFloat(this.scale);
    return writer.toBuffer();
  }
}
