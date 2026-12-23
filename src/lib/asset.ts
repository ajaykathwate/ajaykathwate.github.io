/** A file in public/, resolved against the site's base path (GitHub Pages serves the site from a sub-folder). */
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;
