import { ageOn, type Chip, type Contact, type Contents, type Row, type Section, type Step } from './payload';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Drawings ──────────────────────────────────────────────────────────── */

/** Shri Ganesha in a few gold lines: mukut, ears, closed eyes, cheeks and tusk. `--o` orders the strokes. */
const GANESHA: readonly (readonly [d: string, order: number])[] = [
  ['M41 45Q60 39 79 45', 0],
  ['M43 44C43 31 53 23 60 11C67 23 77 31 77 44', 0],
  ['M48 34Q60 30 72 34', 1],
  ['M43 47C31 41 15 45 13 59C11 73 22 85 37 82C41 81 44 78 45 74', 1],
  ['M77 47C89 41 105 45 107 59C109 73 98 85 83 82C79 81 76 78 75 74', 1],
  ['M37 53C28 52 22 57 22 64C22 71 28 75 35 74', 2],
  ['M83 53C92 52 98 57 98 64C98 71 92 75 85 74', 2],
  ['M48 58Q52 61 56 58', 3],
  ['M64 58Q68 61 72 58', 3],
  ['M45 74C47 83 51 88 55 90', 3],
  ['M75 74C73 83 69 88 65 90', 3],
  ['M66 89C71 91 75 94 77 99', 4],
];
const TRUNK = 'M60 62C60 75 57 86 55 96C53 106 57 115 66 115C74 115 76 106 71 102C67 99 63 102 65 106';

function ganesha(className: string): string {
  const lines = GANESHA.map(([d, o]) => `<path pathLength="1" style="--o:${o}" d="${d}"/>`).join('');
  return (
    `<svg class="ganesha ${className}" viewBox="0 0 120 132" aria-hidden="true">` +
    '<path class="halo" pathLength="1" d="M60 10A58 58 0 1 1 60 126A58 58 0 1 1 60 10"/>' +
    `<g class="lines">${lines}<path class="trunk" pathLength="1" style="--o:4" d="${TRUNK}"/></g>` +
    '<g class="gems"><circle cx="60" cy="8" r="2.4"/><circle cx="49" cy="41.6" r="1.3"/><circle cx="54.5" cy="40.6" r="1.3"/><circle cx="65.5" cy="40.6" r="1.3"/><circle cx="71" cy="41.6" r="1.3"/></g>' +
    '<g class="kumkum"><circle cx="60" cy="25" r="2"/><path d="M60 45C62 48 62 51 60 53C58 51 58 48 60 45Z"/></g>' +
    '</svg>'
  );
}

/** A rangoli-style mandala: rings of petals in fine gold lines. */
function mandala(className: string): string {
  const ring = (count: number, radius: number, rx: number, ry: number) =>
    Array.from(
      { length: count },
      (_, i) =>
        `<ellipse cy="${-radius}" rx="${rx}" ry="${ry}" transform="rotate(${((360 / count) * i).toFixed(1)})"/>`,
    ).join('');
  return (
    `<svg class="mandala ${className}" viewBox="-100 -100 200 200" aria-hidden="true">` +
    '<circle r="97"/><circle r="73"/><circle r="45"/><circle r="19"/>' +
    ring(36, 86, 4.2, 10) +
    ring(24, 59, 6, 12.5) +
    ring(12, 32, 6.5, 12) +
    ring(8, 10, 3, 6.5) +
    '</svg>'
  );
}

/** A marigold: eight petals round a red heart. With `bloom` it opens petal by petal, once. */
function marigold(className: string): string {
  const petals = Array.from(
    { length: 8 },
    (_, i) =>
      `<g transform="rotate(${i * 45})"><ellipse class="petal" style="--i:${i}" cy="-5.6" rx="3.1" ry="5.4"/></g>`,
  ).join('');
  return `<svg class="${className}" viewBox="-12 -12 24 24" aria-hidden="true">${petals}<circle class="heart" r="3.2"/></svg>`;
}

/** The toran across the top: strings of marigolds and mango leaves, lowered into place from the middle out. */
function toran(): string {
  const count = 20;
  const drops = Array.from({ length: count }, (_, i) => {
    const x = 14 + i * 28;
    const body =
      i % 2 === 0
        ? `${[7, 14, 21].map((y, j) => `<circle class="bead${j === 1 ? ' deep' : ''}" cx="${x}" cy="${y}" r="3.4"/>`).join('')}<circle class="tip" cx="${x}" cy="27" r="1.7"/>`
        : `<path class="leaf" d="M${x} 3c5 6 5.5 17 0 27c-5.5-10-5-21 0-27z"/><path class="vein" d="M${x} 6v21"/>`;
    return `<g class="drop" style="--d:${Math.abs(i - (count - 1) / 2)}">${body}</g>`;
  }).join('');
  return `<svg class="toran" viewBox="0 0 560 36" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path class="cord" d="M0 2.5h560"/>${drops}</svg>`;
}

