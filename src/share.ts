// One entry per section that gets its own share link.
//
// - `id` is the section's DOM id, so `/#<id>` jumps to it.
// - The build (vite.config.ts) emits `s/<id>/index.html` with its own
//   Open Graph tags and `og/<id>.png`, then redirects to `/#<id>`.
// - `og/<id>.png` is rendered from scripts/og-card.html (see CLAUDE.md).

export type ShareAccent = 'terminal' | 'error' | 'warning';

export interface ShareCard {
  id: string;
  /** Page title and og:title. */
  title: string;
  /** The big line on the card. */
  punch: string;
  /** The small line under it, also og:description. */
  sub: string;
  accent: ShareAccent;
  /** Set for code-like punchlines, which read badly in the display face. */
  mono?: boolean;
}

export const SITE_URL = 'https://kanywst.github.io/i-just-wanted-a-login-form/';

export const shareCards: ShareCard[] = [
  {
    id: 'sso-tax',
    title: 'The SSO tax',
    punch: '+16,567%',
    sub: 'What turning on SSO costs on Appsmith: $15/mo to $2,500/mo.',
    accent: 'warning',
  },
  {
    id: 'jwt',
    title: 'At least the tokens are safe',
    punch: '"alg": "none"',
    sub: 'JWT has a mode where the signature is optional.',
    accent: 'error',
    mono: true,
  },
  {
    id: 'service-mesh',
    title: 'It\'s just mTLS',
    punch: 'It\'s just mTLS.',
    sub: 'The two containers just wanted to talk to each other.',
    accent: 'error',
  },
  {
    id: 'agents',
    title: 'Who is this request from?',
    punch: 'Who is this request from?',
    sub: 'Prior actors identified by any nested "act" claims are informational only. (RFC 8693)',
    accent: 'warning',
  },
  {
    id: 'authorization-is-optional',
    title: 'Authorization is OPTIONAL',
    punch: 'Authorization is OPTIONAL.',
    sub: 'The MCP spec. Every revision since 2025-03-26.',
    accent: 'error',
  },
  {
    id: 'ship-it',
    title: 'So you do what you have to do',
    punch: 'So you do what you have to do.',
    sub: 'auth.go, after all of it.',
    accent: 'terminal',
  },
];

export const accentColor: Record<ShareAccent, string> = {
  terminal: '#00ff00',
  error: '#ff0000',
  warning: '#facc15',
};
