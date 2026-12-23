/**
 * Everything the site says about Ajay.
 *
 * The only source of facts is docs/resume.tex: change the résumé first, then this file.
 * Never add numbers, dates, clients or technologies that the résumé does not contain.
 * `**…**` marks phrases the résumé sets in bold; the UI shows them brighter.
 */

export type PlaceId = 'cognizant' | 'akrity' | 'previa';

export const profile = {
  name: 'Ajay Kathwate',
  location: 'Pune, India',
  email: 'ajay.kathwatee@gmail.com',
  current: 'Software Developer at Cognizant',
  /** Ajay's own words (from his design references). */
  intro:
    "I'm a software engineer who enjoys turning ideas into reliable, scalable and AI-powered products. I work at the intersection of backend engineering, product development and applied AI.",
  /** The résumé summary, verbatim. */
  summary:
    'Software Engineer with 2.5+ years of experience building Java/Spring Boot backends and production LLM features on AWS. Shipped an Amazon Bedrock support chatbot that orchestrates 6 enterprise APIs with secure payments and PII protection, working directly with clients from requirements to demos to production.',
} as const;

export const links = {
  github: { label: 'GitHub', handle: 'github.com/ajaykathwate', href: 'https://github.com/ajaykathwate' },
  linkedin: { label: 'LinkedIn', handle: 'linkedin.com/in/ajaykathwate', href: 'https://linkedin.com/in/ajaykathwate' },
  leetcode: { label: 'LeetCode', handle: 'leetcode.com/u/ajaykathwate', href: 'https://leetcode.com/u/ajaykathwate' },
} as const;

export const hero = {
  headline: ['From prompt', 'to production.'],
  /** The second line, split the way a language model streams it. Joined, it must equal headline[1]. */
  tokens: ['to', ' pro', 'duc', 'tion', '.'],
  lead: '2.5+ years building Java/Spring Boot backends and production LLM features on AWS. Most recently I shipped an Amazon Bedrock support chatbot that orchestrates 6 enterprise APIs, working directly with the client from requirements to demos to production.',
} as const;

/** The résumé's impact numbers. */
export const stats = [
  { value: '2.5+', label: 'years building backends and LLM features' },
  { value: '~50', label: 'customer chats a day on the AI assistant' },
  { value: '6', label: 'enterprise APIs behind LLM tool calling' },
  { value: '~70%', label: 'faster Lambda cold starts (8–9 s → 2–3 s)' },
] as const;

/** The three roles Ajay is aiming for, each with the résumé evidence behind it. */
export const roles = [
  {
    id: 'ai',
    title: 'AI Engineer',
    stat: '~50 chats a day',
    proof:
      'Designed and shipped an AI support chatbot on Amazon Connect and Bedrock, with tool calling across 6 Java APIs and PII masked before the model sees it.',
  },
  {
    id: 'fde',
    title: 'Forward Deployed Engineer',
    stat: 'Weekly client demos',
    proof:
      'Work directly with client stakeholders: gathering feedback, proposing improvements and iterating from design through production release.',
  },
  {
    id: 'swe',
    title: 'Software Engineer',
    stat: 'Java · Spring · Go',
    proof:
      'Java and Spring Boot backends with strict state machines and idempotent integrations, plus Previa, an open-source platform built in Go.',
  },
] as const;

/** How Ajay works, in the three words of his design references; every line is backed by the résumé. */
export const pillars = [
  {
    title: 'Build',
    body: 'Java/Spring Boot and Go backends: REST APIs, role-based access, state machines, idempotent handlers and retry queues.',
  },
  {
    title: 'Integrate',
    body: 'LLMs into real products: Amazon Bedrock and Connect, prompt-driven tool calling across enterprise APIs, PII masking.',
  },
  {
    title: 'Deploy',
    body: 'From requirements and weekly client demos to production releases on AWS, owning a client-facing module end to end.',
  },
] as const;

export interface Role {
  id: Exclude<PlaceId, 'previa'>;
  title: string;
  company: string;
  short: string;
  location: string;
  start: string;
  end: string;
  context: string;
  stack: readonly string[];
  /** Each résumé bullet, with a short heading of its own words for scanning. */
  bullets: readonly { title: string; text: string }[];
}

