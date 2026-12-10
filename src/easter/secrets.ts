// Pure logic behind the easter eggs: what counts as a secret, and when.
// Kept free of React and the DOM so it can be tested on its own.

export const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
] as const;

export type SecretAction = 'login' | 'askew' | 'roll';

export interface Secret {
  /** What you type, anywhere on the page outside a text field. */
  word: string;
  /** Something that happens besides (or instead of) a toast. */
  action?: SecretAction;
  /** One line for the `?` help sheet. Omit to keep the word off it. */
  hint?: string;
  /** The toast. Omit when the word opens something instead. */
  message?: string;
}

export const secrets: Secret[] = [
  // Left off the `?` sheet: the form is the payoff at the end of the story.
  { word: 'login', action: 'login' },
  {
    word: 'askew',
    hint: 'how your permissions model looks',
    action: 'askew',
    message: 'Your access control model, viewed from production.',
  },
  {
    word: 'do a barrel roll',
    action: 'roll',
    message: 'Rotating all keys. (Only the page. Your keys are from 2019.)',
  },
  {
    word: 'hunter2',
    hint: 'your password',
    message: 'hunter2? All I see is *******. (bash.org #244321)',
  },
  {
    word: 'sudo',
    hint: 'make me a sandwich',
    message: 'you are not in the sudoers file. This incident will be reported.',
  },
  {
    word: 'admin',
    message: '403 Forbidden. Granting role `admin` requires approval from role `admin`.',
  },
  {
    word: 'password',
    message:
      'Password must be 16+ characters, include a symbol, and change every 90 days. (NIST SP 800-63B told everyone to stop doing the last two in 2017.)',
  },
  {
    word: 'mfa',
    message: 'Approve the push on your phone. And this one. And this one. (MFA fatigue — Uber, 2022.)',
  },
  {
    word: 'whoami',
    message: 'anonymous. Unauthenticated, unauthorized, and unidentified.',
  },
  {
    word: 'iddqd',
    message: 'God mode is just RBAC with one role. Every company has it. It is called "the founder."',
  },
  { word: 'xyzzy', message: 'Nothing happens. (Your access request is also still pending.)' },
];

const longest = Math.max(...secrets.map((s) => s.word.length));

/** The secret whose word the typed buffer ends with, if any. */
export function matchSecret(buffer: string): Secret | undefined {
  const tail = buffer.toLowerCase();
  return secrets.find((s) => tail.endsWith(s.word));
}

/** Append a key to the rolling buffer, keeping only what a word could need. */
export function pushKey(buffer: string, key: string): string {
  if (key.length !== 1) return buffer;
  return (buffer + key).slice(-longest);
}

/** Append a key to the rolling Konami window. */
export function pushKonami(keys: string[], key: string): string[] {
  if (key === 'Shift' || key === 'CapsLock') return keys;
  return [...keys, key.length === 1 ? key.toLowerCase() : key].slice(-KONAMI.length);
}

export function isKonami(keys: string[]): boolean {
  return keys.length === KONAMI.length && keys.every((k, i) => k === KONAMI[i]);
}

/** World Password Day: the first Thursday of May. */
export function isWorldPasswordDay(d: Date): boolean {
  return d.getMonth() === 4 && d.getDay() === 4 && d.getDate() <= 7;
}

/** Fragments that look like someone trying to reach an admin page by URL. */
export function isAdminHash(hash: string): boolean {
  return /^#\/?(admin|root|superuser|sudo|dashboard\/admin)\/?$/i.test(hash);
}

// Lets the console helpers and the footer button reach the React side.
export const OPEN_LOGIN = 'ijwalf:open-login';

export function openLogin(): void {
  window.dispatchEvent(new Event(OPEN_LOGIN));
}
