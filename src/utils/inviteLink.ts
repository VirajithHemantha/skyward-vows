/**
 * Short invitation links: /?n=sanjaya&p=2&s=1
 * p and s are positions in these lists. Links already sent to guests rely on
 * them, so only add new entries at the end; never reorder or remove any.
 */
const PREFIXES = ['', 'Mr.', 'Mrs.', 'Miss.', 'Mr. & Mrs.', 'Family', 'Dear'];
const SUFFIXES = ['ඔබට', 'ඔබ සැමට', 'ඔබ දෙපළට'];

export function buildInviteQuery(name: string, prefix: string, suffix: string, guests?: number): string {
  const params = new URLSearchParams({ n: name.trim() });
  const p = PREFIXES.indexOf(prefix);
  const s = SUFFIXES.indexOf(suffix);
  if (p > 0) params.set('p', String(p));
  if (s > 0) params.set('s', String(s));
  if (guests) params.set('g', String(guests));
  return params.toString();
}

/** Reads short links, and the older long ones (name, eprefix, title). */
export function parseInviteQuery(search: string) {
  const params = new URLSearchParams(search);
  const guests = Number(params.get('g'));
  return {
    /** Guest limit carried by the link, if any. */
    guests: Number.isInteger(guests) && guests >= 1 && guests <= 20 ? guests : undefined,
    name: params.get('n') || params.get('name') || '',
    prefix: PREFIXES[Number(params.get('p'))] || params.get('eprefix') || '',
    suffix: SUFFIXES[Number(params.get('s'))] && params.has('s')
      ? SUFFIXES[Number(params.get('s'))]
      : params.get('title') || SUFFIXES[0],
  };
}