const FLOURISH =
  '<svg class="flourish" viewBox="0 0 220 20" aria-hidden="true"><path pathLength="1" d="M98 10c-14-8-30 8-46 0S22 4 4 10"/><path pathLength="1" d="M122 10c14-8 30 8 46 0s30-6 48 0"/><circle cx="110" cy="10" r="3.4"/></svg>';

/** Under each section title: two gold lines that draw outwards from a lotus. */
const DIVIDER =
  '<svg class="divider" viewBox="0 0 180 16" aria-hidden="true">' +
  '<path class="d-line" pathLength="1" d="M78 8H7"/><path class="d-line" pathLength="1" d="M102 8h71"/>' +
  '<circle cx="3" cy="8" r="1.7"/><circle cx="177" cy="8" r="1.7"/>' +
  '<g class="d-lotus"><path d="M90 1.5c3 3.6 3 8.4 0 12-3-3.6-3-8.4 0-12z"/><path d="M90 13.5c-4.2-.6-7.6-3.4-8.6-7.4 4 .4 7 3 8.6 7.4z"/><path d="M90 13.5c4.2-.6 7.6-3.4 8.6-7.4-4 .4-7 3-8.6 7.4z"/></g>' +
  '</svg>';

/** One corner of the gold frame round the detail lists; CSS turns the four copies into place. */
const CORNER =
  '<svg class="corner" viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 21V10.5a8 8 0 0 1 8-8H21"/><path d="M6.5 21v-7.5a6 6 0 0 1 6-6H21"/><circle cx="2.5" cy="2.5" r="1.6"/></svg>';

const CHEVRON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5 10.5 8 6 12.5"/></svg>';

const ICONS: Readonly<Record<string, string>> = {
  bike: '<circle cx="5.5" cy="16.5" r="3.5"/><circle cx="18.5" cy="16.5" r="3.5"/><path d="M5.5 16.5 9 10h5.5l4 6.5M9 10 8 7.5H5.5M14.5 10l2-3h2.5"/>',
  travel:
    '<path d="M12 21s-6.5-5.6-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.3"/>',
  film: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><path d="M10 9.2v5.6l4.6-2.8z"/>',
  cricket:
    '<path d="M17.8 3.5 20.5 6.2 10 16.7 7.3 14z"/><path d="M8.6 15.4 4.5 19.5"/><circle cx="17" cy="17.5" r="2.3"/>',
  music: '<path d="M9 18V6.5l10-2.5v11.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  food: '<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 8.5c0-1.6 1.2-2.2 1.2-3.8M13.5 8.5c0-1.6 1.2-2.2 1.2-3.8"/>',
  active: '<path d="M3 12.5h4l2.2-5.5 4.3 11 2.3-5.5H21"/>',
  tech: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/>',
  book: '<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h12.5v15H7a2.5 2.5 0 0 0-2.5 2.5z"/><path d="M4.5 20.5A2.5 2.5 0 0 1 7 18h12.5"/>',
};
const icon = (name: string) =>
  `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] ?? '<circle cx="12" cy="12" r="3"/>'}</svg>`;

const WHATSAPP =
  '<svg class="wa-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2zm0 17.7a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 19.9zm4.4-6c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8 1c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.6.3 2.7 2.7 0 0 0-.9 2c0 1.2.9 2.4 1 2.5.1.2 1.8 2.7 4.3 3.8 1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.1.2-.6.2-1 .1-1.1l-.6-.3z"/></svg>';

/** An earthen diya. It lights when it scrolls into view; a tap makes it flare and shower petals. */
const DIYA =
  '<svg viewBox="0 0 64 64" aria-hidden="true">' +
  '<defs><radialGradient id="diya-glow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".85"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>' +
  '<circle class="glow" cx="32" cy="24" r="22" fill="url(#diya-glow)"/>' +
  '<path class="flame" d="M32 8c4.5 7.5 7.5 12.5 5 18.5C35.5 30 28.5 30 27 26.5 24.5 20.5 27.5 15.5 32 8z"/>' +
  '<path class="flame-core" d="M32 17c2 3.6 3 6.2 1.8 8.8-.8 1.6-2.8 1.6-3.6 0-1.2-2.6-.2-5.2 1.8-8.8z"/>' +
  '<path class="wick" d="M32 29v4"/>' +
  '<path class="bowl" d="M9 34c3 13 43 13 46 0-9 3.6-37 3.6-46 0z"/>' +
  '<path class="rim" d="M9 34c9 3.6 37 3.6 46 0"/>' +
  '</svg>';

