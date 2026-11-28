import { describe, expect, it } from 'vitest';
import {
  displayTime,
  parseTimeRange,
  performanceWindow,
  zonedTime,
} from './schedule';

describe('parseTimeRange', () => {
  it.each([
    ['3:00pm', { hour: 15, minute: 0 }, undefined],
    ['7:30pm', { hour: 19, minute: 30 }, undefined],
    ['12:00pm', { hour: 12, minute: 0 }, undefined],
    ['12:00am', { hour: 0, minute: 0 }, undefined],
    ['6:00pm PST', { hour: 18, minute: 0 }, undefined],
    ['3pm - 8pm', { hour: 15, minute: 0 }, { hour: 20, minute: 0 }],
    ['9am - 8pm', { hour: 9, minute: 0 }, { hour: 20, minute: 0 }],
    ['10 - 11:30am', { hour: 10, minute: 0 }, { hour: 11, minute: 30 }],
    ['10:30am-12:00pm', { hour: 10, minute: 30 }, { hour: 12, minute: 0 }],
    ['11 - 1pm', { hour: 11, minute: 0 }, { hour: 13, minute: 0 }],
    ['7:30', { hour: 19, minute: 30 }, undefined],
  ])('%s', (input, start, end) => {
    expect(parseTimeRange(input)).toEqual({ start, end });
  });

  it('returns null for garbage', () => {
    expect(parseTimeRange('TBA')).toBeNull();
  });
});

describe('zonedTime', () => {
  it('uses PST (UTC-8) in winter', () => {
    expect(zonedTime(2026, 12, 6, 15, 0).toISOString()).toBe(
      '2026-12-06T23:00:00.000Z'
    );
  });
  it('uses PDT (UTC-7) in summer', () => {
    expect(zonedTime(2026, 7, 4, 15, 0).toISOString()).toBe(
      '2026-07-04T22:00:00.000Z'
    );
  });
});

describe('performanceWindow', () => {
  it('defaults to a 2.5h show when no end time', () => {
    const w = performanceWindow('12/6/2026', '3:00pm')!;
    expect(w.start.toISOString()).toBe('2026-12-06T23:00:00.000Z');
    expect(w.end.toISOString()).toBe('2026-12-07T01:30:00.000Z');
  });
  it('uses the end of a range', () => {
    const w = performanceWindow('8/1/2024', '10 - 11:30am')!;
    expect(w.end.toISOString()).toBe('2024-08-01T18:30:00.000Z');
  });
  it('rejects bad dates', () => {
    expect(performanceWindow('Dec 6', '3pm')).toBeNull();
  });
});

describe('displayTime', () => {
  it.each([
    ['3:00pm', '3:00 PM'],
    ['6:00pm PST', '6:00 PM'],
    ['10 - 11:30am', '10 – 11:30 AM'],
    ['10:30am-12:00pm', '10:30 AM – 12:00 PM'],
  ])('%s → %s', (input, out) => {
    expect(displayTime(input)).toBe(out);
  });
});
