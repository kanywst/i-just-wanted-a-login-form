import { describe, expect, it } from 'vitest';
import { securityTxt } from './securityTxt';

describe('securityTxt', () => {
  const txt = securityTxt(new Date('2026-12-10T00:00:00Z'));

  it('has the two fields RFC 9116 requires', () => {
    expect(txt).toMatch(/^Contact: https:\/\//m);
    expect(txt).toMatch(/^Expires: 2027-06-08T00:00:00Z$/m);
  });

  it('expires less than a year after the build', () => {
    const expires = new Date(txt.match(/^Expires: (.+)$/m)![1]);
    expect(expires.getTime() - Date.parse('2026-12-10T00:00:00Z')).toBeLessThan(365 * 864e5);
  });
});
