const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const Stream = require('../models/Stream')

// GET all live streams — /api/streams
router.get('/', (req, res) => {
  try {
    const streams = Stream.getAll()
    res.json(streams)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// CREATE a stream — /api/streams/create
router.post('/create', (req, res) => {
  try {
    const { title, streamer } = req.body
    const roomId = uuidv4()
    Stream.create(title, streamer, roomId)
    res.json({ roomId, title, streamer })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// END a stream — /api/streams/:roomId
router.delete('/:roomId', (req, res) => {
  try {
    Stream.end(req.params.roomId)
    res.json({ message: 'Stream ended' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router