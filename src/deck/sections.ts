/** The panels of the deck, in order. The id is also the URL hash (#about, #work, …). */
export const SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'contact', label: 'Contact' },
] as const;

export type SectionId = (typeof SECTIONS)[number]['id'];

export const COUNT = SECTIONS.length;

export const indexOf = (id: string): number => SECTIONS.findIndex((s) => s.id === id);

export const pad2 = (n: number): string => String(n).padStart(2, '0');
