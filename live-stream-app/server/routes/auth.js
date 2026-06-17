const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const User = require('../models/User')

// REGISTER — /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body

    if (!username || !email || !password)
      return res.status(400).json({ message: 'All fields required' })

    if (User.findByEmail(email))
      return res.status(400).json({ message: 'Email already in use' })

    if (User.findByUsername(username))
      return res.status(400).json({ message: 'Username already taken' })

    const hashed = await bcrypt.hash(password, 10)
    User.create(username, email, hashed)

    res.json({ message: 'Registered successfully' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// LOGIN — /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    const user = User.findByEmail(email)
    if (!user) return res.status(400).json({ message: 'Invalid credentials' })

    const match = await bcrypt.compare(password, user.password)
    if (!match) return res.status(400).json({ message: 'Invalid credentials' })

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    )

    res.json({ token, username: user.username })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router