import { Injectable, OnModuleInit } from '@nestjs/common';
import { Elevator } from '../domain/elevator';
import { Scheduler } from '../domain/scheduler';
import { SystemSnapshot } from '../domain/types';
import { HallCallDto, CarCallDto, ConfigDto } from './dtos';
import { 
  DEFAULT_FLOORS, 
  DEFAULT_ELEVATORS, 
  DEFAULT_TICK_MS, 
  DEFAULT_MOVE_PER_FLOOR_MS, 
  DEFAULT_DOOR_OPEN_MS, 
  DEFAULT_DOOR_DWELL_MS, 
  DEFAULT_DOOR_CLOSE_MS 
} from './constants';
import { Mutex } from 'async-mutex';
import { StateGateway } from '../interfaces/ws.gateway';

@Injectable()
export class SystemService implements OnModuleInit {
  private floors: number;
  private elevators: Elevator[] = [];
  private scheduler = new Scheduler();
  private tickMs: number;
  private movePerFloorMs: number;
  private doorOpenMs: number;
  private doorDwellMs: number;
  private doorCloseMs: number;
  private interval?: NodeJS.Timeout;
  private lock = new Mutex();

  constructor(private readonly gateway: StateGateway) {
    this.floors = Number(process.env.FLOORS ?? DEFAULT_FLOORS);
    const elevatorCount = Number(process.env.ELEVATORS ?? DEFAULT_ELEVATORS);
    this.tickMs = Number(process.env.TICK_MS ?? DEFAULT_TICK_MS);
    this.movePerFloorMs = Number(process.env.MOVE_PER_FLOOR_MS ?? DEFAULT_MOVE_PER_FLOOR_MS);
    this.doorOpenMs = Number(process.env.DOOR_OPEN_MS ?? DEFAULT_DOOR_OPEN_MS);
    this.doorDwellMs = Number(process.env.DOOR_DWELL_MS ?? DEFAULT_DOOR_DWELL_MS);
    this.doorCloseMs = Number(process.env.DOOR_CLOSE_MS ?? DEFAULT_DOOR_CLOSE_MS);
    this.resetSystem(this.floors, elevatorCount);
  }

  onModuleInit() {
    this.interval = setInterval(async () => {
      await this.lock.runExclusive(() => {
        for (const e of this.elevators) e.tick(this.tickMs);
        this.gateway.broadcastState(this.snapshot());
      });
    }, this.tickMs);
  }

  private resetSystem(floors: number, elevatorsCount: number) {
    this.floors = floors;
    this.elevators = [];
    for (let i = 0; i < elevatorsCount; i++) {
      const e = new Elevator(
        `E${i+1}`,
        this.floors,
        this.movePerFloorMs,
        this.doorOpenMs,
        this.doorDwellMs,
        this.doorCloseMs,
      );
      this.elevators.push(e);
    }
  }

  async hallCall(dto: HallCallDto) {
    await this.lock.runExclusive(() => {
      const target = Math.max(1, Math.min(this.floors, dto.floor));
      const best = this.scheduler.assignHallCall(this.elevators, target, dto.direction);
      best.addStop(target);
      this.gateway.broadcastState(this.snapshot());
    });
  }

  async carCall(dto: CarCallDto) {
    await this.lock.runExclusive(() => {
      const e = this.elevators.find(x => x.id === dto.elevatorId);
      if (!e) return;
      const target = Math.max(1, Math.min(this.floors, dto.floor));
      e.addStop(target);
      this.gateway.broadcastState(this.snapshot());
    });
  }

  async config(dto: ConfigDto) {
    await this.lock.runExclusive(() => {
      this.resetSystem(dto.floors, dto.elevators);
      this.gateway.broadcastState(this.snapshot());
    });
  }

  snapshot(): SystemSnapshot {
    return {
      floors: this.floors,
      elevators: this.elevators.map(e => e.snapshot()),
      tickMs: this.tickMs,
      movePerFloorMs: this.movePerFloorMs,
      doorOpenMs: this.doorOpenMs,
      doorDwellMs: this.doorDwellMs,
      doorCloseMs: this.doorCloseMs,
    };
  }
}
