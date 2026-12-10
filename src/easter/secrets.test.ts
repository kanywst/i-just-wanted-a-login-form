import { describe, expect, it } from 'vitest';
import { KONAMI, isAdminHash, isKonami, isWorldPasswordDay, matchSecret, pushKey, pushKonami, secrets } from './secrets';

const type = (s: string) => [...s].reduce(pushKey, '');

describe('secret words', () => {
  it('matches a word at the end of whatever was typed', () => {
    expect(matchSecret(type('xxsudo'))?.word).toBe('sudo');
    expect(matchSecret(type('HUNTER2'))?.word).toBe('hunter2');
    expect(matchSecret(type('do a barrel roll'))?.action).toBe('roll');
    expect(matchSecret(type('sud'))).toBeUndefined();
  });

  it('ignores named keys such as Shift', () => {
    expect(pushKey('su', 'Shift')).toBe('su');
  });

  it('never grows the buffer past the longest word', () => {
    const longest = Math.max(...secrets.map((s) => s.word.length));
    expect(type('a'.repeat(200))).toHaveLength(longest);
  });

  it('gives every word either a toast or an action', () => {
    for (const s of secrets) expect(s.message ?? s.action).toBeTruthy();
  });

  it('has no word that hides inside another', () => {
    for (const a of secrets)
      for (const b of secrets) if (a !== b) expect(b.word.endsWith(a.word)).toBe(false);
  });
});

describe('konami', () => {
  it('fires on the exact sequence, case-insensitive for B and A', () => {
    const keys = [...KONAMI.slice(0, 8), 'Shift', 'B', 'Shift', 'A'].reduce(pushKonami, ['x', 'y']);
    expect(isKonami(keys)).toBe(true);
  });

  it('does not fire on a near miss', () => {
    expect(isKonami([...KONAMI.slice(0, 9), 'b'].reduce(pushKonami, []))).toBe(false);
  });
});

describe('isWorldPasswordDay', () => {
  it('is the first Thursday of May', () => {
    expect(isWorldPasswordDay(new Date(2026, 4, 7))).toBe(true);
    expect(isWorldPasswordDay(new Date(2027, 4, 6))).toBe(true);
    expect(isWorldPasswordDay(new Date(2026, 4, 14))).toBe(false);
    expect(isWorldPasswordDay(new Date(2026, 5, 4))).toBe(false);
  });
});

describe('isAdminHash', () => {
  it('catches admin-ish fragments and leaves section ids alone', () => {
    expect(isAdminHash('#admin')).toBe(true);
    expect(isAdminHash('#/admin/')).toBe(true);
    expect(isAdminHash('#jwt')).toBe(false);
    expect(isAdminHash('#administration-of-sso')).toBe(false);
  });
});
