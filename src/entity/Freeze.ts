import { Cell } from './Cell';
import type {
  ICell,
  IColor,
  IFreezeCell,
  IPosition,
} from '../utils/interfaces/common.interface';
import type { IGameServer } from '../utils/interfaces/gameServer.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import { EventType, HitData } from '../packet/Event.ts';

export class Freeze extends Cell implements IFreezeCell {
  public color: IColor;
  public creator: IPlayerTracker | null = null;

  constructor(
    gameServer: IGameServer,
    owner: IPlayerTracker | null,
    position?: IPosition,
    size?: number,
  ) {
    super(gameServer, owner, position, size);
    this.cellType = 10; // Assuming freeze has a cell type of 10
    this.color = { r: 0, g: 255, b: 255 };
  }

  public onEaten(cell: ICell): void {
    if (!cell.owner) {
      return;
    }

    if (this.creator) {
      if (this.creator == cell.owner) {
        return;
      }

      this.creator.stats.freeze_hits++;
      this.gameServer.sendEvent(
        EventType.Hit,
        new HitData(this.creator, cell.owner, 'freeze'),
      );
    }

    cell.owner.frozenUntil =
      this.gameServer.tickCount + this.gameServer.config.freezeTicks;
  }

  public onAdd(gameServer: IGameServer): void {
    gameServer.nodesFreeze.push(this);
  }

  public onRemove(gameServer: IGameServer): void {
    const index = gameServer.nodesFreeze.indexOf(this);
    if (index !== -1) {
      gameServer.nodesFreeze.splice(index, 1);
    }
  }
}
