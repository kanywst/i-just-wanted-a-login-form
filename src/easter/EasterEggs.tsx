import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useReducedMotion } from 'framer-motion';
import { installConsole } from './console';
import { LoginSpiral } from './LoginSpiral';
import { useDialog } from './useDialog';
import {
  OPEN_LOGIN,
  isAdminHash,
  isKonami,
  isWorldPasswordDay,
  matchSecret,
  pushKey,
  pushKonami,
  secrets,
} from './secrets';

const IDLE_MS = 10 * 60 * 1000;
// Long enough to read: 6s, plus 60ms a character past 100.
const toastMs = (msg: string) => 6000 + Math.max(0, msg.length - 100) * 60;
const HIDDEN_TITLE = 'Session expired. Log in again?';

const konamiLines = [
  "$ grant --role superadmin --reason 'konami'",
  '[policy] evaluating 4,812 Rego rules…',
  '[policy] ALLOW (rule 3,211: input.keys == konami)',
  '[audit] logged. Emailed to security@, legal@ and your manager.',
  '[policy] re-evaluating after audit…',
  '[policy] DENY. Cheat codes are not an authorization model.',
];

const files = ['robots.txt', 'humans.txt', 'llms.txt', '.well-known/security.txt', 'admin/'];
// No extension, so GitHub Pages serves it as application/octet-stream and a
// browser would download it. Offer it the way it is meant to be read.
const discovery = '.well-known/openid-configuration';

const ADMIN_HASH = 'Access control by URL fragment. Bold. (That is OWASP A01, by the way.)';

/** What to say on arrival: `/#admin`, or the date. */
function initialToast(): string | null {
  if (isAdminHash(window.location.hash)) return ADMIN_HASH;
  if (isWorldPasswordDay(new Date())) return 'Happy World Password Day. Go change yours. (It is still hunter2.)';
  return null;
}

function isTyping(t: EventTarget | null): boolean {
  if (!(t instanceof HTMLElement)) return false;
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName);
}

