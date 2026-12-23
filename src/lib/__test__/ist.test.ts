import { addDays, hasStarted, istTimestamp, todayInIst } from '@/lib/ist';

describe('IST dates', () => {
  it('moves to the next day at midnight in India, not at midnight UTC', () => {
    expect(todayInIst(Date.parse('2026-12-23T18:29:59Z'))).toBe('2026-12-23');
    expect(todayInIst(Date.parse('2026-12-23T18:30:00Z'))).toBe('2026-12-24');
  });

  it('adds days across the end of a year', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02');
  });

  it('counts a window as started from its exact start time', () => {
    const startsAt = istTimestamp('2026-12-23', '08:00');
    const start = Date.parse('2026-12-23T02:30:00Z');
    expect(hasStarted(startsAt, start - 1)).toBe(false);
    expect(hasStarted(startsAt, start)).toBe(true);
  });
});
