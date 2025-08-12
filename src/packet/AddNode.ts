import type { IPacketBase } from '../utils/interfaces/packetHandler.interface';

export class AddNode implements IPacketBase {
  playerTracker: { scrambleID: number };
  item: { nodeID: number };

  constructor(playerTracker: { scrambleID: number }, item: { nodeID: number }) {
    this.playerTracker = playerTracker;
    this.item = item;
  }

  build(): Buffer {
    const buffer = Buffer.alloc(5);
    buffer.writeUInt8(0x20, 0);
    buffer.writeUInt32LE(
      (this.item.nodeID ^ this.playerTracker.scrambleID) >>> 0,
      1,
    );
    return buffer;
  }
}
