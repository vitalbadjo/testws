import { Cell } from './Cell';
import type { IGameServer } from '../utils/interfaces/gameServer.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import type { ICell, IPosition } from '../utils/interfaces/common.interface';

export class EjectedMass extends Cell implements ICell {
  constructor(
    gameServer: IGameServer,
    owner: IPlayerTracker | null,
    position?: IPosition,
    size?: number,
  ) {
    super(gameServer, owner, position, size);
    this.cellType = 3;
  }

  public onAdd(gameServer: IGameServer): void {
    gameServer.nodesEject.push(this);
  }

  public onRemove(gameServer: IGameServer): void {
    const index = gameServer.nodesEject.indexOf(this);
    if (index !== -1) {
      gameServer.nodesEject.splice(index, 1);
    }
  }
}
