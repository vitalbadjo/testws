import * as WebSocket from 'ws';
import { timeMode, wssend } from './data';

const wss = new WebSocket.Server({ port: 8080 });

console.log('WebSocket server started on ws://localhost:8080');
let updInt: ReturnType<typeof setInterval> | null = null;
let lbInt: ReturnType<typeof setInterval> | null = null;
wss.on('connection', (ws) => {
  console.log('Client connected');

  let active = true;

  const s = wssend();

  const interval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(Uint8Array.from('ping'));
    }
  }, 300);

  if (active && ws.readyState === WebSocket.OPEN) {
    ws.send(Uint8Array.from('ping'));
    setTimeout(() => {
      ws.send(s.clearAll());
    }, 100)
    setTimeout(() => ws.send(s.setBorder()), 200)
    setTimeout(() => ws.send(s.updateNodesData(0)), 300)
    setTimeout(() => ws.send(s.clearAll()), 400)
    setTimeout(() => ws.send(s.setBorder()), 500)
    setTimeout(() => ws.send(s.initSID()), 600)
    setTimeout(() => ws.send(s.newOwnedCell()), 700)
    setTimeout(() => ws.send(s.updateNodesData(1)), 800)
    setTimeout(() => {
      updInt = setInterval(() => {
        ws.send(s.updateNodesData(2));
      }, 500)
    }, 1000)
    setTimeout(() => {
      let counter = 0;
      lbInt = setInterval(() => {
        if (counter > timeMode.length - 1) {
          // ws.send(s.timeMode(timeMode.length - 1));
        } else {
          ws.send(s.timeMode(counter));
        }
        counter++;
      }, 1000)
    }, 2000)
  }

  ws.on('close', () => {
    if (interval) clearInterval(interval);
    if (updInt) clearInterval(updInt);
    if (lbInt) clearInterval(lbInt);
    console.log('Client disconnected');
  });
});