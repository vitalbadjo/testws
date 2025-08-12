import { BinaryWriter } from './BinaryWriter';

export class PlayerTopPosition {
  private readonly position: number;

  constructor(position: number) {
    this.position = position;
  }

  build(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x91);
    writer.writeUInt16(this.position);
    return writer.toBuffer();
  }
}
