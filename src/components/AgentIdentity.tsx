import { m, useReducedMotion } from 'framer-motion';
import { Section } from './Section';
import { NodeCard } from './MachineAuth';
import { Quote } from './Quote';
import { StatCounter } from './StatCounter';

// ---- AI agents: the newest kind of "user" ----
// Every date, quote and number here is from a primary source (spec text,
// RFC, datatracker, vendor docs). The commentary is, as usual, not neutral.

interface Hop {
  id: string;
  name: string;
  sub: string;
  color: string;
  snark: string;
  glyph: string;
}

const chain: Hop[] = [
  {
    id: 'you',
    glyph: 'YOU',
    name: 'You',
    sub: 'Passkey + MFA',
    color: '#00ff00',
    snark: 'The last strongly authenticated thing in this chain. Everything after you is vibes.',
  },
  {
    id: 'agent',
    glyph: 'AI',
    name: 'The Agent',
    sub: 'Not a user. Not a service.',
    color: '#facc15',
    snark:
      'Reads every web page, ticket and GitHub issue you point it at, and believes all of them. Holds your token.',
  },
  {
    id: 'mcp',
    glyph: 'MCP',
    name: 'MCP Server',
    sub: 'OAuth Resource Server (since 2025-06)',
    color: '#A855F7',
    snark:
      'In the March 2025 spec it could also be its own authorization server. Three months later, that was rewritten.',
  },
  {
    id: 'api',
    glyph: 'API',
    name: 'Your API',
    sub: 'Authorization: Bearer …',
    color: '#ff0000',
    snark: 'Sees a valid token with the right scopes. Has no idea a language model is holding it.',
  },
];

interface SpecRevision {
  version: string;
  change: string;
  /** null = the revision has no authorization section at all. */
  optional: boolean | null;
}

// Source: modelcontextprotocol.io/specification/<version>/changelog
const mcpRevisions: SpecRevision[] = [
  { version: '2024-11-05', change: 'Launch. No authorization section at all.', optional: null },
  { version: '2025-03-26', change: 'Adds an authorization framework based on OAuth 2.1.', optional: true },
  { version: '2025-06-18', change: 'Rewritten. MCP server becomes an OAuth Resource Server (RFC 9728, RFC 8707).', optional: true },
  { version: '2025-11-25', change: 'Client ID Metadata Documents recommended for client registration.', optional: true },
  { version: '2026-07-28', change: 'Dynamic Client Registration deprecated.', optional: true },
];

const agentIds = [
  { name: 'Microsoft Entra Agent ID', note: 'GA Apr 2026' },
  { name: 'Okta Cross App Access', note: 'ID-JAG, an IETF draft' },
  { name: 'Auth0 for AI Agents', note: 'GA Nov 2025' },
  { name: 'AWS AgentCore Identity', note: 'Bedrock' },
  { name: 'Google A2A Agent Cards', note: 'securitySchemes' },
  { name: 'IETF WIMSE · AIMS', note: 'draft-ietf-wimse-aims' },
  { name: 'IETF Web Bot Auth', note: 'HTTP Message Signatures' },
  { name: 'OpenID AAuth WG', note: 'formed Nov 2026' },
];

const Arrow = () => {
  const reduceMotion = useReducedMotion();
  return (
    <div className="flex md:flex-col items-center justify-center gap-1 py-1 md:py-0 md:px-1">
      <span className="sr-only">hands your token to, unverified:</span>
      <m.span
        aria-hidden="true"
        animate={reduceMotion ? undefined : { opacity: [0.3, 1, 0.3] }}
        transition={{ repeat: Infinity, duration: 1.6 }}
        className="text-[var(--color-warning)] font-bold text-sm"
      >
        ?
      </m.span>
      <span className="text-zinc-600 text-sm leading-none md:hidden" aria-hidden="true">▼</span>
      <span className="text-zinc-600 text-sm leading-none hidden md:inline" aria-hidden="true">▶</span>
    </div>
  );
};

function DelegationChain() {
  return (
    <div className="w-full max-w-4xl mx-auto font-mono">
      <div className="flex flex-col md:flex-row items-stretch">
        {chain.map((hop, i) => (
          <div key={hop.id} className="contents">
            {i > 0 && <Arrow />}
            <NodeCard node={hop} />
          </div>
        ))}
      </div>
      <div className="text-center mt-3 text-[10px] text-zinc-600 italic">
        hover or tap each hop to see who it thinks it is
      </div>
    </div>
  );
}

