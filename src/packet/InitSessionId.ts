import { BinaryWriter } from './BinaryWriter';

export class InitSessionId {
  private readonly id: string;

  constructor(id: string) {
    this.id = id;
  }

  build(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x94);
    writer.writeStringZeroUtf8(this.id);
    return writer.toBuffer();
  }
}
