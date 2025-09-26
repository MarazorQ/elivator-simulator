import { Elevator } from '../src/domain/elevator';
import { Scheduler } from '../src/domain/scheduler';

const mk = () =>
  new Elevator('E1', 10, 700, 400, 700, 400);

describe('Scheduler', () => {
  it('assigns idle elevator by distance', () => {
    const e1 = mk(); // starts at floor 1
    const e2 = new Elevator('E2', 10, 700, 400, 700, 400);
    // move e2 to floor 8
    (e2 as any).currentFloor = 8;
    const s = new Scheduler();
    const chosen = s.assignHallCall([e1, e2], 6, 'up');
    expect(chosen.id).toBe('E2');
  });

  it('prefers elevator already going towards target', () => {
    const e1 = mk();
    (e1 as any).currentFloor = 5;
    (e1 as any).direction = 'up';
    (e1 as any).addStop(9);
    const e2 = mk();
    (e2 as any).currentFloor = 3;
    (e2 as any).direction = 'down';
    (e2 as any).addStop(1);
    const s = new Scheduler();
    const chosen = s.assignHallCall([e1, e2], 7, 'up');
    expect(chosen.id).toBe('E1');
  });
});