/* ── Parts ─────────────────────────────────────────────────────────────── */

/** "Ajay Kathwate" → "Ajay <em>Kathwate</em>". */
function nameHtml(name: string): string {
  const words = name.trim().split(/\s+/);
  const last = words.pop() ?? '';
  return words.length ? `${esc(words.join(' '))} <em>${esc(last)}</em>` : esc(last);
}

function gallery({ photos }: Contents, urls: readonly string[]): string {
  const slides = photos
    .map(
      (p, i) =>
        `<figure class="slide"><img src="${urls[i]}" width="${p.width}" height="${p.height}" alt="${esc(p.alt)}" decoding="async" draggable="false"></figure>`,
    )
    .join('');
  if (photos.length < 2)
    return `<div class="arch-wrap"><div class="arch"><div class="slides">${slides}</div></div></div>`;
  const dots = photos
    .map(
      (_, i) =>
        `<button type="button" class="dot" data-to="${i}" aria-label="Photo ${i + 1} of ${photos.length}" aria-current="${i === 0}"></button>`,
    )
    .join('');
  return `
    <div class="arch-wrap">
      <div class="arch">
        <div class="slides" data-slides tabindex="0" role="group" aria-roledescription="carousel" aria-label="Photos">${slides}</div>
        <button type="button" class="nav prev" data-step="-1" aria-label="Previous photo">${CHEVRON}</button>
        <button type="button" class="nav next" data-step="1" aria-label="Next photo">${CHEVRON}</button>
      </div>
    </div>
    <div class="dots">${dots}</div>`;
}

const chip = (c: Chip, i: number) =>
  typeof c === 'string'
    ? `<li class="plain" style="--i:${i}">${esc(c)}</li>`
    : `<li style="--i:${i}">${icon(c[0])}<span>${esc(c[1])}</span></li>`;

const step = (s: Step, i: number) =>
  `<li class="step${i === 0 ? ' now' : ''}" style="--i:${i}"><span class="when">${esc(s.when)}</span><span class="what">${esc(s.what)}</span><span class="where">${esc(s.where)}</span></li>`;

