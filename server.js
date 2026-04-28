const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const { v4: uuidv4 } = require('uuid');
const roomManager = require('./src/RoomManager');
const { MESSAGE_TYPES, HEARTBEAT_INTERVAL } = require('./src/constants');
const { log: logger } = require('./src/utils');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ 
  server,
  verifyClient: (info, callback) => {
    const origin = info.origin;
    const allowedOrigins = process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : null;
    
    if (!allowedOrigins || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(true);
    } else {
      logger(`Rejected connection from origin: ${origin}`);
      callback(false, 403, 'Forbidden');
    }
  }
});

// Basic health check
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

wss.on('connection', (ws, req) => {
  ws.id = uuidv4();
  ws.isAlive = true;
  ws.roomId = null;

  logger(`New connection: ${ws.id}`);

  ws.send(JSON.stringify({
    type: MESSAGE_TYPES.CONNECTED,
    payload: { id: ws.id }
  }));

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      handleMessage(ws, data);
    } catch (error) {
      logger(`Error parsing message from ${ws.id}:`, error.message);
      ws.send(JSON.stringify({
        type: MESSAGE_TYPES.ERROR,
        payload: { message: 'Invalid JSON' }
      }));
    }
  });

  ws.on('close', () => {
    logger(`Connection closed: ${ws.id}`);
    roomManager.leaveRoom(ws);
  });

  ws.on('error', (error) => {
    logger(`Socket error for ${ws.id}:`, error.message);
    roomManager.leaveRoom(ws);
  });
});

function handleMessage(ws, data) {
  const { type, payload } = data;

  switch (type) {
    case MESSAGE_TYPES.CREATE_ROOM:
      roomManager.createRoom(ws);
      break;

    case MESSAGE_TYPES.JOIN_ROOM:
      if (payload && payload.roomId) {
        roomManager.joinRoom(payload.roomId.toUpperCase(), ws);
      } else {
        ws.send(JSON.stringify({
          type: MESSAGE_TYPES.ERROR,
          payload: { message: 'Missing roomId' }
        }));
      }
      break;

    case MESSAGE_TYPES.MESSAGE:
      if (ws.roomId) {
        const room = roomManager.getRoom(ws.roomId);
        if (room) {
          room.broadcast({
            type: MESSAGE_TYPES.MESSAGE,
            payload: {
              senderId: ws.id,
              data: payload
            }
          }, ws);
        }
      } else {
        ws.send(JSON.stringify({
          type: MESSAGE_TYPES.ERROR,
          payload: { message: 'Not in a room' }
        }));
      }
      break;

    default:
      logger(`Unknown message type from ${ws.id}: ${type}`);
  }
}

// Heartbeat mechanism
const interval = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (ws.isAlive === false) {
      logger(`Terminating stale connection: ${ws.id}`);
      return ws.terminate();
    }
    ws.isAlive = false;
    ws.ping();
  });
}, HEARTBEAT_INTERVAL);

wss.on('close', () => {
  clearInterval(interval);
});

// Graceful shutdown
function shutdown() {
  logger('Shutting down server...');
  wss.clients.forEach((client) => {
    client.close(1001, 'Server shutting down');
  });
  
  server.close(() => {
    logger('Server closed');
    process.exit(0);
  });

  // Force exit if graceful shutdown takes too long
  setTimeout(() => {
    logger('Forcefully shutting down');
    process.exit(1);
  }, 10000);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  logger(`Server listening on port ${PORT}`);
});
