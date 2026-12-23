/** Where the résumé buttons point. */
export interface ResumeLink {
  readonly href: string;
  /** True when a click saves the PDF (a Google Drive file); false when the link opens a page, in a new tab. */
  readonly download: boolean;
}

/**
 * Reads the `resume` setting in site.config.ts. A Google Drive share link becomes Drive's direct-download link.
 * Any other https link stays as it is. Anything else, '' included, hides the résumé buttons.
 */
export function resumeLink(value: string): ResumeLink | null {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  const id = driveFileId(url);
  return id
    ? { href: `https://drive.google.com/uc?export=download&id=${id}`, download: true }
    : { href: url.href, download: false };
}

/** The file id in drive.google.com/file/d/<id>/…, /open?id=<id> or /uc?id=<id>. */
function driveFileId(url: URL): string | null {
  if (url.hostname !== 'drive.google.com') return null;
  const id = /^\/file\/d\/([^/]+)/.exec(url.pathname)?.[1] ?? url.searchParams.get('id');
  return id && /^[\w-]+$/.test(id) ? id : null;
}
