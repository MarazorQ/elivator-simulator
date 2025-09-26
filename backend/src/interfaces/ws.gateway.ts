import { WebSocketGateway, WebSocketServer, OnGatewayInit } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { SystemSnapshot } from '../domain/types';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class StateGateway implements OnGatewayInit {
  @WebSocketServer()
  server!: Server;

  afterInit() {
    // eslint-disable-next-line no-console
    console.log('WebSocket gateway initialized');
  }

  broadcastState(state: SystemSnapshot) {
    if (this.server) {
      this.server.emit('state', state);
    }
  }
}
