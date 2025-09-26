export type Direction = 'up' | 'down' | 'idle';
export type DoorState = 'open' | 'opening' | 'closing' | 'closed';

export interface ElevatorSnapshot {
  id: string;
  currentFloor: number;
  direction: Direction;
  doorState: DoorState;
  targetsUp: number[];
  targetsDown: number[];
}

export interface SystemSnapshot {
  floors: number;
  elevators: ElevatorSnapshot[];
  tickMs: number;
  movePerFloorMs: number;
  doorOpenMs: number;
  doorDwellMs: number;
  doorCloseMs: number;
}

// API Request/Response types
export interface HallCallRequest {
  floor: number;
  direction: 'up' | 'down';
}

export interface CarCallRequest {
  elevatorId: string;
  floor: number;
}

export interface ConfigRequest {
  floors: number;
  elevators: number;
}

export interface ApiResponse {
  ok: boolean;
} 