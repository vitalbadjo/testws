import { BinaryWriter } from './BinaryWriter';

export class Welcome {
  private readonly position: number;
  private readonly instance_id: string;

  constructor(position: number, instance_id: string) {
    this.position = position;
    this.instance_id = instance_id;
  }

  build(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x93);
    writer.writeUInt16(this.position);
    writer.writeStringZeroUtf8(this.instance_id);
    return writer.toBuffer();
  }
}