export const experience: readonly Role[] = [
  {
    id: 'cognizant',
    title: 'Software Developer',
    company: 'Cognizant Technology Solutions',
    short: 'Cognizant',
    location: 'Pune',
    start: 'Feb 2026',
    end: 'Present',
    context: 'US toll-collection platform',
    stack: ['Java 21', 'Spring', 'AWS Lambda', 'Amazon Connect', 'Amazon Bedrock', 'Python'],
    bullets: [
      {
        title: 'AI support chatbot',
        text: 'Designed and shipped an end-to-end AI support chatbot using **Amazon Connect, Amazon Bedrock, and a Python Lambda orchestrator**, integrated with existing Java backend services and handling **~50 customer chats per day**.',
      },
      {
        title: 'LLM tool calling',
        text: 'Built prompt-driven **tool calling** that maps user intent to **6 Java backend APIs** (account, dispute, and payment queries), with escalation to human agents for any request the bot cannot resolve on its own.',
      },
      {
        title: 'Client-facing delivery',
        text: 'Worked directly with client stakeholders through **weekly demos**, gathering feedback, proposing improvements, and iterating on evolving requirements from design through production release.',
      },
      {
        title: 'Secure payments & PII',
        text: 'Built secure payment-link generation using signed **JWTs** (single-use, 15-minute expiry) and enforced customer identity checks in the backend APIs themselves, independent of model output, with **PII masked before model invocation**.',
      },
      {
        title: 'Cold-start latency',
        text: 'Cut Java Lambda cold-start latency from **~8–9 s to ~2–3 s** (roughly 70% faster), eliminating chat timeout failures and keeping conversations responsive.',
      },
      {
        title: 'Billing & payments',
        text: 'Delivered billing and payment module features (monthly statements, payment workflows) and root-caused high-priority balance bugs (unapplied, receivable, unbilled) across card, cash, and auto-pay flows by analysing thousands of payment records.',
      },
    ],
  },
  {
    id: 'akrity',
    title: 'Associate Software Engineer',
    company: 'Akrity Computing',
    short: 'Akrity',
    location: 'Bangalore',
    start: 'Mar 2024',
    end: 'Dec 2025',
    context: 'Healthcare platform',
    stack: ['Java', 'Spring Boot', 'MySQL', 'RabbitMQ', 'AWS EC2', 'Terraform'],
    bullets: [
      {
        title: 'Healthcare REST APIs',
        text: 'Owned REST APIs for a healthcare platform with role-based access control and strict state-machine transitions (Shipped → Delivered → Registered), preventing invalid state changes and preserving a complete audit trail.',
      },
      {
        title: 'FHIR / HL7 integrations',
        text: 'Integrated FHIR/HL7-based external health systems by building webhook listeners, retry queues, and idempotent request handlers to survive flaky third-party APIs.',
      },
      {
        title: 'End-to-end ownership',
        text: 'Owned a client-facing module end-to-end, translating requirements into API and backend implementations, coordinating with external teams, and driving development, testing, and production deployment.',
      },
      {
        title: 'Refactoring & reviews',
        text: 'Refactored tightly coupled legacy modules and drove regular code reviews, identifying recurring defect patterns and improving code quality, maintainability, and consistency.',
      },
    ],
  },
];

export const previa = {
  name: 'Previa',
  tagline: 'Live preview environments for GitHub PRs',
  kind: 'Open source',
  links: [
    { label: 'GitHub', href: 'https://github.com/ajaykathwate/Previa' },
    { label: 'previa.live', href: 'https://previa.live' },
  ],
  /** The path a pull request takes, in the résumé's own terms. */
  flow: [
    'Pull request',
    'Webhook → River job',
    'Rootless BuildKit',
    'Isolated preview',
    'Traefik + TLS',
    'Status on the PR',
  ],
  stack: ['Go', 'PostgreSQL', 'River', 'Docker', 'BuildKit', 'gVisor', 'Traefik', 'GitHub Apps API', 'GitHub Actions'],
  bullets: [
    {
      title: 'A preview per pull request',
      text: 'Built a self-hosted developer platform that provisions isolated HTTPS preview environments for GitHub PRs, enabling developers to test changes against their exact commits before merging.',
    },
    {
      title: 'Durable job pipeline',
      text: 'Designed a two-service Go backend using **PostgreSQL and River** for webhook-driven job processing, with generation/revision fencing and reconciliation to handle retries, stale builds, and partial failures.',
    },
    {
      title: 'Secure builds',
      text: 'Implemented secure build execution using rootless **BuildKit**, resource-limited containers, isolated networks, and a custom egress proxy, with AES-256-GCM encrypted secrets withheld from forked repositories.',
    },
    {
      title: 'GitHub & routing',
      text: "Integrated **GitHub Apps and GitHub Actions** for PR status reporting, and built a versioned **Traefik** routing controller with wildcard TLS via Let's Encrypt for reliable preview deployments.",
    },
  ],
} as const;

