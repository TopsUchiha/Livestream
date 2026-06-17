import { useEffect, useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { io } from 'socket.io-client'

// Connect to our server
const socket = io('http://localhost:5000')

function StreamPage() {
  const { roomId } = useParams()       // get roomId from the URL
  const navigate = useNavigate()
  const username = localStorage.getItem('username')

  const localVideoRef = useRef(null)   // ref to the <video> element showing your webcam
  const [messages, setMessages] = useState([])
  const [message, setMessage] = useState('')
  const [viewers, setViewers] = useState(0)
  const peersRef = useRef({})          // stores WebRTC connections to each viewer

  useEffect(() => {
    // Start webcam
    startWebcam()

    // Join the room as streamer
    socket.emit('join-room', roomId)

    // When a viewer joins, create a WebRTC offer for them
    socket.on('user-joined', (viewerId) => {
      setViewers(v => v + 1)
      createOffer(viewerId)
    })

    // When viewer sends back an answer
    socket.on('answer', ({ answer, from }) => {
      peersRef.current[from]?.setRemoteDescription(answer)
    })

    // ICE candidates help establish the connection path
    socket.on('ice-candidate', ({ candidate, from }) => {
      peersRef.current[from]?.addIceCandidate(candidate)
    })

    // Receive chat messages
    socket.on('chat-message', ({ username, message }) => {
      setMessages(prev => [...prev, { username, message }])
    })

    return () => {
      socket.off('user-joined')
      socket.off('answer')
      socket.off('ice-candidate')
      socket.off('chat-message')
    }
  }, [roomId])

  const startWebcam = async () => {
    try {
      // Ask browser for webcam + mic access
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      localVideoRef.current.srcObject = stream
      // Store stream so we can attach it to WebRTC connections
      localVideoRef.current.stream = stream
    } catch (err) {
      alert('Could not access webcam. Please allow camera access.')
    }
  }

  const createOffer = async (viewerId) => {
    // Create a peer connection for this viewer
    const peer = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] })
    peersRef.current[viewerId] = peer

    // Add our webcam tracks to the connection
    const stream = localVideoRef.current.stream
    stream.getTracks().forEach(track => peer.addTrack(track, stream))

    // Send ICE candidates to the viewer
    peer.onicecandidate = (e) => {
      if (e.candidate) {
        socket.emit('ice-candidate', { candidate: e.candidate, roomId })
      }
    }

    // Create and send the offer
    const offer = await peer.createOffer()
    await peer.setLocalDescription(offer)
    socket.emit('offer', { offer, roomId })
  }

  const sendMessage = () => {
    if (!message.trim()) return
    socket.emit('chat-message', { roomId, message, username })
    setMessage('')
  }

 const endStream = async () => {
  // Stop all webcam tracks — this turns off the camera light
  const stream = localVideoRef.current?.srcObject
  if (stream) {
    stream.getTracks().forEach(track => track.stop())
  }

  // Close all peer connections
  Object.values(peersRef.current).forEach(peer => peer.close())

  // Tell server this stream is over
  await fetch(`http://localhost:5000/api/streams/${roomId}`, { method: 'DELETE' })

  navigate('/dashboard')
}

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col">

      {/* Navbar */}
      <div className="bg-gray-800 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold animate-pulse">LIVE</span>
          <span className="font-semibold">You are streaming</span>
          <span className="text-gray-400 text-sm">👥 {viewers} viewers</span>
        </div>
        <button
          onClick={endStream}
          className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-lg text-sm font-semibold transition"
        >
          End Stream
        </button>
      </div>

      <div className="flex flex-1 gap-4 p-4">

        {/* Video */}
        <div className="flex-1">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full rounded-2xl bg-black"
          />
        </div>

        {/* Chat */}
        <div className="w-80 bg-gray-800 rounded-2xl flex flex-col">
          <div className="p-4 border-b border-gray-700 font-semibold">💬 Live Chat</div>

          {/* Messages */}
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

          {/* Input */}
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

export default StreamPage