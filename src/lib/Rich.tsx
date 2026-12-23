import { Fragment } from 'react';

/** Shows the content's `**bold**` marks (the phrases the résumé sets in bold) as <strong>. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text
        .split('**')
        .map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
