import { Direction, DoorState, ElevatorSnapshot } from './types';

export class Elevator {
  public id: string;
  public currentFloor = 1;
  public direction: Direction = 'idle';
  public doorState: DoorState = 'closed';

  // use sets to avoid duplicates
  private targetsUp: Set<number> = new Set();
  private targetsDown: Set<number> = new Set();

  private msToNextFloor = 0;
  private doorTimer = 0; // time remaining for current door phase

  constructor(
    id: string,
    private readonly floors: number,
    private readonly movePerFloorMs: number,
    private readonly doorOpenMs: number,
    private readonly doorDwellMs: number,
    private readonly doorCloseMs: number,
  ) {
    this.id = id;
  }

  snapshot(): ElevatorSnapshot {
    return {
      id: this.id,
      currentFloor: this.currentFloor,
      direction: this.direction,
      doorState: this.doorState,
      targetsUp: [...this.targetsUp].sort((a,b)=>a-b),
      targetsDown: [...this.targetsDown].sort((a,b)=>b-a),
    };
  }

  hasPending(): boolean {
    return this.targetsUp.size > 0 || this.targetsDown.size > 0 || this.doorState !== 'closed' || this.direction !== 'idle';
  }

  addStop(floor: number) {
    if (floor < 1 || floor > this.floors) return;
    if (floor === this.currentFloor && this.doorState !== 'closed') {
      // doors already opening/open; dwell will handle
      return;
    }
    if (floor > this.currentFloor) {
      this.targetsUp.add(floor);
      if (this.direction === 'idle') this.direction = 'up';
    } else if (floor < this.currentFloor) {
      this.targetsDown.add(floor);
      if (this.direction === 'idle') this.direction = 'down';
    } else {
      // same floor; open door immediately if closed
      if (this.doorState === 'closed') {
        this.doorState = 'opening';
        this.doorTimer = this.doorOpenMs;
      }
    }
  }

  /** Estimate time in ms to reach a floor and open doors, given current queues/direction. */
  estimateTimeToServe(target: number, requestedDir: Direction): number {
    // naive but effective heuristic:
    // - if idle: distance * movePerFloor + doorOpen
    // - if moving towards target in same direction and target is on the path: distance ahead * movePerFloor
    //   + (#stops before) * (door cycle)
    // - else: time to finish current direction + reverse + reach target
    const DOOR_CYCLE = this.doorOpenMs + this.doorDwellMs + this.doorCloseMs;
    let time = 0;

    if (this.direction === 'idle') {
      time += Math.abs(target - this.currentFloor) * this.movePerFloorMs + this.doorOpenMs;
      return time;
    }

    const movingUp = this.direction === 'up';
    const current = this.currentFloor;
    const upStops = [...this.targetsUp].sort((a,b)=>a-b);
    const downStops = [...this.targetsDown].sort((a,b)=>b-a);

    const countStopsBefore = (path: number[], t: number, dirUp: boolean) => {
      if (dirUp) return path.filter(f => f > current && f < t).length;
      return path.filter(f => f < current && f > t).length;
    };

    const distance = Math.abs(target - current) * this.movePerFloorMs;
    const onTheWay =
      (movingUp && target >= current && requestedDir !== 'down') ||
      (!movingUp && target <= current && requestedDir !== 'up');

    if (onTheWay) {
      // estimate stops before target in the same direction
      const stopsBefore = movingUp ? countStopsBefore(upStops, target, true) : countStopsBefore(downStops, target, false);
      time += distance + stopsBefore * DOOR_CYCLE;
      return time;
    }

    // Otherwise, finish current direction first
    const endOfPath = movingUp ? (upStops[upStops.length - 1] ?? current) : (downStops[downStops.length - 1] ?? current);
    const toEnd = Math.abs(endOfPath - current) * this.movePerFloorMs + (movingUp ? upStops.length : downStops.length) * DOOR_CYCLE;
    const toTargetAfterReverse = Math.abs(endOfPath - target) * this.movePerFloorMs;
    time += toEnd + toTargetAfterReverse + this.doorOpenMs; // open at target
    return time;
  }

