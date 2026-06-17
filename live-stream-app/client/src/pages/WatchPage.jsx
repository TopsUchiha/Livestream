import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'

const socket = io('http://localhost:5000')

function WatchPage() {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const username = localStorage.getItem('username')

  const remoteVideoRef = useRef(null)  // shows the streamer's video
  const peerRef = useRef(null)         // our WebRTC connection to the streamer
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Join the room as viewer
    socket.emit('join-room', roomId)

    // When streamer sends an offer
    socket.on('offer', async ({ offer, from }) => {
      const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
      peerRef.current = peer

      // When we receive video tracks from the streamer, show them
      peer.ontrack = (e) => {
        remoteVideoRef.current.srcObject = e.streams[0]
      }

      // Send our ICE candidates to the streamer
      peer.onicecandidate = (e) => {
        if (e.candidate) {
          socket.emit('ice-candidate', { candidate: e.candidate, roomId })
        }
      }

      // Accept the offer and send back an answer
      await peer.setRemoteDescription(offer)
      const answer = await peer.createAnswer()
      await peer.setLocalDescription(answer)
      socket.emit('answer', { answer, to: from })
    })

    // ICE candidates from streamer
    socket.on('ice-candidate', ({ candidate }) => {
      peerRef.current?.addIceCandidate(candidate)
    })

    // Chat messages
    socket.on('chat-message', ({ username, message }) => {
      setMessages(prev => [...prev, { username, message }])
    })

    return () => {
      socket.off('offer')
      socket.off('ice-candidate')
      socket.off('chat-message')
    }
  }, [roomId])

  const sendMessage = () => {
    if (!message.trim()) return
    socket.emit('chat-message', { roomId, message, username })
    setMessage('')
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">

      {/* Navbar */}
      <div className="bg-gray-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="bg-red-500 text-xs px-2 py-1 rounded-full font-bold animate-pulse">LIVE</span>
          <span className="font-semibold">Watching Stream</span>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          className="bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg text-sm transition"
        >
          ← Back
        </button>
      </div>

      <div className="flex flex-1 gap-4 p-4">

        {/* Video */}
        <div className="flex-1">
          <video
            ref={remoteVideoRef}
            autoPlay
            playsInline
            className="w-full rounded-2xl bg-black"
          />
          <p className="text-gray-500 text-sm text-center mt-2">Waiting for stream to begin...</p>
        </div>

        {/* Chat */}
        <div className="w-80 bg-gray-800 rounded-2xl flex flex-col">
          <div className="p-4 border-b border-gray-700 font-semibold">💬 Live Chat</div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {messages.length === 0 && (
              <p className="text-gray-500 text-sm text-center mt-4">No messages yet...</p>
            )}
            {messages.map((msg, i) => (
              <div key={i} className="text-sm">
                <span className="text-purple-400 font-semibold">{msg.username}: </span>
                <span className="text-gray-200">{msg.message}</span>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-gray-700 flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Say something..."
              className="flex-1 bg-gray-700 text-white px-3 py-2 rounded-lg text-sm focus:outline-none"
            />
            <button
              onClick={sendMessage}
              className="bg-purple-600 hover:bg-purple-700 px-3 py-2 rounded-lg text-sm transition"
            >
              Send
            </button>
          </div>
        </div>

      </div>
    </div>
  )
}

export default WatchPage