// RFC 8693 §4.1, Figure 6 shape — with the actors renamed to today's cast.
function ActorToken() {
  const key = (k: string) => <span className="text-[var(--color-warning)]">"{k}"</span>;
  const str = (v: string, cls = 'text-[var(--color-terminal)]') => <span className={cls}>"{v}"</span>;
  const dim = (s: string) => <span className="text-zinc-500">{s}</span>;
  return (
    <pre className="max-w-xl mx-auto bg-zinc-900 border border-zinc-700 font-mono text-left text-xs md:text-sm p-5 rounded-sm overflow-x-auto">
      <code>
        {dim('{')}{'\n  '}
        {key('aud')}{': '}{str('mcp-server-github', 'text-zinc-400')}{',\n  '}
        {key('sub')}{': '}{str('you@company.com')}{',\n  '}
        {key('act')}{': '}{dim('{')}{'  '}<span className="text-zinc-600">{'// current actor'}</span>{'\n    '}
        {key('sub')}{': '}{str('subagent-02', 'text-white font-bold')}{',\n    '}
        {key('act')}{': '}{dim('{')}{'  '}<span className="text-zinc-600">{'// prior actor'}</span>{'\n      '}
        {key('sub')}{': '}{str('agent-7f3a', 'text-zinc-500')}{'\n    '}
        {dim('}')}{'\n  '}
        {dim('}')}{'\n'}
        {dim('}')}
      </code>
    </pre>
  );
}

