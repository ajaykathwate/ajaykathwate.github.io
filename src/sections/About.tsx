import { SectionHead } from '@/components/SectionHead';
import { education, pillars, profile } from '@/content/resume';
import { pad2 } from '@/deck/sections';
import { asset } from '@/lib/asset';
import { d } from '@/lib/ui';

export function About() {
  return (
    <div className="about">
      <figure className="portrait" data-in style={d(1)}>
        <div className="portrait-frame">
          <img
            src={asset('img/ajay-portrait.webp')}
            alt="Portrait of Ajay Kathwate"
            width={640}
            height={800}
            decoding="async"
          />
          <span className="crop crop-tl" aria-hidden="true" />
          <span className="crop crop-tr" aria-hidden="true" />
          <span className="crop crop-bl" aria-hidden="true" />
          <span className="crop crop-br" aria-hidden="true" />
        </div>
        <figcaption>
          <span>{profile.name}</span>
          <span>{profile.location}</span>
        </figcaption>
      </figure>

      <div className="about-body">
        <SectionHead id="about">
          Backend systems, <em>applied AI.</em>
        </SectionHead>

        <p className="lead" data-in style={d(2)}>
          {profile.intro}
        </p>

        <ol className="pillars" data-in style={d(3)}>
          {pillars.map((p, k) => (
            <li key={p.title} className="pillar card spot">
              <span className="pillar-n">{pad2(k + 1)}</span>
              <h3 className="pillar-t">{p.title}</h3>
              <p className="pillar-b">{p.body}</p>
            </li>
          ))}
        </ol>

        <dl className="facts" data-in style={d(4)}>
          <div>
            <dt>Based in</dt>
            <dd>{profile.location}</dd>
          </div>
          <div>
            <dt>Experience</dt>
            <dd>2.5+ years</dd>
          </div>
          <div>
            <dt>Education</dt>
            <dd>
              B.E. {education.field}, {education.years}
              <small>
                {education.school}, {education.city}
              </small>
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
