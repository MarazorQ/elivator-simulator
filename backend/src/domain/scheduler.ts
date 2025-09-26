import { Direction } from './types';
import { Elevator } from './elevator';

/** Picks the best elevator for a hall call using a time-to-serve heuristic. */
export class Scheduler {
  assignHallCall(elevators: Elevator[], floor: number, direction: Direction): Elevator {
    let best: Elevator | null = null;
    let bestScore = Number.POSITIVE_INFINITY;
    for (const e of elevators) {
      const est = e.estimateTimeToServe(floor, direction);
      if (est < bestScore) {
        bestScore = est;
        best = e;
      }
    }
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    return best!;
  }
}
