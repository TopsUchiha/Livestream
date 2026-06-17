const db = require('../database')

// All database actions for users in one place
const User = {

  // Find a user by email
  findByEmail: (email) => {
    return db.prepare('SELECT * FROM users WHERE email = ?').get(email)
  },

  // Find a user by username
  findByUsername: (username) => {
    return db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  },

  // Create a new user
  create: (username, email, password) => {
    return db.prepare('INSERT INTO users (username, email, password) VALUES (?, ?, ?)')
      .run(username, email, password)
  }

}

module.exports = User