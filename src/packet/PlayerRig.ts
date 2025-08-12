import { BinaryWriter } from './BinaryWriter';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import { RigItem } from '../PlayerRig.ts';

export class PlayerRig {
  private playerTracker: IPlayerTracker;

  constructor(playerTracker: IPlayerTracker) {
    this.playerTracker = playerTracker;
  }

  build(): Buffer {
    const obj: any = {};

    for (const key of Object.keys(RigItem).filter(
      (key) => !isNaN(Number(key)),
    )) {
      const item = Number(key) as RigItem;
      obj[RigItem[item]] = {
        bal: this.playerTracker.rig.getBalance(item),
        cd: Math.max(
          this.playerTracker.rig.getLastUse(item) +
            this.playerTracker.rig.getCooldown(item) -
            Date.now(),
          0,
        ),
      };
    }

    const json = JSON.stringify(obj);
    const writer = new BinaryWriter();
    writer.writeUInt8(0x90);
    writer.writeStringZeroUtf8(json);
    return writer.toBuffer();
  }
}