/** The Cognizant chatbot told as a case study: the same résumé facts, as a request trace. */
export const assistant = {
  name: 'AI support assistant',
  kind: 'In production',
  where: 'Cognizant · US toll-collection platform',
  trace: [
    { step: 'chat', what: 'Customer chat', how: 'Amazon Connect' },
    { step: 'orchestrate', what: 'Intent and tool selection', how: 'Python Lambda + Amazon Bedrock' },
    { step: 'tool_call', what: 'Account · dispute · payment', how: '6 Java backend APIs' },
    { step: 'respond', what: 'Answer, or hand off', how: 'Human agent escalation' },
  ],
  points: [
    '**~50** customer chats a day',
    'Signed **single-use JWT** payment links, 15-minute expiry',
    '**PII masked** before model invocation; identity checks enforced in the APIs',
    'Java Lambda cold start **~8–9 s → ~2–3 s**',
  ],
} as const;

export const skillGroups = [
  {
    id: 'ai',
    label: 'AI & Integrations',
    items: ['Amazon Bedrock', 'Amazon Connect', 'LLM Tool Calling', 'Prompt Engineering', 'PII Masking', 'Webhooks'],
  },
  { id: 'lang', label: 'Languages', items: ['Java', 'Python', 'Go', 'TypeScript / JavaScript', 'SQL'] },
  { id: 'frameworks', label: 'Frameworks', items: ['Spring Boot', 'Spring MVC', 'Spring Security', 'Spring Data JPA'] },
  {
    id: 'cloud',
    label: 'Cloud & DevOps',
    items: ['AWS Lambda', 'API Gateway', 'AWS EC2', 'Docker', 'GitHub Actions', 'CI/CD', 'Linux', 'Terraform'],
  },
  { id: 'data', label: 'Data & Messaging', items: ['MySQL', 'PostgreSQL', 'Redis', 'RabbitMQ'] },
  {
    id: 'concepts',
    label: 'Concepts',
    items: [
      'REST APIs',
      'Microservices',
      'System Design',
      'Idempotency',
      'Caching',
      'Rate Limiting',
      'Database Indexing',
      'Production Troubleshooting',
    ],
  },
] as const;

export type Skill = (typeof skillGroups)[number]['items'][number];

/** Where the résumé shows a skill in use. Skills without an entry are listed on the résumé only. */
export const usedAt: Partial<Record<Skill, readonly PlaceId[]>> = {
  'Amazon Bedrock': ['cognizant'],
  'Amazon Connect': ['cognizant'],
  'LLM Tool Calling': ['cognizant'],
  'Prompt Engineering': ['cognizant'],
  'PII Masking': ['cognizant'],
  Webhooks: ['akrity', 'previa'],
  Java: ['cognizant', 'akrity'],
  Python: ['cognizant'],
  Go: ['previa'],
  'Spring Boot': ['akrity'],
  'AWS Lambda': ['cognizant'],
  'AWS EC2': ['akrity'],
  Docker: ['previa'],
  'GitHub Actions': ['previa'],
  Terraform: ['akrity'],
  MySQL: ['akrity'],
  PostgreSQL: ['previa'],
  RabbitMQ: ['akrity'],
  'REST APIs': ['akrity'],
  Idempotency: ['akrity'],
  'Production Troubleshooting': ['cognizant'],
};

export const places: Record<PlaceId, { name: string; short: string; detail: string }> = {
  cognizant: { name: 'Cognizant', short: 'Cognizant', detail: 'AI support chatbot · US toll-collection platform' },
  akrity: { name: 'Akrity Computing', short: 'Akrity', detail: 'Healthcare platform' },
  previa: { name: 'Previa', short: 'Previa', detail: 'Open-source preview environments' },
};

export const education = {
  degree: 'Bachelor of Engineering',
  field: 'Computer Engineering',
  school: "Modern Education Society's College of Engineering",
  city: 'Pune',
  years: '2019 – 2023',
} as const;
