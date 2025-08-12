import { BinaryWriter } from './BinaryWriter';

export class ClearAll {
  build(): Uint8Array {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x12);
    return new Uint8Array(writer.toBuffer());
  }
}
