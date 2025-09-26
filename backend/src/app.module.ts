import { Module } from '@nestjs/common';
import { SystemService } from './application/system.service';
import { SystemController } from './interfaces/system.controller';
import { StateGateway } from './interfaces/ws.gateway';

@Module({
  imports: [],
  controllers: [SystemController],
  providers: [SystemService, StateGateway],
})
export class AppModule {}
