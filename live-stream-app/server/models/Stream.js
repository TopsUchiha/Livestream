const db = require('../database')

const Stream = {

  // Get all live streams
  getAll: () => {
    return db.prepare('SELECT * FROM streams WHERE is_live = 1').all()
  },

  // Create a new stream
  create: (title, streamer, roomId) => {
    return db.prepare('INSERT INTO streams (title, streamer, room_id) VALUES (?, ?, ?)')
      .run(title, streamer, roomId)
  },

  // End a stream
  end: (roomId) => {
    return db.prepare('UPDATE streams SET is_live = 0 WHERE room_id = ?')
      .run(roomId)
  }

}

module.exports = Stream