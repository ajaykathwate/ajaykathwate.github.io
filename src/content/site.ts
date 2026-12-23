import { resumeLink, type ResumeLink } from '@/lib/resume';
import config from '../../site.config';

/** Site settings that are not résumé facts. The ones meant for hand edits live in site.config.ts, at the root. */
export const site: { readonly title: string; readonly resume: ResumeLink | null } = {
  title: 'Ajay Kathwate · AI Engineer · Forward Deployed Engineer · Software Engineer',
  /** Where the résumé buttons point; null hides them. Set the link in site.config.ts, never anywhere else. */
  resume: resumeLink(config.resume),
};
