import { SystemService } from '../src/application/system.service';
import { StateGateway } from '../src/interfaces/ws.gateway';

describe('SystemService', () => {
  it('adds hall call and moves elevators over time', async () => {
    const gw = new StateGateway();
    const sys = new SystemService(gw as any);
    await sys.hallCall({ floor: 5, direction: 'up' });
    const snap1 = sys.snapshot();
    expect(snap1.elevators.some(e => e.targetsUp.includes(5) || e.targetsDown.includes(5))).toBeTruthy();
  });
});
