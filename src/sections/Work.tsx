import { ArrowUpRight } from '@/components/icons';
import { SectionHead } from '@/components/SectionHead';
import { assistant, previa } from '@/content/resume';
import { Rich } from '@/lib/Rich';
import { d, vars } from '@/lib/ui';

export function Work() {
  return (
    <div className="work">
      <SectionHead id="work" aside="One AI system in production, one open-source platform.">
        Things I&apos;ve <em>built.</em>
      </SectionHead>

      <article className="card work-card work-ai spot" aria-labelledby="work-assistant" data-in style={d(2)}>
        <div className="work-top">
          <span className="badge badge-live">
            <i className="dot-live" aria-hidden="true" />
            {assistant.kind}
          </span>
          <span className="work-where">{assistant.where}</span>
        </div>
        <h3 id="work-assistant" className="h3">
          {assistant.name}
        </h3>

        <ol className="trace" aria-label="How a customer chat flows">
          {assistant.trace.map((s, k) => (
            <li key={s.step} className="trace-row" style={vars({ '--k': k })}>
              <code className="trace-step">{s.step}</code>
              <span className="trace-what">{s.what}</span>
              <span className="trace-how">{s.how}</span>
            </li>
          ))}
        </ol>

        <ul className="points">
          {assistant.points.map((p) => (
            <li key={p}>
              <Rich text={p} />
            </li>
          ))}
        </ul>
      </article>

      <article className="card work-card work-oss spot" aria-labelledby="work-previa" data-in style={d(3)}>
        <div className="work-top">
          <span className="badge">{previa.kind}</span>
          <span className="work-links">
            {previa.links.map((l) => (
              <a key={l.href} className="tlink" href={l.href} target="_blank" rel="noreferrer">
                {l.label}
                <ArrowUpRight className="ico-arrow-ur" />
              </a>
            ))}
          </span>
        </div>
        <h3 id="work-previa" className="h3">
          {previa.name} <span className="h3-sub">{previa.tagline}</span>
        </h3>

        <ol className="pipeline" aria-label="What happens to a pull request">
          {previa.flow.map((f, k) => (
            <li key={f} style={vars({ '--k': k })}>
              <span className="pipe-dot" aria-hidden="true" />
              <span className="pipe-label">{f}</span>
            </li>
          ))}
        </ol>

        <ul className="feats">
          {previa.bullets.map((b) => (
            <li key={b.title}>
              <strong className="feat-t">{b.title}.</strong> <Rich text={b.text} />
            </li>
          ))}
        </ul>

        <p className="stack-line">
          <span className="label">Stack</span>
          {previa.stack.join(' · ')}
        </p>
      </article>
    </div>
  );
}
