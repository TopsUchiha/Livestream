import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

function Dashboard() {
  const navigate = useNavigate()
  const username = localStorage.getItem('username')

  const [streams, setStreams] = useState([])
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)

  // Load all live streams when page opens
  useEffect(() => {
    fetchStreams()
  }, [])

  const fetchStreams = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/streams')
      const data = await res.json()
      setStreams(data)
    } catch (err) {
      console.error('Could not fetch streams')
    }
  }

  const startStream = async () => {
    if (!title.trim()) return alert('Enter a stream title')
    setLoading(true)

    try {
      const res = await fetch('http://localhost:5000/api/streams/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, streamer: username })
      })

      const data = await res.json()
      // Go to the stream page with the unique room ID
      navigate(`/stream/${data.roomId}`)
    } catch (err) {
      alert('Could not start stream')
    }

    setLoading(false)
  }

  const logout = () => {
    localStorage.clear()
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">

      {/* Navbar */}
      <div className="bg-gray-800 px-6 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold text-purple-400">🎥 LiveStream</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-400">Hello, <span className="text-white font-semibold">{username}</span></span>
          <button onClick={logout} className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm transition">
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6">

        {/* Start a stream section */}
        <div className="bg-gray-800 rounded-2xl p-6 mb-8">
          <h2 className="text-xl font-bold mb-4">🔴 Start a New Stream</h2>
          <div className="flex gap-3">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter your stream title..."
              className="flex-1 bg-gray-700 text-white px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
            <button
              onClick={startStream}
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 px-6 py-3 rounded-lg font-semibold transition"
            >
              {loading ? 'Starting...' : 'Go Live'}
            </button>
          </div>
        </div>

        {/* Live streams list */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">📺 Live Now</h2>
            <button onClick={fetchStreams} className="text-purple-400 hover:underline text-sm">
              Refresh
            </button>
          </div>

          {streams.length === 0 ? (
            <div className="bg-gray-800 rounded-2xl p-10 text-center text-gray-500">
              No streams live right now. Be the first to go live!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {streams.map((stream) => (
                <div key={stream.id} className="bg-gray-800 rounded-2xl p-5 hover:bg-gray-750 transition">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">LIVE</span>
                    <span className="text-gray-400 text-sm">{stream.streamer}</span>
                  </div>
                  <h3 className="font-semibold text-lg mb-4">{stream.title}</h3>
                  <button
                    onClick={() => navigate(`/watch/${stream.room_id}`)}
                    className="w-full bg-purple-600 hover:bg-purple-700 py-2 rounded-lg transition text-sm font-semibold"
                  >
                    Watch Stream
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  )
}

export default Dashboard