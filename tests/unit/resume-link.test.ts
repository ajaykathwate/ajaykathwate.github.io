import { describe, expect, it } from 'vitest';
import { resumeLink } from '@/lib/resume';
import config from '../../site.config';

const ID = 'aB3_x-Yz09';
const direct = { href: `https://drive.google.com/uc?export=download&id=${ID}`, download: true };

describe('resumeLink', () => {
  it('turns a Google Drive link into a one-click download', () => {
    expect(resumeLink(`https://drive.google.com/file/d/${ID}/view?usp=sharing`)).toEqual(direct);
    expect(resumeLink(`  https://drive.google.com/file/d/${ID}/view  `)).toEqual(direct);
    expect(resumeLink(`https://drive.google.com/open?id=${ID}`)).toEqual(direct);
    expect(resumeLink(`https://drive.google.com/uc?export=download&id=${ID}`)).toEqual(direct);
  });

  it('keeps any other https link as it is, to open in a new tab', () => {
    expect(resumeLink('https://example.com/Ajay-Kathwate.pdf')).toEqual({
      href: 'https://example.com/Ajay-Kathwate.pdf',
      download: false,
    });
    expect(resumeLink('https://drive.google.com/drive/folders/abc')).toEqual({
      href: 'https://drive.google.com/drive/folders/abc',
      download: false,
    });
  });

  it('hides the buttons for an empty or unusable value', () => {
    for (const value of ['', '   ', 'resume.pdf', 'http://example.com/cv.pdf', 'javascript:alert(1)']) {
      expect(resumeLink(value), value).toBeNull();
    }
  });

  it('site.config.ts holds a usable résumé link, or nothing', () => {
    const ok = config.resume.trim() === '' || resumeLink(config.resume) !== null;
    expect(ok, `resume in site.config.ts must be '' or a full https:// link, not "${config.resume}"`).toBe(true);
  });
});
