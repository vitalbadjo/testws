import { Cell } from './Cell';
import type { IGameServer } from '../utils/interfaces/gameServer.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import type {
  ICell,
  IPlayerCell,
  IPosition,
} from '../utils/interfaces/common.interface';
import { EventType, KillData } from '../packet/Event.ts';

export class PlayerCell extends Cell implements IPlayerCell {
  public spiked: boolean; // Assuming it's a boolean, change if necessary
  public cellType: number;
  public canRemerge: boolean;

  constructor(
    gameServer: IGameServer,
    owner: IPlayerTracker,
    position: IPosition,
    size: number,
  ) {
    super(gameServer, owner, position, size);
    this.spiked = !!this.gameServer.config.playerSpikedCells;
    this.cellType = 0;
    this.canRemerge = false;
  }

  public canEat(cell: ICell): boolean {
    if (cell.owner) {
      if (
        cell.owner.invulnerableUntil > this.gameServer.tickCount ||
        cell.owner.frozenUntil > this.gameServer.tickCount
      ) {
        return false;
      }
    }

    return true;
  }

  public getSpeed(dist: number): number {
    let speed =
      2.2 *
      Math.pow(this._size, -0.439) *
      this.gameServer.config.serverTimeStep;
    speed *=
      (this.owner?.customSpeed || this.gameServer.config.playerSpeed) / 30;
    return (speed * Math.min(dist, 32)) / 32;
  }

  public onAdd(gameServer: IGameServer): void {
    if (gameServer.config.gravitationalPushsplits) {
      gameServer.nodesPlayer.unshift(this);
    } else {
      gameServer.nodesPlayer.push(this);
    }
    gameServer.gameMode.onCellAdd(this);
  }

  public onRemove(gameServer: IGameServer): void {
    const index = this.owner?.cells.indexOf(this);
    if (index != undefined && index !== -1) {
      this.owner?.cells.splice(index, 1);
    }
    const playerIndex = gameServer.nodesPlayer.indexOf(this);
    if (playerIndex !== -1) {
      gameServer.nodesPlayer.splice(playerIndex, 1);
    }
  }

  public onEaten(cell: ICell) {
    super.onEaten(cell);

    if (this.owner) {
      this.owner.onCellEaten(cell);
      if (this.owner.cells.length === 1 && cell.cellType === 0 && cell.owner) {
        this.gameServer.sendEvent(
          EventType.Kill,
          new KillData(cell.owner, this.owner),
        );
      }
    }
  }

  public onEat(cell: ICell) {
    super.onEat(cell);

    if (this.owner) {
      this.owner.stats.setMass(this.owner.getMass());

      if (cell.cellType === 0) {
        this.owner.stats.onEatPlayer(this.owner, cell);
      }
      if (cell.cellType === 1) {
        this.owner.stats.food_eaten++;
      }
      this.owner.stats.mass_eaten += cell._mass;
    }
  }
}
