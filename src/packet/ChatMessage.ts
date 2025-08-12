import { BinaryWriter } from './BinaryWriter';
import type { IPacketBase } from '../utils/interfaces/packetHandler.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';

export class ChatMessage implements IPacketBase {
  private readonly sender: IPlayerTracker | null;
  private readonly message: string;

  constructor(sender: IPlayerTracker | null, message: string) {
    this.sender = sender;
    this.message = message;
  }

  build(): Buffer {
    const text = this.message || '';
    let name = 'SERVER';
    let color = { r: 255, g: 0, b: 0 };

    if (this.sender != null) {
      name = this.sender._name || '';

      if (name !== 'SERVER') {
        color = { r: 155, g: 155, b: 155 };
      }

      if (!name.length) {
        name = this.sender.cells.length ? 'An unnamed cell' : 'Spectator';
      }

      if (this.sender.cells.length) {
        color = this.sender.cells[0].color;
      }
    }

    const writer = new BinaryWriter();
    writer.writeUInt8(0x63);

    let flags = 0;
    if (this.sender == null) {
      flags = 0x80;
    }

    writer.writeUInt8(flags);
    writer.writeUInt8(color.r);
    writer.writeUInt8(color.g);
    writer.writeUInt8(color.b);

    writer.writeStringZeroUtf8(name);
    writer.writeStringZeroUtf8(text);

    return writer.toBuffer();
  }
}
