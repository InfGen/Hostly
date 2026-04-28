const crypto = require('crypto');

function generateRoomId(length = 6) {
  return crypto.randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length)
    .toUpperCase();
}

function log(...args) {
  console.log(`[${new Date().toISOString()}]`, ...args);
}

module.exports = {
  generateRoomId,
  log
};
