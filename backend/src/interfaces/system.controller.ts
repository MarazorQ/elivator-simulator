import { Body, Controller, Get, Post } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { SystemService } from '../application/system.service';
import { HallCallDto, CarCallDto, ConfigDto } from '../application/dtos';

@ApiTags('system', 'requests')
@Controller('api')
export class SystemController {
  constructor(private readonly system: SystemService) {}

  @Get('system/state')
  @ApiTags('system')
  @ApiOperation({ summary: 'Get current system state', description: 'Returns current state of all elevators and system configuration' })
  @ApiResponse({ status: 200, description: 'Current system state' })
  getState() {
    return this.system.snapshot();
  }

  @Post('requests/hall')
  @ApiTags('requests')
  @ApiOperation({ summary: 'Make hall call', description: 'Request an elevator from a specific floor with direction' })
  @ApiBody({ type: HallCallDto })
  @ApiResponse({ status: 200, description: 'Hall call processed successfully' })
  async hall(@Body() dto: HallCallDto) {
    await this.system.hallCall(dto);
    return { ok: true };
  }

  @Post('requests/car')
  @ApiTags('requests')
  @ApiOperation({ summary: 'Make car call', description: 'Request destination floor from inside an elevator cab' })
  @ApiBody({ type: CarCallDto })
  @ApiResponse({ status: 200, description: 'Car call processed successfully' })
  async car(@Body() dto: CarCallDto) {
    await this.system.carCall(dto);
    return { ok: true };
  }

  @Post('system/config')
  @ApiTags('system')
  @ApiOperation({ summary: 'Update system configuration', description: 'Change number of floors and elevators (resets system)' })
  @ApiBody({ type: ConfigDto })
  @ApiResponse({ status: 200, description: 'System configuration updated successfully' })
  async config(@Body() dto: ConfigDto) {
    await this.system.config(dto);
    return { ok: true };
  }
}
