import { useRef, useState, type FormEvent } from 'react';
import { ArrowUp, ArrowUpRight, CheckIcon, CopyIcon, DownloadIcon, SendIcon } from '@/components/icons';
import { SectionHead } from '@/components/SectionHead';
import { links, profile } from '@/content/resume';
import { site } from '@/content/site';
import { go } from '@/deck/store';
import { d } from '@/lib/ui';

/** 2027 for now; from 2028 on it follows the calendar. */
const YEAR = Math.max(2027, new Date().getFullYear());
const TOPICS = [
  { label: 'AI Engineer', subject: 'AI Engineer role' },
  { label: 'Forward Deployed', subject: 'Forward Deployed Engineer role' },
  { label: 'Software Engineer', subject: 'Software Engineer role' },
  { label: 'Something else', subject: 'Hello' },
] as const;

export function Contact() {
  const [copied, setCopied] = useState<'idle' | 'done' | 'manual'>('idle');
  const [topic, setTopic] = useState(0);
  const [note, setNote] = useState('');
  const timer = useRef(0);
  const mailRef = useRef<HTMLSpanElement>(null);

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied('done');
    } catch {
      // No clipboard access (an embedded viewer, an old browser): select it for Ctrl+C instead.
      if (mailRef.current) window.getSelection()?.selectAllChildren(mailRef.current);
      setCopied('manual');
    }
    timer.current = window.setTimeout(() => setCopied('idle'), 2200);
  };

  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const subject = `${TOPICS[topic]!.subject} · via your portfolio`;
    const body = note.trim() || 'Hi Ajay,\n\n';
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div className="contact">
      <div className="contact-main">
        <SectionHead id="contact">
          Let&apos;s <em>connect.</em>
        </SectionHead>

        <p className="lead" data-in style={d(2)}>
          Open to roles in AI, Forward Deployed Engineering and Software Engineering. Email is the fastest way to reach
          me.
        </p>

        <div className="mail" data-in style={d(3)}>
          <span ref={mailRef} className="mail-addr">
            {profile.email}
          </span>
          <button type="button" className="btn btn-ghost btn-sm mail-copy" onClick={copy}>
            {copied === 'done' ? (
              <>
                <CheckIcon /> Copied
              </>
            ) : copied === 'manual' ? (
              'Press Ctrl+C'
            ) : (
              <>
                <CopyIcon /> Copy
              </>
            )}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied === 'done' ? 'Email address copied' : copied === 'manual' ? 'Email address selected' : ''}
          </span>
        </div>

        <ul className="links" data-in style={d(4)}>
          {Object.values(links).map((l) => (
            <li key={l.href}>
              <a className="link-row" href={l.href} target="_blank" rel="noreferrer">
                <span className="link-k">{l.label}</span>
                <span className="link-h">{l.handle}</span>
                <ArrowUpRight className="link-ico" />
              </a>
            </li>
          ))}
          {site.resume ? (
            <li>
              <a
                className="link-row"
                href={site.resume.href}
                target={site.resume.download ? undefined : '_blank'}
                rel="noreferrer"
              >
                <span className="link-k">Résumé</span>
                <span className="link-h">{site.resume.download ? 'Download PDF' : 'PDF'}</span>
                {site.resume.download ? (
                  <DownloadIcon className="link-ico ico-dl" />
                ) : (
                  <ArrowUpRight className="link-ico" />
                )}
              </a>
            </li>
          ) : null}
        </ul>
      </div>

      <form className="composer card" aria-labelledby="composer-title" data-in style={d(3)} onSubmit={send}>
        <div className="composer-head">
          <span className="composer-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <p id="composer-title" className="composer-title">
            New message
          </p>
          <span className="composer-to">to {profile.email}</span>
        </div>

        <fieldset className="composer-topics">
          <legend className="label">About</legend>
          {TOPICS.map((t, k) => (
            <label key={t.label} className="topic">
              <input type="radio" name="topic" value={t.label} checked={topic === k} onChange={() => setTopic(k)} />
              <span>{t.label}</span>
            </label>
          ))}
        </fieldset>

        <label className="sr-only" htmlFor="composer-note">
          Message
        </label>
        <textarea
          id="composer-note"
          className="composer-note"
          rows={5}
          maxLength={2000}
          placeholder="Hi Ajay, I'd like to talk about…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="composer-foot">
          <span className="composer-hint">Opens your email app with this draft.</span>
          <button type="submit" className="btn btn-primary btn-sm">
            Open in email <SendIcon className="ico-send" />
          </button>
        </div>
      </form>

      <footer className="fine" data-in style={d(6)}>
        <span>
          © {YEAR} {profile.name} · {profile.location}
        </span>
        <button type="button" className="tlink" onClick={() => go(0)}>
          Back to the start <ArrowUp />
        </button>
      </footer>
    </div>
  );
}
