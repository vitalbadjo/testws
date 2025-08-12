import type { IBorderParams, IBound, ICell } from './common.interface';

export interface IQuadNodeItem {
  bound: IBound;
  _quadNode?: IQuadNode | null;
  cell: ICell;

  // cache values
  x?: number;
  y?: number;
  size?: number;
}

export interface IQuadNode {
  level: number;
  parent: IQuadNode | null;
  bound: IBound;
  maxChildren: number;
  maxLevel: number;
  childNodes: IQuadNode[];
  items: IQuadNodeItem[];

  cleanup(node: IQuadNode): void;
  intersects(b1: IBound, b2: IBound): boolean;
  insert(item: IQuadNodeItem): void;
  remove(item: IQuadNodeItem): void;
  update(item: IQuadNodeItem): void;
  clear(): void;
  contains(item: IQuadNodeItem): boolean;
  find(bound: IBound, callback: (item: IQuadNodeItem) => void): void;
  any(
    borderParams: IBorderParams,
    predicate?: (item: IQuadNodeItem) => boolean,
  ): boolean;
  nodeCount(): number;
  itemCount(): number;
}
