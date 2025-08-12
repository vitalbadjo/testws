import { BinaryWriter } from './BinaryWriter';
import type { IGameServer } from '../utils/interfaces/gameServer.interface';

export class ServerStat {
  private readonly gameServer: IGameServer;

  constructor(gameServer: IGameServer) {
    this.gameServer = gameServer;
  }

  build(): Buffer {
    const gameServer = this.gameServer;
    let total = 0;
    let alive = 0;
    let spectate = 0;
    let dead = 0;
    let bots = 0;

    for (let i = 0; i < gameServer.clients.length; i++) {
      const client = gameServer.clients[i];
      if (client.data.isConnected == null) {
        bots++;
      }
      if (!client.data.isConnected) {
        continue;
      }

      total++;
      if (client.data.playerTracker.cells.length > 0) {
        alive++;
      } else {
        dead++;
        if (client.data.playerTracker.isSpectating) {
          spectate++;
        }
      }
    }

    const obj = {
      name: gameServer.config.serverName,
      mode: gameServer.gameMode.name,
      uptime: Math.floor(process.uptime()),
      update: gameServer.updateTimeAvg.toFixed(3),
      playersTotal: total,
      playersAlive: alive,
      playersDead: dead,
      playersSpect: spectate,
      botsTotal: bots,
      playersLimit: gameServer.config.serverMaxConnect,
    };

    const json = JSON.stringify(obj);
    const writer = new BinaryWriter();
    writer.writeUInt8(254);
    writer.writeStringZeroUtf8(json);
    return writer.toBuffer();
  }
}
