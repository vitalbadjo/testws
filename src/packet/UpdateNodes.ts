import { BinaryWriter } from './BinaryWriter';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import type { ICell, IFoodCell } from '../utils/interfaces/common.interface';
import { Virus } from '../entity';

export class UpdateNodes {
  private playerTracker: IPlayerTracker;
  private readonly addNodes: ICell[];
  private readonly updNodes: ICell[];
  private readonly eatNodes: ICell[];
  private readonly delNodes: ICell[];

  constructor(
    playerTracker: IPlayerTracker,
    add: ICell[],
    upd: ICell[],
    eat: ICell[],
    del: ICell[],
  ) {
    this.playerTracker = playerTracker;
    this.addNodes = add;
    this.updNodes = upd;
    this.eatNodes = eat;
    this.delNodes = del;
  }

  build(): Buffer {
    const writer = new BinaryWriter();
    writer.writeUInt8(0x10);
    this.writeEatItems(writer);
    this.writeUpdateItems(writer);
    this.writeRemoveItems(writer);
    return writer.toBuffer();
  }

  writeUpdateItems(writer: BinaryWriter) {
    for (let i = 0; i < this.updNodes.length; i++) {
      const node = this.updNodes[i];
      //@ts-ignore
      if (node.id === 0) {
        continue;
      }
      //@ts-ignore
      writer.writeUInt32((node.id ^ this.playerTracker.scrambleID) >>> 0);
      //@ts-ignore
      writer.writeUInt32((node.x + this.playerTracker.scrambleX) >> 0);
      //@ts-ignore
      writer.writeUInt32((node.y + this.playerTracker.scrambleY) >> 0);
      //@ts-ignore
      writer.writeUInt16(node.r >>> 0);
      writer.writeUInt8(node.owner?.getEmoji() || 0);
      let flags = 0;
      if (node.spiked) {
        flags |= 0x0001;
      }
      if (node.cellType === 2 && (node as Virus).isItem) {
        flags |= 0x0400;
      }
      if (node.cellType === 0) {
        flags |= 0x0002;
      }
      if (node.owner) {
        if (node.owner.frozenUntil > this.playerTracker.gameServer.tickCount) {
          flags |= 0x0100;
        }

        if (
          node.owner.invulnerableUntil > this.playerTracker.gameServer.tickCount
        ) {
          flags |= 0x0200;
        }
      }

      if (node.isAgitated) {
        flags |= 0x0010;
      }
      if (node.cellType === 3) {
        flags |= 0x0020;
      }
      if (node.cellType === 1) {
        flags |= 0x0080;
      }
      writer.writeUInt16(flags >>> 0);
      if (flags & 0x0002) {
        const color = node.color;
        //@ts-ignore
        writer.writeUInt8(color[0] >>> 0);
        //@ts-ignore
        writer.writeUInt8(color[1] >>> 0);
        //@ts-ignore
        writer.writeUInt8(color[2] >>> 0);
      }
    }
    for (let i = 0; i < this.addNodes.length; i++) {
      const node = this.addNodes[i];
      //@ts-ignore
      if (node.id === 0) {
        continue;
      }
      let skinName = null,
        cellName = null;
      if (node.owner) {
        //@ts-ignore
        skinName = node.skin;
        //@ts-ignore
        cellName = node.name;
      }
      //@ts-ignore
      writer.writeUInt32((node.id ^ this.playerTracker.scrambleID) >>> 0);
      //@ts-ignore
      writer.writeUInt32((node.x + this.playerTracker.scrambleX) >> 0);
      //@ts-ignore
      writer.writeUInt32((node.y + this.playerTracker.scrambleY) >> 0);
      //@ts-ignore
      writer.writeUInt16(node.r >>> 0);
      writer.writeUInt8(node.owner?.getEmoji() || 0);
      let flags = 0x0800;
      if (node.spiked) {
        flags |= 0x0001;
      }

      if (node.cellType === 2 && (node as Virus).isItem) {
        flags |= 0x0400;
      }

      if (node.owner) {
        if (node.owner.frozenUntil > this.playerTracker.gameServer.tickCount) {
          flags |= 0x0100;
        }

        if (
          node.owner.invulnerableUntil > this.playerTracker.gameServer.tickCount
        ) {
          flags |= 0x0200;
        }
      }

      if (1) {
        flags |= 0x0002;
      }
      if (skinName != null) {
        flags |= 0x0004;
      }
      if (cellName != null) {
        flags |= 0x0008;
      }
      if (node.isAgitated) {
        flags |= 0x0010;
      }
      if (node.cellType === 3) {
        flags |= 0x0020;
      }
      if (node.cellType === 1) {
        flags |= 0x0080;
      }
      writer.writeUInt16(flags >>> 0);
      writer.writeUInt8(node.cellType);
      if (flags & 0x0002) {
        const color = node.color;
        //@ts-ignore
        writer.writeUInt8(color[0] >>> 0);
        //@ts-ignore
        writer.writeUInt8(color[1] >>> 0);
        //@ts-ignore
        writer.writeUInt8(color[2] >>> 0);
      }
      if (skinName && flags & 0x0004) {
        writer.writeBytes(skinName);
      }
      if (cellName && flags & 0x0008) {
        writer.writeBytes(cellName);
      }
      if (node.cellType === 1) {
        const foodCell = node as IFoodCell;
        if (foodCell.bonus) {
          writer.writeUInt8(foodCell.bonus.valueOf());
        } else {
          writer.writeUInt8(0);
        }
      }
    }
    writer.writeUInt32(0);
  }

  writeEatItems(writer: BinaryWriter) {
    writer.writeUInt16(this.eatNodes.length >>> 0);
    for (let i = 0; i < this.eatNodes.length; i++) {
      const node = this.eatNodes[i];
      let hunterID = 0;
      if (node.killedBy) {
        //@ts-ignore
        hunterID = node.killedBy.id;
      }
      writer.writeUInt32((hunterID ^ this.playerTracker.scrambleID) >>> 0);
      //@ts-ignore
      writer.writeUInt32((node.id ^ this.playerTracker.scrambleID) >>> 0);
    }
  }

  writeRemoveItems(writer: BinaryWriter) {
    const length = this.eatNodes.length + this.delNodes.length;
    writer.writeUInt16(length >>> 0);

    for (let i = 0; i < this.eatNodes.length; i++) {
      const node = this.eatNodes[i];
      //@ts-ignore
      writer.writeUInt32((node ^ this.playerTracker.scrambleID) >>> 0);
    }
    for (let i = 0; i < this.delNodes.length; i++) {
      const node = this.delNodes[i];
      //@ts-ignore
      writer.writeUInt32((node ^ this.playerTracker.scrambleID) >>> 0);
    }
  }
}
