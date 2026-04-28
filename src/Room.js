const { MESSAGE_TYPES } = require('./constants');
const { log } = require('./utils');

class Room {
  constructor(id, host) {
    this.id = id;
    this.host = host;
    this.clients = new Set();
    this.addClient(host);
  }

  addClient(client) {
    this.clients.add(client);
    client.roomId = this.id;
    
    // Notify other clients that a new player joined
    this.broadcast({
      type: MESSAGE_TYPES.PLAYER_JOINED,
      payload: { playerId: client.id }
    }, client);

    log(`Client ${client.id} joined room ${this.id}`);
  }

  removeClient(client) {
    if (this.clients.delete(client)) {
      client.roomId = null;
      log(`Client ${client.id} left room ${this.id}`);

      if (this.clients.size > 0) {
        this.broadcast({
          type: MESSAGE_TYPES.PLAYER_LEFT,
          payload: { playerId: client.id }
        });

        if (this.host === client) {
          this.host = Array.from(this.clients)[0];
          log(`Host changed in room ${this.id} to client ${this.host.id}`);
          this.broadcast({
            type: MESSAGE_TYPES.HOST_CHANGED,
            payload: { hostId: this.host.id }
          });
        }
      }
      return true;
    }
    return false;
  }

  broadcast(message, excludeClient = null) {
    const data = JSON.stringify(message);
    this.clients.forEach(client => {
      if (client !== excludeClient && client.readyState === 1) { // 1 = OPEN
        client.send(data);
      }
    });
  }

  isEmpty() {
    return this.clients.size === 0;
  }
}

module.exports = Room;
