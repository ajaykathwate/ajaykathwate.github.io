import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { assistant, experience, hero, links, previa, profile, roles, stats, usedAt } from '@/content/resume';

const tex = readFileSync('docs/resume.tex', 'utf8');
/** The résumé as plain text: LaTeX commands, braces and spacing removed. */
const plain = tex
  .replace(/\\textasciitilde~?/g, '~')
  .replace(/\$\\rightarrow\$/g, '→')
  .replace(/--/g, '–')
  .replace(/\\,/g, ' ')
  .replace(/\\%/g, '%')
  .replace(/\\textbf\{/g, '')
  .replace(/[{}]/g, '')
  .replace(/\s+/g, ' ');
const flat = (s: string) => s.replace(/\*\*/g, '').replace(/\s+/g, ' ');

/** Every file under `dir`, skipping dot-folders such as the biodata's git-ignored `.local/`. */
const walk = (dir: string): string[] =>
  readdirSync(dir)
    .filter((f) => !f.startsWith('.'))
    .flatMap((f) => {
      const p = join(dir, f);
      return statSync(p).isDirectory() ? walk(p) : [p];
    });
/** Everything that ends up on the site or in the public repository. */
const textFiles = [
  ...walk('src'),
  ...walk('biodata'),
  ...walk('public'),
  ...walk('docs'),
  ...walk('tests'),
  ...walk('scripts'),
  ...walk('.github'),
  'index.html',
  'README.md',
  'CLAUDE.md',
  'site.config.ts',
].filter((f) => /\.(m?[jt]sx?|mts|css|html|svg|json|txt|md|tex|ya?ml)$/.test(f));

/** An Indian mobile number however it is written: +91 …, or ten digits starting 6–9 (optionally 5 + 5). */
const PHONE = /\+91[\s-]*\d|(?<!\d)[6-9]\d{4}[\s-]?\d{5}(?!\d)/;
/** SHA-256 of the name Ajay asked to keep off the site (lower case, no spaces), so this repo never spells it. */
const LEFT_OUT = '8be34a15d88ee0f9cf781909294f23069c077f06118f784c288bdef344f912da';
const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');

describe('what the site and the public repo may never say', () => {
  it('never shows a phone number', () => {
    for (const f of textFiles) expect(readFileSync(f, 'utf8'), f).not.toMatch(PHONE);
  });

  it('never uses the name Ajay asked to leave out', () => {
    for (const f of textFiles) {
      const words =
        readFileSync(f, 'utf8')
          .toLowerCase()
          .match(/[a-z]+/g) ?? [];
      const hit = words.some((w, i) => sha256(w) === LEFT_OUT || sha256(w + (words[i + 1] ?? '')) === LEFT_OUT);
      expect(hit, f).toBe(false);
    }
  });

  it('never ships the GPS-tagged profile photo', () => {
    expect(walk('public').some((f) => /profile-pic/i.test(f))).toBe(false);
  });
});

describe('résumé facts', () => {
  it('keeps every bullet, word for word', () => {
    expect(experience.map((r) => r.bullets.length)).toEqual([6, 4]);
    expect(previa.bullets).toHaveLength(4);
    for (const b of [...experience.flatMap((r) => r.bullets), ...previa.bullets]) {
      expect(plain, b.title).toContain(flat(b.text));
    }
  });

  it('uses the summary verbatim', () => {
    expect(plain).toContain(profile.summary);
  });

  it('links only to the profiles on the résumé', () => {
    for (const l of Object.values(links)) expect(tex).toContain(l.href);
    expect(tex).toContain(previa.links[0].href);
    expect(tex).toContain(profile.email);
  });

  it('takes every number from the résumé', () => {
    expect(plain).toContain('2.5+ years');
    expect(plain).toContain('~50 customer chats');
    expect(plain).toContain('6 Java backend APIs');
    expect(plain).toContain('roughly 70% faster');
    expect(plain).toContain('~8–9 s to ~2–3 s');
    expect(stats.map((s) => s.value)).toEqual(['2.5+', '~50', '6', '~70%']);
  });

  it('dates the roles as the résumé does', () => {
    expect(experience.map((r) => `${r.start} – ${r.end}`)).toEqual(['Feb 2026 – Present', 'Mar 2024 – Dec 2025']);
    for (const r of experience) expect(plain).toContain(`${r.start} – ${r.end}`);
  });

  it('streams the headline exactly', () => {
    expect(hero.tokens.join('')).toBe(hero.headline[1]);
  });

  it('aims at the three roles', () => {
    expect(roles.map((r) => r.title)).toEqual(['AI Engineer', 'Forward Deployed Engineer', 'Software Engineer']);
  });

  it('only says a skill was used somewhere when that part of the résumé shows it', () => {
    const part = {
      cognizant: plain.slice(plain.indexOf('Cognizant Technology'), plain.indexOf('Akrity Computing, Bangalore')),
      akrity: plain.slice(plain.indexOf('Akrity Computing, Bangalore'), plain.indexOf('Previa – Live')),
      previa: plain.slice(plain.indexOf('Previa – Live')),
    };
    // The words in each part of the résumé that back the claim.
    const evidence: Record<keyof typeof part, Record<string, string>> = {
      cognizant: {
        'Amazon Bedrock': 'Amazon Bedrock',
        'Amazon Connect': 'Amazon Connect',
        'LLM Tool Calling': 'tool calling',
        'Prompt Engineering': 'prompt-driven',
        'PII Masking': 'PII masked',
        Java: 'Java',
        Python: 'Python',
        'AWS Lambda': 'Lambda',
        'Production Troubleshooting': 'root-caused',
      },
      akrity: {
        Webhooks: 'webhook listeners',
        Java: 'Java',
        'Spring Boot': 'Spring Boot',
        'AWS EC2': 'AWS EC2',
        Terraform: 'Terraform',
        MySQL: 'MySQL',
        RabbitMQ: 'RabbitMQ',
        'REST APIs': 'REST APIs',
        Idempotency: 'idempotent',
      },
      previa: {
        Webhooks: 'webhook-driven',
        Go: 'Go backend',
        Docker: 'Docker',
        'GitHub Actions': 'GitHub Actions',
        PostgreSQL: 'PostgreSQL',
      },
    };
    for (const [skill, at] of Object.entries(usedAt)) {
      for (const p of at) {
        const proof = evidence[p][skill];
        expect(proof, `${skill} at ${p}`).toBeDefined();
        expect(part[p], `${skill} at ${p}`).toContain(proof);
      }
    }
    expect(assistant.points.join(' ')).toContain('~50');
  });
});
