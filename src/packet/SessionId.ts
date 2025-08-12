import { BinaryWriter } from './BinaryWriter';

export class SessionId {
  private readonly id: string;

  constructor(id: string) {
    this.id = id;
  }

  build(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x92);
    writer.writeStringZeroUtf8(this.id);
    return writer.toBuffer();
  }
}
