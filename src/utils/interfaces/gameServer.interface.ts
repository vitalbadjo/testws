import type { IPlayerTracker } from './playerTracker.interface';
import type {
  IBorder,
  ICell,
  IColor,
  IFoodCell,
  IFreezeCell,
  IGameMode,
  IPosition,
  ISocket,
  IVirusCell,
} from './common.interface';
import { PlayerCell, Virus } from '../../entity';
import type { IQuadNode } from './quadNode.interface';
import { WsServer } from '../../server/WsServer.ts';
import { GameChat } from '../../GameChat';
import type { ServerWebSocket } from 'bun';
import type { FakeSocket } from '../../ai/FakeSocket.ts';
import type { BotLoader } from '../../ai/BotLoader.ts';
import type { ModeID } from '../../gameModes';
import type { RigItem } from '../../PlayerRig.ts';
import { type DataType, EventType } from '../../packet/Event.ts';
import type { IBackend } from '../../backend/backend.ts';

export interface IGameServerConfig {
  respawnTimeoutTicks: number;
  borderMassLossRatio: number;
  borderMassLossRatioGrowthPerTick: number;
  borderShrinkTime: number;
  borderFinalSize: number;
  tourneyMinPlayers: number;
  tourneyLobbyTime: number;
  privateLobbyTimeout: number;
  timeLobbyTimeout: number;
  allRigid: boolean;
  foodBonusWeightInvulnerability: number;
  foodBonusWeightFreeze: number;
  foodBonusWeightVirus: number;
  foodBonusWeightRespawn: number;
  foodBonusWeightRespawnSaveMass: number;
  foodBonusChance: number;
  randomBotNames: string;
  randomBotSkins: string;
  freezeSize: number;
  virusRemoveTimeout: number;
  freezeRemoveTimeout: number;
  splitCooldown: number;
  freezeCooldown: number;
  virusCooldown: number;
  invulnerabilityCooldown: number;
  invulnerabilityTicks: number;
  spawnInvulnerabilityTicks: number;
  freezeTicks: number;
  virusShotSpeed: number;
  logFileVerbosity: number;
  serverTimeout: number;
  serverLobbyTimeout: number;
  serverWaitlistTimeout: number;
  serverMaxConnect: number;
  serverPort: number;
  serverBind: string;
  serverGamemode: ModeID;
  serverBots: number;
  serverViewBaseX: number;
  serverViewBaseY: number;
  serverMinScale: number;
  serverSpecScale: number;
  serverStatsPort: number;
  serverStatsUpdate: number;
  serverMaxLB: number;
  serverColorType: number;
  serverTimeStep: number;
  serverLBUpdate: number;
  serverUserRoles: number;
  serverChat: number;
  serverChatAscii: number;
  serverName: string;
  serverWelcome1: string;
  serverWelcome2: string;
  clientBind: string;
  serverChatPassword: string;
  minionDefaultName: string;
  serverMinions: number;
  minionStartSize: number;
  minionSameColor: number;
  minionSameName: number;
  minionTeamCollision: number;
  minionChecking: number;
  minionIgnoreTime: number;
  minionThreshold: number;
  minionInterval: number;
  playerBotGrow: number;
  borderWidth: number;
  borderHeight: number;
  borderTransparency: number;
  foodMinSize: number;
  foodMaxSize: number;
  foodMinAmount: number;
  foodMaxAmount: number;
  foodSpawnAmount: number;
  foodGrowInterval: number;
  spawnInterval: number;
  virusMinSize: number;
  virusMaxSize: number;
  virusMinAmount: number;
  virusMaxAmount: number;
  virusEjectSpeed: number;
  virusSplitDiv: number;
  virusRandomColor: number;
  virusEatMult: number;
  virusMaxCells: number;
  virusPush: number;
  motherFoodSpawnRate: number;
  ejectMinSize: number;
  ejectMaxSize: number;
  ejectSizeLoss: number;
  ejectCooldown: number;
  ejectSpawnChance: number;
  ejectVirus: number;
  ejectSpeed: number;
  ejectRandomColor: number;
  ejectRandomAngle: number;
  ejectCollisionType: number;
  playerMinDecay: number;
  playerMaxSize: number;
  playerMinSplit: number;
  playerMinEject: number;
  playerStartSize: number;
  playerMaxCells: number;
  playerSpeed: number;
  playerMergeTime: number;
  playerDecayRate: number;
  playerDecayCap: number;
  playerMaxNick: number;
  playerMinSize: number;
  playerDisconnectTime: number;
  playerSplitSpeed: number;
  playerSpikedCells: number;
  playerSizeIncrement: number;
  playerSplitDiv: number;
  playerEatMult: number;
  splitRandomColor: number;
  splitRestoreTicks: number;
  playerGrayDisconnect: number;
  tourneyMaxPlayers: number;
  privateStartPlayers: number;
  tourneyPrepTime: number;
  tourneyEndTime: number;
  tourneyTimeLimit: number;
  battleRoyaleTimeLimit: number;
  privateTimeLimit: number;
  tourneyAutoFill: number;
  tourneyAutoFillTime: number;
  mobilePhysics: number;
  freeRoamSpeed: number;
  autoSplitMouse: number;
  botStartSize: number;
  foodBrushLimit: number;
  gravitationalPushsplits: number;
  emojiDuration: number;
  borderSizes: { players: number; size: number }[];

