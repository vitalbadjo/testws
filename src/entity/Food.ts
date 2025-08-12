import { Cell } from './Cell';
import type { IGameServer } from '../utils/interfaces/gameServer.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import type {
  ICell,
  IFoodCell,
  IPosition,
} from '../utils/interfaces/common.interface';
import type { RigItem } from '../PlayerRig.ts';

export class Food extends Cell implements IFoodCell {
  public tickOfBirth: number;
  public bonus?: RigItem;

  constructor(
    gameServer: IGameServer,
    owner: IPlayerTracker | null,
    position?: IPosition,
    size?: number,
  ) {
    super(gameServer, owner, position, size);
    this.cellType = 1; // Set the cell type specific to Food
    this.tickOfBirth = gameServer.tickCount; // Initialize the tick of birth
  }

  public getAge(): number {
    return Math.max(0, this.gameServer.tickCount - this.tickOfBirth);
  }

  public onAdd(gameServer: IGameServer): void {
    gameServer.nodesFood.push(this);
  }

  public onRemove(gameServer: IGameServer): void {
    const index = gameServer.nodesFood.indexOf(this);
    if (index !== -1) {
      gameServer.nodesFood.splice(index, 1);
    }
  }

  public onEaten(cell: ICell): void {
    if (this.bonus) {
      cell.owner && cell.owner.rig.addItem(this.bonus, 1);
    }
  }
}
