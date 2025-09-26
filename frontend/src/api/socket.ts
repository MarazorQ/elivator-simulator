import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function getSocket(baseUrl: string) {
  if (socket) return socket
  socket = io(baseUrl, { transports: ['websocket'] })
  return socket
}