  randomColor(): IColor;
  randomFoodBonus(): RigItem;
}

export interface IGameServer {
  border: IBorder;
  gameMode: IGameMode;
  running: boolean;
  version: string;
  lastNodeID: number;
  lastPlayerID: number;
  clients: (ServerWebSocket<ISocket> | FakeSocket)[];
  waitlist: ServerWebSocket<ISocket>[];
  largestClient: IPlayerTracker | null;
  nodesAll: ICell[];
  nodesPlayer: PlayerCell[];
  nodesVirus: IVirusCell[];
  nodesFreeze: IFreezeCell[];
  nodesFood: IFoodCell[];
  nodesEject: ICell[];
  nodesMoving: ICell[];
  leaderboard: any;
  leaderboardType: number;
  bots: BotLoader;
  disableSpawn: boolean;
  startTime: number;
  stepDateTime: number;
  timeStamp: number;
  updateTime: number;
  updateTimeAvg: number;
  timerLoopBind: () => void;
  mainLoopBind: () => void;
  tickCount: number;
  config: IGameServerConfig;
  quadTree: IQuadNode;
  wsServer: WsServer;
  gameChat: GameChat;
  backend: IBackend;

  start(): void;
  setBorder(width: number, height: number): void;
  addNode(node: any): void;
  removeNode(node: any): void;
  onHttpOpen(): void;
  updateClient(): void;
  updateLeaderboard(): void;
  ejectMass(client: IPlayerTracker): void;
  ejectVirus(client: IPlayerTracker): void;
  ejectFreeze(client: IPlayerTracker): void;
  splitCells(client: IPlayerTracker): void;
  sizeToMass(size: number): number;

  shootVirus(virus: Virus, angle: number | undefined): void;

  sendEvent(type: EventType, data: DataType): void;

  splitPlayerCell(
    owner: IPlayerTracker | null,
    cell: ICell,
    number: number,
    split: number,
  ): void;

  spawnPlayer(player: IPlayerTracker, pos?: IPosition): void;

  randomPosition(): IPosition;

  canSplit(client: IPlayerTracker): boolean;

  canEjectMass(client: IPlayerTracker): boolean;

  getTargetBorderSize(): number;
}

export interface ICollision {
  cell: ICell;
  check: ICell;
  r: number;
  dx: number;
  dy: number;
  d: number;
  push: number;
  squared: number;
}