function SpecChurn() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full max-w-3xl mx-auto font-mono text-left border border-zinc-800 text-sm md:text-base">
        <caption className="caption-bottom pt-3 text-xs text-zinc-500 tracking-wide">
          MCP specification changelogs, modelcontextprotocol.io
        </caption>
        <thead>
          <tr className="border-b border-zinc-800 text-zinc-500 uppercase text-xs tracking-widest">
            <th scope="col" className="p-3">Revision</th>
            <th scope="col" className="p-3">What changed</th>
            <th scope="col" className="p-3 text-right whitespace-nowrap">"Authorization is…"</th>
          </tr>
        </thead>
        <tbody className="text-gray-300">
          {mcpRevisions.map((r) => (
            <tr key={r.version} className="border-b border-zinc-900 last:border-0">
              <th scope="row" className="p-3 text-white font-bold whitespace-nowrap align-top">{r.version}</th>
              <td className="p-3 align-top">{r.change}</td>
              <td className="p-3 align-top text-right whitespace-nowrap font-bold">
                {r.optional === null ? (
                  <span className="text-zinc-600">n/a</span>
                ) : (
                  <span className="text-[var(--color-error)]">OPTIONAL</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function AgentIdentitySection() {
  const reduceMotion = useReducedMotion();
  return (
    <>
      <Section id="agents" className="border-t border-neutral-900 bg-black">
        <div className="max-w-4xl mx-auto w-full space-y-16">
          <m.div
            initial={reduceMotion ? { opacity: 0 } : { scale: 0.92, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: 'spring', damping: 18 }}
            className="bg-black p-8 border border-[var(--color-warning)] text-center shadow-[0_0_40px_rgba(250,204,21,0.25)]"
          >
            <h3 className="text-3xl md:text-5xl font-black mb-5 uppercase text-[var(--color-warning)] tracking-tight">
              AND THEN THE AGENTS ARRIVE
            </h3>
            <p className="text-xl md:text-2xl text-[var(--color-terminal)] mb-3 font-mono">
              "Let's have the AI do it. It just needs access to everything."
            </p>
            <p className="text-lg text-gray-400 font-mono mb-6">
              "It's just OAuth. We already have OAuth."
            </p>
            <div className="bg-[var(--color-warning)] text-black font-bold p-4 text-xl uppercase">
              The agent just wanted to help.
            </div>
          </m.div>

          <div className="text-center space-y-6">
            <h2 className="huge-text text-white">Who is this request from?</h2>
            <p className="text-xl md:text-2xl text-gray-400">
              Not you. Not a service. Something in between, acting on your behalf, with your token, on instructions it
              read in a GitHub issue.
            </p>
          </div>

          <DelegationChain />

          <div className="text-center space-y-6">
            <p className="text-xl md:text-2xl text-gray-300">
              Token Exchange (<span className="text-white font-bold">RFC 8693</span>, 2020) lets a token say who is acting
              for whom. It nests.
            </p>
            <ActorToken />
            <Quote tone="error" cite="RFC 8693 §4.1, on nested act claims" className="max-w-2xl text-base md:text-lg">
              Prior actors identified by any nested "act" claims are informational only and are not to be considered in
              access control decisions.
            </Quote>
            <p className="text-xl text-gray-500 font-bold tracking-widest uppercase">
              The chain of custody is a comment.
            </p>
          </div>
        </div>
      </Section>

      <Section id="authorization-is-optional" className="border-t border-neutral-900 border-dashed bg-neutral-950">
        <div className="max-w-4xl mx-auto w-full text-center space-y-16">
          <div className="space-y-6">
            <h2 className="huge-text text-[var(--color-error)]">Authorization is optional.</h2>
            <p className="text-xl md:text-2xl text-gray-300">
              Not a joke. That is the <span className="text-white font-bold">Model Context Protocol</span> spec. Four
              revisions since auth was added. The sentence survived every one.
            </p>
          </div>

          <SpecChurn />

          <p className="text-lg md:text-xl text-gray-400">
            Every revision since March 2025 is built on <span className="text-white font-bold">OAuth 2.1</span>. OAuth 2.1 is still an
            Internet-Draft. It reached <span className="text-white font-bold">-17</span> in October 2026.
          </p>

          <div className="space-y-8">
            <p className="text-xl md:text-2xl text-gray-300">
              Meanwhile, the login flow itself becomes the exploit. <br className="hidden md:block" />
              <span className="text-white font-bold">CVE-2025-6514</span>: <span className="font-mono">mcp-remote</span> runs
              a shell command hidden in the server's <span className="font-mono">authorization_endpoint</span>.
              CVSS <span className="text-[var(--color-error)] font-bold">9.6</span>.
            </p>
            <Quote
              tone="terminal"
              cite='Simon Willison, "The lethal trifecta for AI agents" (June 2025)'
              className="max-w-3xl text-base md:text-xl"
            >
              Access to your private data. Exposure to untrusted content. The ability to externally communicate.
              <br />
              <br />
              Here's the really bad news: we still don't know how to 100% reliably prevent this from happening.
            </Quote>
            <Quote tone="error" cite="Invariant Labs, on the GitHub MCP prompt-injection attack (May 2025)" className="max-w-3xl text-base md:text-xl">
              many users already opt for an 'Always Allow' confirmation policy
            </Quote>
          </div>

          <div className="space-y-6">
            <p className="text-xl md:text-2xl text-gray-300">So everyone ships an "Agent ID."</p>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-3 max-w-4xl mx-auto font-mono">
              {agentIds.map((v) => (
                <li
                  key={v.name}
                  className="border border-zinc-800 bg-black p-3 text-left transition-colors hover:border-[var(--color-warning)]"
                >
                  <div className="text-white text-xs md:text-sm font-bold leading-tight">{v.name}</div>
                  <div className="text-[10px] md:text-xs text-zinc-500 mt-1">{v.note}</div>
                </li>
              ))}
            </ul>
            <p className="text-xl text-gray-500 font-bold uppercase">None of them agree on what an agent is.</p>
          </div>

          <div className="border border-zinc-800 bg-black p-8">
            <div className="text-sm text-zinc-500 uppercase tracking-widest mb-3">
              Machine identities, including AI agents, per human
            </div>
            <StatCounter
              target={109}
              suffix=" : 1"
              duration={1800}
              className="block text-[clamp(3rem,12vw,7rem)] font-black text-[var(--color-warning)] leading-none font-mono"
            />
            <div className="text-xs text-zinc-500 mt-4 tracking-wide">
              — Idira (Palo Alto Networks), 2026 Identity Security Landscape
            </div>
          </div>

          <p className="text-xl md:text-2xl text-white font-bold uppercase tracking-widest">
            You finally solved who the user is. <br />
            <span className="text-[var(--color-error)]">The user is no longer a person.</span>
          </p>
        </div>
      </Section>
    </>
  );
}