function whatsapp({ whatsapp: number, message }: Contact): string {
  const digits = number.replace(/\D/g, '');
  const href = `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
  const shown =
    digits.length === 12 && digits.startsWith('91') ? `+91 ${digits.slice(2, 7)} ${digits.slice(7)}` : `+${digits}`;
  return `<a class="wa" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${WHATSAPP}<span>Message on WhatsApp</span></a><p class="wa-number">${esc(shown)}</p>`;
}

/** The doors over the page: Shri Ganesha draws himself, the invocation and name appear, and the doors open. */
function cover(name: string, invocation: string): string {
  return `
    <div class="cover" data-cover aria-hidden="true">
      <div class="door left">${mandala('door-mandala')}</div>
      <div class="door right">${mandala('door-mandala')}</div>
      <div class="cover-content">
        ${ganesha('cover-ganesha')}
        ${invocation ? `<p class="cover-invocation" lang="sa">${esc(invocation)}</p>` : ''}
        <p class="cover-name">${esc(name)}</p>
      </div>
    </div>`;
}

/* ── Behaviour: everything runs once, or on input ─────────────────────── */

/** Opens the doors when their moment is over (the `hold` animation ends) or on a tap, then takes them away. */
function playCover(root: HTMLElement, opened: () => void): void {
  const doors = root.querySelector<HTMLElement>('[data-cover]');
  if (!doors) return opened();
  document.documentElement.classList.add('covered');
  let done = false;
  const open = () => {
    if (done) return;
    done = true;
    doors.classList.add('open');
    opened();
    const right = doors.querySelector('.door.right');
    const finish = (e: Event) => {
      if (e.target !== right) return;
      doors.remove();
      document.documentElement.classList.remove('covered');
    };
    right?.addEventListener('animationend', finish);
    right?.addEventListener('animationcancel', finish);
  };
  doors.addEventListener('click', open);
  doors.addEventListener('animationend', (e) => {
    if (e.target === doors && e.animationName === 'hold') open();
  });
}

/** Marigold, rose and jasmine petals fall once across the screen; the layer removes itself when the last one lands. */
function shower(): void {
  if (calm()) return;
  const layer = document.createElement('div');
  layer.className = 'shower';
  layer.setAttribute('aria-hidden', 'true');
  let last: HTMLElement | undefined;
  let longest = 0;
  for (let i = 0; i < 30; i++) {
    const petal = document.createElement('i');
    const delay = Math.random() * 0.9;
    const time = 2.6 + Math.random() * 1.6;
    petal.className = `fall c${i % 4}`;
    petal.style.cssText = [
      `--x:${(Math.random() * 100).toFixed(1)}vw`,
      `--dx:${((Math.random() - 0.5) * 90).toFixed(0)}px`,
      `--r:${((Math.random() - 0.5) * 900).toFixed(0)}deg`,
      `--s:${(0.7 + Math.random() * 0.7).toFixed(2)}`,
      `--t:${time.toFixed(2)}s`,
      `--delay:${delay.toFixed(2)}s`,
    ].join(';');
    if (delay + time > longest) {
      longest = delay + time;
      last = petal;
    }
    layer.append(petal);
  }
  last?.addEventListener('animationend', () => layer.remove(), { once: true });
  document.body.append(layer);
}

/** Swipe, tap a dot or use the arrows (mouse only); the dots follow the scroll. */
function wireGallery(root: HTMLElement): void {
  const track = root.querySelector<HTMLElement>('[data-slides]');
  if (!track) return;
  const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-to]')];
  const count = track.children.length;
  const index = () => Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
  const go = (i: number) =>
    track.scrollTo({ left: ((i + count) % count) * track.clientWidth, behavior: calm() ? 'auto' : 'smooth' });
  let shown = 0;
  track.addEventListener(
    'scroll',
    () => {
      const i = index();
      if (i === shown) return;
      shown = i;
      dots.forEach((dot, j) => dot.setAttribute('aria-current', String(i === j)));
    },
    { passive: true },
  );
  for (const dot of dots) dot.addEventListener('click', () => go(Number(dot.dataset.to)));
  for (const button of root.querySelectorAll<HTMLButtonElement>('[data-step]')) {
    button.addEventListener('click', () => go(index() + Number(button.dataset.step)));
  }
}

/** Sections rise into place the first time they scroll into view, then are left alone. */
function wireReveals(root: HTMLElement): void {
  const items = [...root.querySelectorAll<HTMLElement>('.reveal')];
  if (calm() || !('IntersectionObserver' in window)) {
    for (const item of items) item.classList.add('in');
    return;
  }
  const seen = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('in');
        seen.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -6% 0px', threshold: 0.1 },
  );
  for (const item of items) seen.observe(item);
}

/** The mandalas turn as the page scrolls, and only then: one frame per scroll burst, nothing in between. */
function wireSpin(root: HTMLElement): void {
  const art = [...root.querySelectorAll<SVGElement>('.spin')];
  if (!art.length || calm()) return;
  let queued = false;
  addEventListener(
    'scroll',
    () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const turn = `${(scrollY * 0.05).toFixed(1)}deg`;
        for (const a of art) a.style.rotate = turn;
      });
    },
    { passive: true },
  );
}

/** A tap on the diya makes the flame flare and showers petals again. */
function wireDiya(root: HTMLElement): void {
  const diya = root.querySelector<HTMLButtonElement>('[data-diya]');
  diya?.addEventListener('click', () => {
    diya.classList.remove('flare');
    diya.getBoundingClientRect(); // lets the flare start over
    diya.classList.add('flare');
    shower();
  });
}

/* ── Screens ───────────────────────────────────────────────────────────── */

export function showBiodata(root: HTMLElement, contents: Contents, images: readonly Uint8Array<ArrayBuffer>[]): void {
  const { biodata: b, photos } = contents;
  const age = String(ageOn(b.born, new Date()));
  const fill = (s: string) => esc(s.replaceAll('{age}', age));
  const urls = images.map((bytes, i) =>
    URL.createObjectURL(new Blob([bytes], { type: photos[i]?.type ?? 'image/webp' })),
  );

  const row = ([label, value]: Row) => `<div><dt>${esc(label)}</dt><dd>${fill(value)}</dd></div>`;
  const fact = ([label, value]: Row) => {
    const text = value.replaceAll('{age}', age);
    return `<div><dt>${esc(label)}</dt><dd${text.length > 10 ? ' class="long"' : ''}>${esc(text)}</dd></div>`;
  };
  const section = (s: Section, index: number) => {
    const tone = s.tone ?? 'plain';
    const body = [
      s.quote ? `<blockquote class="quote">${fill(s.quote)}</blockquote>` : '',
      (s.text ?? []).map((p) => `<p class="text">${fill(p)}</p>`).join(''),
      s.chips?.length
        ? `${s.chipsTitle ? `<p class="chips-title">${esc(s.chipsTitle)}</p>` : ''}<ul class="chips">${s.chips.map(chip).join('')}</ul>`
        : '',
      s.tiles?.length
        ? `<dl class="tiles">${s.tiles.map(([k, v], i) => `<div style="--i:${i}"><dt>${esc(k)}</dt><dd>${fill(v)}</dd></div>`).join('')}</dl>`
        : '',
      s.timeline?.length ? `<ol class="timeline">${s.timeline.map(step).join('')}</ol>` : '',
      s.rows?.length
        ? `<div class="frame">${CORNER.repeat(4)}<dl class="rows">${s.rows.map(row).join('')}</dl></div>`
        : '',
      s.contact ? whatsapp(s.contact) : '',
    ].join('');
    const classes = ['sec', `tone-${tone}`, 'reveal', index === 0 ? 'first' : '', s.contact ? 'has-contact' : ''];
    return `
      <section class="${classes.filter(Boolean).join(' ')}">
        ${tone === 'deep' ? mandala('band-mandala spin') : ''}
        <header class="sec-head">
          ${s.subtitle ? `<p class="sec-sub" lang="mr">${esc(s.subtitle)}</p>` : ''}
          <h2>${esc(s.title)}</h2>
          ${DIVIDER}
        </header>
        <div class="sec-body">${body}</div>
      </section>`;
  };

  const page = `
    ${toran()}
    <main class="page">
      <div class="top">${ganesha('mini')}${b.invocation ? `<p class="invocation" lang="sa">${esc(b.invocation)}</p>` : ''}</div>
      <header class="hero">
        <div class="hero-art" aria-hidden="true">${mandala('hero-mandala spin')}</div>
        ${gallery(contents, urls)}
        <h1 class="name">${nameHtml(b.name)}</h1>
        ${FLOURISH}
        <p class="tagline">${esc(b.tagline)}</p>
      </header>
      ${b.facts.length ? `<dl class="facts reveal">${b.facts.map(fact).join('')}</dl>` : ''}
      ${b.sections.map(section).join('')}
      <footer class="end reveal">
        <button type="button" class="diya" data-diya aria-label="Light the diya">${DIYA}</button>
        ${b.blessing ? `<p class="blessing" lang="sa">${esc(b.blessing)}</p>` : ''}
        ${b.closing ? `<p class="closing">${esc(b.closing)}</p>` : ''}
        ${b.note ? `<p class="note">${esc(b.note)}</p>` : ''}
      </footer>
    </main>`;

  const ceremony = !calm();
  root.innerHTML = page + (ceremony ? cover(b.name, b.invocation ?? '') : '');
  document.title = `${b.name} · Biodata`;
  wireGallery(root);
  wireDiya(root);
  const begin = () => {
    root.classList.add('ready');
    wireReveals(root);
    wireSpin(root);
    shower();
  };
  if (ceremony) playCover(root, begin);
  else begin();
}

export function showOpening(root: HTMLElement): void {
  root.innerHTML = `<main class="center" aria-busy="true"><div class="message">${marigold('mark bloom')}<p class="opening" role="status">Opening…</p></div></main>`;
}

const MESSAGES = {
  closed: {
    title: 'A personal page',
    text: 'It opens from the link that was shared with you. Please open that link again.',
  },
  wrong: {
    title: 'This link didn’t open the page',
    text: 'Part of it may be missing. Please open the full link that was shared with you.',
  },
  offline: {
    title: 'The page couldn’t load',
    text: 'Please check your internet connection and try again.',
  },
} as const;

export function showMessage(root: HTMLElement, kind: keyof typeof MESSAGES, retry?: () => void): void {
  const { title, text } = MESSAGES[kind];
  root.innerHTML = `
    <main class="center">
      <div class="message">
        ${marigold('mark')}
        <h1>${esc(title)}</h1>
        <p>${esc(text)}</p>
        ${retry ? '<button type="button" class="btn" data-retry>Try again</button>' : ''}
      </div>
    </main>`;
  if (retry) root.querySelector('[data-retry]')?.addEventListener('click', retry, { once: true });
}
