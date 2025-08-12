import * as WebSocket from "ws";

const wss = new WebSocket.Server({ port: 8080 });

console.log('WebSocket server started on ws://localhost:8080');

wss.on('connection', (ws) => {
  console.log('Client connected');

  let active = true;

  const interval = setInterval(() => {
    if (active && ws.readyState === WebSocket.OPEN) {
      ws.send('ping');
    }
  }, 300); // 0.3 sec

  const pauseInterval = setInterval(() => {
    active = false;
    console.log('Pausing pings for 2 seconds');

    setTimeout(() => {
      active = true;
      console.log('Resuming pings');
    }, 2000);
  }, 5000);

  let killInterval = setInterval(() => {
    console.log('Killing connection abruptly (simulate 1006)');
    // Убить raw TCP-сокет напрямую
    // @ts-ignore
    ws._socket.destroy(); // вызывает close без close frame => 1006
  }, 15000);

  ws.on('close', () => {
    clearInterval(interval);
    clearInterval(pauseInterval);
    clearInterval(killInterval);
    console.log('Client disconnected');
  });
});
