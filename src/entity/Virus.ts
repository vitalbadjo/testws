import { Cell } from './Cell';
import type {
  ICell,
  IColor,
  IPosition,
  IVirusCell,
} from '../utils/interfaces/common.interface';
import type { IGameServer } from '../utils/interfaces/gameServer.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import { EventType, HitData } from '../packet/Event.ts';

export class Virus extends Cell implements IVirusCell {
  public spiked: boolean;
  public isMotherCell: boolean;
  public color: IColor;
  public isItem: boolean;
  public creator: IPlayerTracker | null = null;
  public childrenLeft = 2;

  constructor(
    gameServer: IGameServer,
    owner: IPlayerTracker | null,
    position?: IPosition,
    size?: number,
  ) {
    super(gameServer, owner, position, size);
    this.cellType = 2; // Assuming virus has a cell type of 2
    this.spiked = true;
    this.isMotherCell = false;
    this.isItem = false;
    this.color = this.gameServer.config.virusRandomColor
      ? this.gameServer.config.randomColor()
      : { r: 51, g: 255, b: 51 };
  }

  public canEat(cell: ICell): boolean {
    return (
      this.gameServer.nodesVirus.length <
        this.gameServer.config.virusMaxAmount && cell.cellType === 3
    );
  }

  public onEat(cell: ICell): void {
    if (this.gameServer.config.virusPush) {
      this.setBoost(
        this.gameServer.config.virusEjectSpeed,
        Math.atan2(cell.boostDirection.x, cell.boostDirection.y),
      );
    } else {
      if (cell.cellType === 3 && this.childrenLeft > 0) {
        this.gameServer.shootVirus(this, cell.boostDirection.angle);
        this.childrenLeft--;
        this.setSize(Math.sqrt(this.radius / 2));
      }
    }
  }

  public onEaten(cell: ICell): void {
    if (!cell.owner) {
      return;
    }

    if (this.creator) {
      this.creator.stats.virus_hits++;
      this.gameServer.sendEvent(
        EventType.Hit,
        new HitData(this.creator, cell.owner, 'virus'),
      );
    }

    const config = this.gameServer.config;
    let cellsLeft =
      (config.virusMaxCells || config.playerMaxCells) - cell.owner.cells.length;
    if (cellsLeft <= 0) {
      return;
    }

    let splitCount, splitMass;
    const splitMin = config.virusSplitDiv;
    const cellMass = cell._mass;
    const splits: number[] = [];

    if (cellMass / cellsLeft < splitMin) {
      splitCount = 2;
      splitMass = cellMass / splitCount;
      while (splitMass > splitMin && 2 * splitCount < cellsLeft) {
        splitMass = cellMass / (splitCount *= 2);
      }
      splitMass = cellMass / (splitCount + 1);
      while (splitCount-- > 0) {
        splits.push(splitMass);
      }
      return this.explode(cell, splits);
    }

    let massLeft = cellMass / 2;
    splitMass = cellMass / 2;

    while (cellsLeft-- > 0) {
      if (massLeft / cellsLeft < splitMin) {
        splitMass = massLeft / cellsLeft;
        while (cellsLeft-- > 0) {
          splits.push(splitMass);
        }
      }
      while (splitMass >= massLeft && cellsLeft > 0) {
        splitMass /= 2;
      }
      splits.push(splitMass);
      massLeft -= splitMass;
    }

    this.explode(cell, splits);
  }

  private explode(cell: ICell, splits: number[]): void {
    for (const split of splits) {
      this.gameServer.splitPlayerCell(
        cell.owner,
        cell,
        Math.PI * 2 * Math.random(),
        split,
      );
    }
  }

  public onAdd(gameServer: IGameServer): void {
    gameServer.nodesVirus.push(this);
  }

  public onRemove(gameServer: IGameServer): void {
    const index = gameServer.nodesVirus.indexOf(this);
    if (index !== -1) {
      gameServer.nodesVirus.splice(index, 1);
    }
  }
}
