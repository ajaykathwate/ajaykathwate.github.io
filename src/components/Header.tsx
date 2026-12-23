import { profile } from '@/content/resume';
import { site } from '@/content/site';
import { pad2, SECTIONS } from '@/deck/sections';
import { go, useSection } from '@/deck/store';
import { asset } from '@/lib/asset';
import { ArrowRight, ArrowUpRight, DownloadIcon } from './icons';

export function Header() {
  const current = useSection();
  const resume = site.resume;
  return (
    <header className="header">
      <button type="button" className="brand" onClick={() => go(0)} aria-label={`${profile.name}, back to the start`}>
        <img className="brand-avatar" src={asset('img/ajay-avatar.webp')} alt="" width={96} height={96} />
        <span className="brand-text">
          <span className="brand-name">{profile.name}</span>
          <span className="brand-sub">
            <i className="dot-live" aria-hidden="true" />
            Open to AI, FDE &amp; SWE roles
          </span>
        </span>
      </button>

      <nav className="nav" aria-label="Sections">
        <ol>
          {SECTIONS.map((s, k) =>
            k === 0 ? null : (
              <li key={s.id}>
                <button
                  type="button"
                  className="nav-link"
                  aria-current={current === k ? 'location' : undefined}
                  onClick={() => go(k)}
                >
                  <span className="nav-n" aria-hidden="true">
                    {pad2(k + 1)}
                  </span>
                  {s.label}
                </button>
              </li>
            ),
          )}
        </ol>
      </nav>

      <div className="header-cta">
        {resume ? (
          <a
            className="btn btn-ghost btn-sm header-resume"
            href={resume.href}
            target={resume.download ? undefined : '_blank'}
            rel="noreferrer"
            title={resume.download ? 'Download résumé (PDF)' : 'Open résumé in a new tab'}
          >
            <span className="header-resume-label">Résumé</span>
            {resume.download ? <DownloadIcon /> : <ArrowUpRight className="ico-arrow-ur" />}
          </a>
        ) : null}
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => go('contact')}>
          Let&apos;s talk <ArrowRight className="ico-arrow" />
        </button>
      </div>
    </header>
  );
}
