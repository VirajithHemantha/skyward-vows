/**
 * Everything a couple may want to change lives in this file.
 * Pictures: replace the files in public/journey/photos (or point to other paths here).
 */
export const wedding = {
  bride: { name: 'Ashika', fullName: 'Ashika Perera', parents: 'Mr. & Mrs. Perera', photo: '/journey/photos/bride.webp' },
  groom: { name: 'Kosala', fullName: 'Kosala Bandara', parents: 'Mr. & Mrs. Bandara', photo: '/journey/photos/groom.webp' },

  /** The countdown ends at this moment. +05:30 is Asia/Colombo. */
  startsAt: '2027-05-30T10:30:00+05:30',
  timeZone: 'Asia/Colombo',

  venue: {
    name: 'The Kingsbury Colombo',
    photo: '/journey/venue.webp',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=The+Kingsbury+Colombo',
    arrival: '10:00 AM',
  },

  opening: {
    title: 'A Journey Written in the Stars',
    subtitle: 'Together, towards forever.',
    button: 'Open Invitation',
  },

  hero: { overline: 'The Wedding Celebration of', tagline: 'Our journey to forever begins.' },

  story: [
    { title: 'The First Meeting', text: 'Where our beautiful story began.', photo: '/journey/photos/story-1.webp' },
    { title: 'Our First Adventure', text: 'Creating memories together.', photo: '/journey/photos/story-2.webp' },
    { title: 'The Proposal', text: 'The moment we chose forever.', photo: '/journey/photos/story-3.webp' },
    { title: 'Our Wedding Day', text: 'The beginning of our greatest journey.', photo: '/journey/photos/story-4.webp' },
  ],

  timeline: [
    { time: '10:00 AM', title: 'Arrival of Guests', image: '/journey/island-arch.webp' },
    { time: '10:30 AM', title: 'Poruwa Ceremony', image: '/journey/island-poruwa.webp' },
    { time: '11:30 AM', title: 'Wedding Reception', image: '/journey/island-rings.webp' },
    { time: '12:30 PM', title: 'Lunch', image: '/journey/island-cake.webp' },
    { time: '4:00 PM', title: 'Departure', image: '/journey/island-gate.webp', balloon: true },
  ] as { time: string; title: string; image: string; balloon?: boolean }[],

  /**
   * 6 to 10 photographs. The frame crops to `ratio` (width / height) around `focus`;
   * tapping a photograph always shows it whole. `shape` is the frame.
   */
  gallery: [
    { src: '/journey/photos/gallery-1.webp', alt: 'A quiet moment, close together', ratio: 0.667, shape: 'arch' },
    { src: '/journey/photos/gallery-2.webp', alt: 'Together beneath the old arches', ratio: 0.8, focus: '76% 50%', shape: 'soft' },
    { src: '/journey/photos/gallery-3.webp', alt: 'Hand in hand with flowers', ratio: 0.8, shape: 'oval' },
    { src: '/journey/photos/gallery-4.webp', alt: 'Side by side in the sunlight', ratio: 0.667, shape: 'arch' },
    { src: '/journey/photos/gallery-5.webp', alt: 'Two silhouettes at dusk', ratio: 0.8, focus: '48% 50%', shape: 'soft' },
    { src: '/journey/photos/gallery-6.webp', alt: 'Dressed in white and gold', ratio: 0.8, focus: '42% 50%', shape: 'arch' },
  ] as { src: string; alt: string; ratio: number; focus?: string; shape: 'arch' | 'oval' | 'soft' }[],

  rsvp: {
    /** Last day guests can reply, in the wedding time zone. */
    deadline: '2027-05-20',
    /** Used when the invitation link does not carry its own limit (?g=3). */
    defaultGuestLimit: 2,
    /** Optional, shown if a reply cannot be saved, e.g. 'Kosala on 077 123 4567'. */
    contact: '',
  },

  /** Use a track you hold a licence for. Leave src empty to hide the music control. */
  music: { src: '/A thousand years karaoke (mp3cut.net).mp3', volume: 0.35 },
};

const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: wedding.timeZone, ...options }).format(date);

const start = new Date(wedding.startsAt);
const part = (options: Intl.DateTimeFormatOptions) => format(start, options);

export const names = `${wedding.bride.name} & ${wedding.groom.name}`;
/** 30 May 2027 */
export const dateLong = part({ day: 'numeric', month: 'long', year: 'numeric' });
/** Sunday, 30 May 2027 */
export const dateFull = `${part({ weekday: 'long' })}, ${dateLong}`;
/** 30.05.2027 */
export const dateDots = part({ day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '.');

const offset = wedding.startsAt.slice(-6);
export const deadlineEnd = new Date(`${wedding.rsvp.deadline}T23:59:59${offset}`);
export const deadlineLong = format(deadlineEnd, { day: 'numeric', month: 'long', year: 'numeric' });