  /** Advance simulation by tickMs */
  tick(tickMs: number) {
    // Handle door state machine first
    if (this.doorState === 'opening' || this.doorState === 'closing') {
      this.doorTimer -= tickMs;
      if (this.doorTimer <= 0) {
        if (this.doorState === 'opening') {
          this.doorState = 'open';
          this.doorTimer = this.doorDwellMs;
        } else if (this.doorState === 'closing') {
          this.doorState = 'closed';
          // choose next direction if queues exist
          this.pickDirectionIfIdle();
        }
      }
      return;
    } else if (this.doorState === 'open') {
      this.doorTimer -= tickMs;
      if (this.doorTimer <= 0) {
        this.doorState = 'closing';
        this.doorTimer = this.doorCloseMs;
      }
      return;
    }

    // If doors closed, move if required
    if (this.direction === 'idle') {
      this.pickDirectionIfIdle();
      return;
    }

    this.msToNextFloor -= tickMs;
    if (this.msToNextFloor <= 0) {
      // move one floor in direction
      if (this.direction === 'up' && this.currentFloor < this.floors) {
        this.currentFloor += 1;
      } else if (this.direction === 'down' && this.currentFloor > 1) {
        this.currentFloor -= 1;
      }
      this.msToNextFloor = this.movePerFloorMs;

      // If we reached a stop, open doors and clear it
      if (this.shouldStopHere()) {
        this.clearStopAtCurrent();
        this.doorState = 'opening';
        this.doorTimer = this.doorOpenMs;
        // Direction might continue after doors close when pickDirectionIfIdle() is called
      } else {
        // If no more stops ahead in current direction, check if we should reverse or idle
        if (!this.hasStopsAhead()) {
          if (this.hasAnyStops()) {
            this.direction = this.direction === 'up' ? 'down' : 'up';
          } else {
            this.direction = 'idle';
          }
        }
      }
    }
  }

  private hasAnyStops(): boolean {
    return this.targetsUp.size > 0 || this.targetsDown.size > 0;
  }

  private hasStopsAhead(): boolean {
    if (this.direction === 'up') {
      for (const f of this.targetsUp) if (f > this.currentFloor) return true;
    } else if (this.direction === 'down') {
      for (const f of this.targetsDown) if (f < this.currentFloor) return true;
    }
    return false;
  }

  private shouldStopHere(): boolean {
    if (this.direction === 'up') return this.targetsUp.has(this.currentFloor);
    if (this.direction === 'down') return this.targetsDown.has(this.currentFloor);
    return false;
  }

  private clearStopAtCurrent() {
    if (this.direction === 'up') this.targetsUp.delete(this.currentFloor);
    if (this.direction === 'down') this.targetsDown.delete(this.currentFloor);
    // If both sets contain current (rare), remove both
    this.targetsDown.delete(this.currentFloor);
    this.targetsUp.delete(this.currentFloor);
  }

  private pickDirectionIfIdle() {
    if (this.direction !== 'idle') return;

    if (this.targetsUp.size > 0 || this.targetsDown.size > 0) {
      // choose nearest target
      const ups = [...this.targetsUp];
      const downs = [...this.targetsDown];
      const nearestUp = ups.sort((a,b)=>Math.abs(a - this.currentFloor) - Math.abs(b - this.currentFloor))[0];
      const nearestDown = downs.sort((a,b)=>Math.abs(a - this.currentFloor) - Math.abs(b - this.currentFloor))[0];
      const dUp = nearestUp !== undefined ? Math.abs(nearestUp - this.currentFloor) : Number.MAX_SAFE_INTEGER;
      const dDown = nearestDown !== undefined ? Math.abs(nearestDown - this.currentFloor) : Number.MAX_SAFE_INTEGER;
      if (dUp <= dDown) this.direction = 'up'; else this.direction = 'down';
      this.msToNextFloor = this.movePerFloorMs;
    } else {
      this.direction = 'idle';
    }
  }
}
