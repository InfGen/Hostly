# Hostly
Easy host based multiplayer for web games

## Features
- Room-based multiplayer (Host/Join)
- Real-time broadcasting
- Automatic host migration
- Heartbeat mechanism for connection stability
- Production-ready with graceful shutdown and origin validation

## Getting Started

### Installation
```bash
npm install
```

### Running the server
```bash
npm start
```

### Environment Variables
- `PORT`: The port to listen on (default: 3000)
- `ALLOWED_ORIGINS`: Comma-separated list of allowed origins (e.g., `http://localhost:8080,https://mygame.com`)

## WebSocket API

### Outgoing Messages (Client to Server)
- `CREATE_ROOM`: `{ "type": "CREATE_ROOM" }`
- `JOIN_ROOM`: `{ "type": "JOIN_ROOM", "payload": { "roomId": "ABCDEF" } }`
- `MESSAGE`: `{ "type": "MESSAGE", "payload": { ... } }`

### Incoming Messages (Server to Client)
- `CONNECTED`: `{ "type": "CONNECTED", "payload": { "id": "..." } }`
- `ROOM_CREATED`: `{ "type": "ROOM_CREATED", "payload": { "roomId": "ABCDEF" } }`
- `JOINED_ROOM`: `{ "type": "JOINED_ROOM", "payload": { "roomId": "ABCDEF", "hostId": "...", "players": [...] } }`
- `PLAYER_JOINED`: `{ "type": "PLAYER_JOINED", "payload": { "playerId": "..." } }`
- `PLAYER_LEFT`: `{ "type": "PLAYER_LEFT", "payload": { "playerId": "..." } }`
- `HOST_CHANGED`: `{ "type": "HOST_CHANGED", "payload": { "hostId": "..." } }`
- `MESSAGE`: `{ "type": "MESSAGE", "payload": { "senderId": "...", "data": { ... } } }`
- `ERROR`: `{ "type": "ERROR", "payload": { "message": "..." } }`

