import { Units, Millimeters } from '../units';
import { generateId, ProjectId } from '../ids';

describe('Domain', () => {
  it('unit conversions work', () => {
    expect(Units.mmToPoints(10 as Millimeters)).toBeCloseTo(28.3465);
  });

  it('generates IDs', () => {
    const id = generateId<ProjectId>();
    expect(id).toBeDefined();
  });
});