function Overlay({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  const dialog = useRef<HTMLDivElement>(null);
  useDialog(dialog, onClose);
  // The dialog itself, not its close button: that sits at the bottom and would
  // scroll a tall sheet to its end and skip the content for a screen reader.
  useEffect(() => dialog.current?.focus(), []);
  return (
    <div
      className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4 overflow-y-auto overscroll-contain"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="w-full max-w-lg max-h-full overflow-y-auto outline-none bg-zinc-950 border border-[var(--color-terminal)] p-6 font-mono text-sm shadow-[0_0_40px_rgba(0,255,0,0.15)]"
      >
        {children}
        <button
          type="button"
          onClick={onClose}
          className="mt-6 text-zinc-400 hover:text-white border-b border-zinc-700 hover:border-white"
        >
          close (esc)
        </button>
      </div>
    </div>
  );
}

/** Everything hidden on the page for the kind of reader who looks. */
export function EasterEggs() {
  const reduceMotion = useReducedMotion();
  // `n` makes a repeated message a new toast: it re-arms the timer and is re-announced.
  const [toast, setToast] = useState<{ msg: string; n: number } | null>(null);
  const [help, setHelp] = useState(false);
  // Hovering or focusing the toast holds it, so nobody has to read at our pace.
  const [paused, setPaused] = useState(false);
  const [konami, setKonami] = useState(0); // lines shown; 0 = closed
  const [login, setLogin] = useState(false);
  const buffer = useRef('');
  const keys = useRef<string[]>([]);

  const say = useCallback((msg: string) => {
    // A new toast is a new node, which never gets the old one's mouseleave or blur.
    setPaused(false);
    setToast((t) => ({ msg, n: (t?.n ?? 0) + 1 }));
  }, []);

  useEffect(() => {
    if (!toast || paused) return;
    const t = setTimeout(() => setToast(null), toastMs(toast.msg));
    return () => clearTimeout(t);
  }, [toast, paused]);

  // DevTools.
  useEffect(() => installConsole(), []);

  // On arrival. A tick later, so the aria-live region exists first and reads it out.
  useEffect(() => {
    const msg = initialToast();
    if (!msg) return;
    const t = setTimeout(() => say(msg), 0);
    return () => clearTimeout(t);
  }, [say]);

  // The form is the payoff at the end of the story, so it stays locked until
  // the reader has seen the footer. Whatever route they take to it.
  const reachedEnd = useRef(false);
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) reachedEnd.current = true;
    });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  const tryLogin = useCallback(() => {
    const footer = document.querySelector('footer');
    if (footer && footer.getBoundingClientRect().top < window.innerHeight) reachedEnd.current = true;
    if (!reachedEnd.current) {
      say('403. Prerequisite not met: read the story first. Your login form is at the end.');
      return;
    }
    // One dialog at a time.
    setHelp(false);
    setKonami(0);
    setLogin(true);
  }, [say]);

  // The `$ login` button in the footer and `login()` in the console.
  useEffect(() => {
    window.addEventListener(OPEN_LOGIN, tryLogin);
    return () => window.removeEventListener(OPEN_LOGIN, tryLogin);
  }, [tryLogin]);

  // Konami: print the terminal one line at a time.
  useEffect(() => {
    if (konami === 0 || konami >= konamiLines.length) return;
    const t = setTimeout(() => setKonami((n) => n + 1), reduceMotion ? 0 : 700);
    return () => clearTimeout(t);
  }, [konami, reduceMotion]);

  const anyOpen = help || login || konami > 0;

  useEffect(() => {
    const root = document.documentElement;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setHelp(false);
        setKonami(0);
        return;
      }
      if (anyOpen || e.ctrlKey || e.metaKey || e.altKey || isTyping(e.target)) return;

      keys.current = pushKonami(keys.current, e.key);
      if (isKonami(keys.current)) {
        keys.current = [];
        setKonami(1);
        return;
      }
      if (e.key === '?') {
        setHelp(true);
        return;
      }

      buffer.current = pushKey(buffer.current, e.key);
      const hit = matchSecret(buffer.current);
      if (!hit) return;
      buffer.current = '';
      if (hit.action === 'login') tryLogin();
      if (hit.action === 'askew') root.classList.toggle('egg-askew');
      if (hit.action === 'roll' && !reduceMotion) {
        root.classList.remove('egg-roll');
        // Spin around the middle of what is on screen, not the middle of a 20,000px page.
        document.getElementById('root')?.style.setProperty(
          'transform-origin',
          `50% ${window.scrollY + window.innerHeight / 2}px`,
        );
        void root.offsetWidth; // restart the animation
        root.classList.add('egg-roll');
        document.getElementById('root')?.addEventListener(
          'animationend',
          (e) => {
            root.classList.remove('egg-roll');
            (e.currentTarget as HTMLElement).style.removeProperty('transform-origin');
          },
          { once: true },
        );
      }
      if (hit.message) say(hit.message);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [anyOpen, reduceMotion, say, tryLogin]);

  // Leave the tab and your session "expires".
  useEffect(() => {
    let title = document.title;
    const onVis = () => {
      if (document.hidden) {
        title = document.title;
        document.title = HIDDEN_TITLE;
      } else if (document.title === HIDDEN_TITLE) {
        document.title = title;
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      if (document.title === HIDDEN_TITLE) document.title = title;
    };
  }, []);

  // Sit still long enough and you get logged out. Once.
  useEffect(() => {
    let fired = false;
    let t = 0;
    const arm = () => {
      clearTimeout(t);
      if (!fired) {
        t = window.setTimeout(() => {
          fired = true;
          say('You were idle for 10 minutes, so we logged you out. (You were never logged in.)');
        }, IDLE_MS);
      }
    };
    const events = ['pointermove', 'keydown', 'scroll', 'touchstart'] as const;
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    arm();
    return () => {
      clearTimeout(t);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [say]);

  // Network.
  useEffect(() => {
    const off = () => say('You are offline. Your IdP is down. Nobody can tell the difference.');
    const on = () => say('Back online. Please log in again.');
    window.addEventListener('offline', off);
    window.addEventListener('online', on);
    return () => {
      window.removeEventListener('offline', off);
      window.removeEventListener('online', on);
    };
  }, [say]);

  // `/#admin` typed after load (the one in the first URL is in initialToast).
  useEffect(() => {
    const check = () => {
      if (isAdminHash(window.location.hash)) say(ADMIN_HASH);
    };
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [say]);

  return createPortal(
    <>
      <div aria-live="polite" className="fixed bottom-4 left-4 right-4 md:right-auto z-[70] pointer-events-none">
        {toast && (
          <div
            key={toast.n}
            tabIndex={0}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            className="pointer-events-auto max-w-md bg-black border border-[var(--color-terminal)] text-[var(--color-terminal)] font-mono text-sm px-4 py-3 shadow-[0_0_24px_rgba(0,255,0,0.2)]">
            <span className="text-zinc-500">$ </span>
            {toast.msg}
          </div>
        )}
      </div>

      {help && (
        <Overlay label="Keyboard shortcuts" onClose={() => setHelp(false)}>
          <h2 className="text-[var(--color-terminal)] text-lg mb-4">Keyboard shortcuts</h2>
          <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-zinc-300">
            <dt className="text-white">?</dt>
            <dd>this sheet</dd>
            <dt className="text-white">↑ ↑ ↓ ↓ ← → ← → B A</dt>
            <dd>request elevated privileges</dd>
            {secrets
              .filter((s) => s.hint)
              .map((s) => (
                <div key={s.word} className="contents">
                  <dt className="text-white">{s.word}</dt>
                  <dd>{s.hint}</dd>
                </div>
              ))}
            <dt className="text-white">F12</dt>
            <dd>talk to us</dd>
          </dl>
          <p className="mt-4 text-zinc-400">Not all of them are listed. That is also how permissions work.</p>
          <h3 className="text-[var(--color-terminal)] mt-6 mb-2">Files nobody reads</h3>
          <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {files.map((f) => (
              <li key={f}>
                <a href={f} className="text-zinc-400 hover:text-white border-b border-zinc-700">
                  /{f}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-zinc-400">
            $ curl -s <span className="text-zinc-300">{new URL(discovery, window.location.href).href}</span>
          </p>
        </Overlay>
      )}

      {konami > 0 && (
        <Overlay label="Privilege escalation" onClose={() => setKonami(0)}>
          <div className="whitespace-pre-wrap font-mono text-[var(--color-terminal)] leading-relaxed" role="log">
            {konamiLines.slice(0, konami).map((l, i) => (
              <div key={l} className={i === konamiLines.length - 1 ? 'text-[var(--color-error)] font-bold' : undefined}>
                {l}
              </div>
            ))}
          </div>
        </Overlay>
      )}

      {login && (
        <LoginSpiral
          onClose={(gaveUp) => {
            setLogin(false);
            if (gaveUp) say('Wise. Most people never find the give-up button.');
          }}
        />
      )}
    </>,
    document.body,
  );
}
