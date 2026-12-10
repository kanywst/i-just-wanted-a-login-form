import { useEffect, useRef, useState, type FormEvent } from 'react';

// The login form the whole site is about. You finally get one.

const idps = [
  'Google', 'Microsoft Entra ID', 'Okta', 'Auth0', 'Cognito', 'Keycloak', 'Ping',
  'Zitadel', 'Firebase', 'Supabase', 'Clerk', 'GitHub', 'LDAP', 'SAML (ask IT)',
];

const scopes = [
  'Read your profile',
  'Read your contacts',
  'Read and send email as you',
  'Act on your behalf (offline_access, forever)',
  'Delegate all of the above to an AI agent you have never heard of',
];

type Step = 'form' | 'idp' | 'otp' | 'push' | 'consent' | 'expired';

interface Props {
  onClose: (gaveUp: boolean) => void;
}

const field =
  'w-full bg-black border border-zinc-700 focus:border-[var(--color-terminal)] outline-none px-3 py-2 text-white';
const primary =
  'w-full bg-[var(--color-terminal)] text-black font-bold uppercase tracking-widest py-2 hover:bg-white transition-colors';

export function LoginSpiral({ onClose }: Props) {
  const [step, setStep] = useState<Step>('form');
  const [round, setRound] = useState(1);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = dialog.current;
    (d?.querySelector<HTMLElement>('input, button:not([data-close])') ?? d)?.focus();
  }, [step]);

  // Escape closes it wherever focus is (the push step has nothing to focus).
  // Focus goes back to where it was when the form opened.
  // `onClose` is a fresh function each render, so read it through a ref:
  // re-running this effect would hand focus back mid-form.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current(true);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus();
    };
  }, []);

  useEffect(() => {
    if (step !== 'push') return;
    const t = setTimeout(() => setStep('consent'), 2500);
    return () => clearTimeout(t);
  }, [step]);

  const submit = (next: Step) => (e: FormEvent) => {
    e.preventDefault();
    setStep(next);
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4">
      <div
        ref={dialog}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ijwalf-login-title"
        className="w-full max-w-md bg-zinc-950 border border-[var(--color-terminal)] p-6 font-mono shadow-[0_0_40px_rgba(0,255,0,0.15)]"
      >
        <div className="flex justify-between items-start mb-6">
          <h2 id="ijwalf-login-title" className="text-[var(--color-terminal)] text-xl">
            {step === 'expired' ? 'Session expired' : 'Log in'}
          </h2>
          <button
            data-close
            type="button"
            onClick={() => onClose(true)}
            className="text-zinc-500 hover:text-white text-sm"
            aria-label="Give up"
          >
            give up ✕
          </button>
        </div>

        {step === 'form' && (
          <form onSubmit={submit('idp')} className="space-y-4">
            <label className="block text-sm text-zinc-400">
              Username
              <input className={field} autoComplete="off" name="ijwalf-user" />
            </label>
            <label className="block text-sm text-zinc-400">
              Password
              <input className={field} type="password" autoComplete="off" name="ijwalf-pass" />
            </label>
            <button className={primary}>Log in</button>
            <p className="text-xs text-zinc-600">Nothing you type leaves this page. Nothing you type is checked, either.</p>
          </form>
        )}

        {step === 'idp' && (
          <div className="space-y-3">
            <p className="text-sm text-zinc-400">Your organization requires single sign-on. Choose your identity provider:</p>
            <ul className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto">
              {idps.map((name) => (
                <li key={name}>
                  <button
                    type="button"
                    onClick={() => setStep('otp')}
                    className="w-full text-left text-sm border border-zinc-800 hover:border-[var(--color-terminal)] px-2 py-1 text-zinc-300"
                  >
                    {name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {step === 'otp' && (
          <form onSubmit={submit('push')} className="space-y-4">
            <p className="text-sm text-zinc-400">We sent a 6-digit code to your email. Your email requires SSO. Your SSO requires this code.</p>
            <label className="block text-sm text-zinc-400">
              Code
              <input className={field} inputMode="numeric" autoComplete="one-time-code" name="ijwalf-otp" />
            </label>
            <button className={primary}>Verify</button>
          </form>
        )}

        {step === 'push' && (
          <div className="space-y-4 text-sm text-zinc-400" role="status">
            <p>Approve the sign-in request on your phone.</p>
            <p className="text-[var(--color-warning)]">Waiting for approval…</p>
            <p className="text-xs text-zinc-600">Did not get it? We sent three more, just in case.</p>
          </div>
        )}

        {step === 'consent' && (
          <form onSubmit={submit('expired')} className="space-y-4">
            <p className="text-sm text-zinc-400">
              <span className="text-white font-bold">I Just Wanted a Login Form</span> would like to:
            </p>
            <ul className="text-sm text-zinc-300 space-y-1 list-disc pl-5">
              {scopes.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <button className={primary}>Allow</button>
            <p className="text-xs text-zinc-600">There is no Deny button. There never really was.</p>
          </form>
        )}

        {step === 'expired' && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">
              Your session expired while you were logging in. Please log in again.
            </p>
            <p className="text-xs text-zinc-600">Attempt {round}. Average time to log in: still running.</p>
            <button
              type="button"
              className={primary}
              onClick={() => {
                setRound((r) => r + 1);
                setStep('form');
              }}
            >
              Log in again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
