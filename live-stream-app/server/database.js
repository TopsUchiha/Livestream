const Database = require('better-sqlite3')
const path = require('path')

// Creates a file called database.sqlite in the server folder
const db = new Database(path.join(__dirname, 'database.sqlite'))

// Create Users table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

// Create Streams table if it doesn't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS streams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    streamer TEXT NOT NULL,
    room_id TEXT UNIQUE NOT NULL,
    is_live INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`)

console.log('✅ Database ready')
module.exports = db