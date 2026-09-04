import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { io } from 'socket.io-client'
import { useAuth } from './index'

const SocketContext = createContext()

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001'

export function SocketProvider({ children }) {
  const { token } = useAuth()
  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [onlineCount, setOnlineCount] = useState({ count: 0, authenticatedUsers: 0 })
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const socketRef = useRef(null)

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      auth: {
        token: token || null,
      },
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    })

    socketRef.current = newSocket
    setSocket(newSocket)

    newSocket.on('connect', () => {
      console.log('[Socket] Connected to real-time server:', newSocket.id)
      setIsConnected(true)
    })

    newSocket.on('disconnect', (reason) => {
      console.log('[Socket] Disconnected:', reason)
      setIsConnected(false)
    })

    newSocket.on('users:online_count', (data) => {
      setOnlineCount(data)
    })

    newSocket.on('notification:new', (notif) => {
      setNotifications((prev) => [
        {
          id: Date.now() + Math.random(),
          read: false,
          timestamp: new Date().toISOString(),
          ...notif,
        },
        ...prev,
      ])
      setUnreadCount((prev) => prev + 1)
    })

    return () => {
      newSocket.disconnect()
      socketRef.current = null
      setSocket(null)
      setIsConnected(false)
    }
  }, [token])

  const subscribe = (event, callback) => {
    if (!socketRef.current) return () => {}
    socketRef.current.on(event, callback)
    return () => {
      if (socketRef.current) {
        socketRef.current.off(event, callback)
      }
    }
  }

  const emit = (event, data) => {
    if (socketRef.current && isConnected) {
      socketRef.current.emit(event, data)
    }
  }

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    )
    setUnreadCount((prev) => Math.max(0, prev - 1))
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  const clearNotifications = () => {
    setNotifications([])
    setUnreadCount(0)
  }

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        onlineCount,
        notifications,
        unreadCount,
        subscribe,
        emit,
        markAsRead,
        markAllAsRead,
        clearNotifications,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}
