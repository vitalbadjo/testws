import type {
  IBorderParams,
  ICell,
  IColor,
  IPosition,
} from '../utils/interfaces/common.interface';
import type { IGameServer } from '../utils/interfaces/gameServer.interface';
import type { IPlayerTracker } from '../utils/interfaces/playerTracker.interface';
import type { IQuadNodeItem } from '../utils/interfaces/quadNode.interface';

export class Cell implements ICell {
  public gameServer: IGameServer;
  public owner: IPlayerTracker | null;
  public tickOfBirth: number;
  public color: IColor;
  public position: IPosition;
  public radius: number;
  public _size: number;
  public _mass: number;
  public cellType: number;
  public isAgitated: boolean;
  public killedBy: ICell | null;
  public isMoving: boolean;
  public boostDistance: number;
  public boostDirection: IPosition & { angle?: number };
  public isRemoved: boolean;
  public nodeID: number;
  public quadItem: IQuadNodeItem | null = null;

  constructor(
    gameServer: IGameServer,
    owner: IPlayerTracker | null,
    position?: IPosition,
    size?: number,
  ) {
    this.gameServer = gameServer;
    this.owner = owner;
    this.tickOfBirth = 0;
    this.color = { r: 0, g: 0, b: 0 };
    this.position = { x: 0, y: 0 };
    this.radius = 0;
    this._size = 0;
    this._mass = 0;
    this.cellType = -1;
    this.isAgitated = false;
    this.killedBy = null;
    this.isMoving = false;
    this.boostDistance = 0;
    this.boostDirection = { x: 1, y: 0 };
    this.isRemoved = false;
    this.nodeID = this.gameServer.lastNodeID++ >> 0;

    if (this.gameServer) {
      this.tickOfBirth = this.gameServer.tickCount;
      if (size) {
        this.setSize(size);
      }
      if (position) {
        this.position = { ...position };
      }
    }
  }

  public canEat(cell: ICell): boolean {
    return false;
  }

  public setSize(size: number): void {
    this._size = size;
    this.radius = size * size;
    this._mass = this.radius / 100;
    if (this.owner) {
      this.owner.massChanged = true;
    }
  }

  public getAge(): number {
    return Math.max(0, this.gameServer.tickCount - this.tickOfBirth);
  }

  public onEat(cell: ICell): void {
    if (
      !this.gameServer.config.playerBotGrow &&
      this._size >= 250 &&
      cell._size <= 41.23 &&
      cell.cellType === 0
    ) {
      cell.radius = 0;
    }

    if (cell.cellType === 2) {
      cell.radius = 0;
    }

    this.setSize(Math.sqrt(this.radius + cell.radius));
  }

  public setBoost(dist: number, angle: number): void {
    this.boostDistance = dist;
    this.boostDirection = {
      x: Math.sin(angle),
      y: Math.cos(angle),
      angle: angle,
    };
    this.isMoving = true;

    if (!this.owner) {
      const index = this.gameServer.nodesMoving.indexOf(this);
      if (index < 0) {
        this.gameServer.nodesMoving.push(this);
      }
    }
  }

  public isInBorder(border: IBorderParams): boolean {
    const radius = (border.maxX - border.minX - this._size) / 2;

    const dx = this.position.x;
    const dy = this.position.y;
    const distanceSquared = dx * dx + dy * dy;
    const radiusSquared = radius * radius;

    return distanceSquared <= radiusSquared;
  }

  private checkCircularBorder(
    border: IBorderParams,
    forceMove?: boolean,
  ): void {
    const radius = (border.maxX - border.minX - this._size) / 2;

    const dx = this.position.x;
    const dy = this.position.y;
    const distanceSquared = dx * dx + dy * dy;
    const radiusSquared = radius * radius;

    if (distanceSquared > radiusSquared) {
      if (!this.gameServer.config.borderTransparency || forceMove) {
        const distance = Math.sqrt(distanceSquared);
        this.position.x = (dx / distance) * radius * (forceMove ? 1.05 : 1);
        this.position.y = (dy / distance) * radius * (forceMove ? 1.05 : 1);
      }

      if (!forceMove && this.cellType === 0 && this.owner) {
        if (this.owner.outsideBorderSince === 0) {
          this.owner.outsideBorderSince = this.gameServer.tickCount;
        }

        const outsideBorderTicks =
          this.gameServer.tickCount - this.owner.outsideBorderSince;

        this.setSize(
          Math.sqrt(
            this.radius *
              (1 -
                (this.gameServer.config.borderMassLossRatio +
                  this.gameServer.config.borderMassLossRatioGrowthPerTick *
                    outsideBorderTicks)),
          ),
        );

        if (this._mass <= this.gameServer.config.playerMinSize) {
          this.gameServer.removeNode(this);
        }
      }
    } else if (this.owner && this.owner.outsideBorderSince > 0) {
      this.owner.outsideBorderSince = 0;
    }
  }

  public checkBorder(border: IBorderParams, forceMove?: boolean): void {
    return this.checkCircularBorder(border, forceMove);
  }

  public onAdd(gameServer: IGameServer) {}

  public onRemove(gameServer: IGameServer) {}

  public onEaten(cell: ICell) {}
}
