import { SITE_URL } from './share.ts';

// RFC 9116 wants Expires less than a year out, so stamp it at build time.
// (A real security.txt belongs at the host root; under a project subpath
// it is for people who look, not for scanners.)
export function securityTxt(now: Date): string {
  const expires = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000)
  return `# Found a vulnerability? In a static page with no backend, no login and no users?
# Impressive. Tell us anyway.
Contact: https://github.com/kanywst/i-just-wanted-a-login-form/issues
Expires: ${expires.toISOString().replace(/\.\d{3}Z$/, 'Z')}
Preferred-Languages: en, ja
Canonical: ${SITE_URL}.well-known/security.txt
# Bounty: one (1) login form, when we finish building it.
`
}
