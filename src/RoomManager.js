const Room = require('./Room');
const { generateRoomId, log } = require('./utils');
const { MESSAGE_TYPES } = require('./constants');

class RoomManager {
  constructor() {
    this.rooms = new Map();
  }

  createRoom(host) {
    let roomId = generateRoomId();
    while (this.rooms.has(roomId)) {
      roomId = generateRoomId();
    }

    const room = new Room(roomId, host);
    this.rooms.set(roomId, room);
    log(`Room created: ${roomId}`);

    host.send(JSON.stringify({
      type: MESSAGE_TYPES.ROOM_CREATED,
      payload: { roomId }
    }));

    return room;
  }

  joinRoom(roomId, client) {
    const room = this.rooms.get(roomId);
    if (!room) {
      client.send(JSON.stringify({
        type: MESSAGE_TYPES.ERROR,
        payload: { message: 'Room not found' }
      }));
      return null;
    }

    room.addClient(client);
    client.send(JSON.stringify({
      type: MESSAGE_TYPES.JOINED_ROOM,
      payload: { 
        roomId,
        hostId: room.host.id,
        players: Array.from(room.clients).map(c => c.id)
      }
    }));

    return room;
  }

  leaveRoom(client) {
    if (!client.roomId) return;

    const room = this.rooms.get(client.roomId);
    if (room) {
      room.removeClient(client);
      if (room.isEmpty()) {
        this.rooms.delete(room.id);
        log(`Room deleted: ${room.id}`);
      }
    }
  }

  getRoom(roomId) {
    return this.rooms.get(roomId);
  }
}

module.exports = new RoomManager();
