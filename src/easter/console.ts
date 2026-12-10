// What you find when you open DevTools.
import { openLogin } from './secrets';

const green = 'color:#00ff00;font-family:monospace;';
const red = 'color:#ff0000;font-weight:bold;font-size:20px;';
const dim = 'color:#888;font-family:monospace;';

const banner = String.raw`
  +--------------------------------+
  |  Username  [________________]  |
  |  Password  [________________]  |
  |                  [ Log in ]    |
  +--------------------------------+
   ^ this is all you wanted.
     you got 14 identity providers.
`;

type Command = { name: string; does: string; run: () => unknown };

const commands: Command[] = [
  {
    name: 'login()',
    does: 'log in. Simple.',
    run: () => {
      openLogin();
      return 'Redirecting to your identity provider. Which one? Good question.';
    },
  },
  {
    name: 'logout()',
    does: 'log out',
    run: () => 'You were never logged in. Your refresh token, however, is valid until 2038.',
  },
  {
    name: 'whoami()',
    does: 'who are you, really',
    run: () => ({
      sub: 'anonymous',
      iss: 'nobody',
      aud: 'everyone',
      roles: [],
      act: { sub: 'an AI agent acting on behalf of someone who left the company' },
      authenticated: false,
    }),
  },
  {
    name: 'sudo()',
    does: 'become root',
    run: () => 'you are not in the sudoers file. This incident will be reported.',
  },
  {
    name: 'grantAdmin()',
    does: 'escalate privileges',
    run: () => {
      console.log('%cPOST /api/users/me/roles {"role":"admin"}', green);
      console.log('%c200 OK', green);
      return 'That worked. It should not have. That is OWASP A01, the category with the most findings of all.';
    },
  },
  {
    name: 'decodeJwt()',
    does: 'inspect your token',
    run: () => ({ header: { alg: 'none', typ: 'JWT' }, payload: { admin: true }, signature: '' }),
  },
  { name: 'help()', does: 'this list', run: () => printHelp() },
];

function printHelp(): string {
  console.log(
    '%cAvailable in this console:\n' +
      commands.map((c) => `  ${c.name.padEnd(14)} ${c.does}`).join('\n') +
      '\n\nOn the page: press ? for more. Some words do things if you type them.',
    green,
  );
  return '¯\\_(ツ)_/¯';
}

let installed = false;

/** Print the banner and put the commands on `window`. Safe to call twice. */
export function installConsole(): void {
  if (installed || typeof window === 'undefined') return;
  installed = true;

  console.log(`%c${banner}`, green);
  console.log('%cStop!', red);
  console.log(
    '%cThis is a browser feature intended for developers. If someone told you to paste something here ' +
      'to get admin access, that is not how it works.\nAdmin access is obtained the normal way: by ' +
      'asking in Slack until someone gives up and adds you to the group.',
    dim,
  );
  console.log(
    '%cWe are not hiring. We are just tired.\nType help() for what you can do here.',
    green,
  );

  const w = window as unknown as Record<string, unknown>;
  for (const c of commands) {
    const key = c.name.replace('()', '');
    if (key in w) continue; // never clobber anything real
    w[key] = () => c.run();
  }
}
