import { describe, expect, it, vi } from 'vitest';
import { installConsole } from './console';
import { OPEN_LOGIN } from './secrets';

describe('installConsole', () => {
  it('prints once and puts the commands on window without clobbering', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const w = window as unknown as Record<string, unknown>;
    w.help = 'already here';
    installConsole();
    installConsole();
    expect(log.mock.calls.filter((c) => String(c[0]).includes('Stop!'))).toHaveLength(1);
    expect(w.help).toBe('already here');
    expect((w.whoami as () => { authenticated: boolean })().authenticated).toBe(false);

    const opened = vi.fn();
    window.addEventListener(OPEN_LOGIN, opened);
    (w.login as () => string)();
    expect(opened).toHaveBeenCalledOnce();
    log.mockRestore();
  });
});
