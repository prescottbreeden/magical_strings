/**
 * Site data. Edit the TOML files in src/data/ — there is no generate step;
 * `yarn dev` hot-reloads and `yarn build` reads them directly.
 */
import { parse } from 'smol-toml';
import eventsToml from '../data/events.toml?raw';
import albumsToml from '../data/albums.toml?raw';
import galleryToml from '../data/gallery.toml?raw';
import { performanceWindow } from './schedule';

// ---------------------------------------------------------------- types --

export interface EventImage {
  src: string;
  alt?: string;
  caption?: string;
}

export interface RawPerformance {
  date: string;
  time: string;
  venue: string;
  location: string;
  callToAction?: string;
  googleMaps?: string;
  ticketLink?: string;
  ticketInfo?: string;
  note?: string;
  soldout?: boolean;
  fair?: boolean;
  showAvailability?: boolean;
}

export interface Performance extends RawPerformance {
  id: string;
  eventKey: string;
  eventTitle: string;
  eventKind: EventKind;
  start: Date;
  end: Date;
}

export type EventKind = 'concert' | 'camp' | 'event';

export const KIND_LABEL: Record<EventKind, string> = {
  concert: 'Concert',
  camp: 'Harp camp',
  event: 'Event',
};

export interface SiteEvent {
  key: string;
  kind: EventKind;
  title: string;
  description: string[];
  performancesTitle: string;
  images: EventImage[];
  performances: Performance[];
  /** End of the last performance; drives upcoming vs past. */
  lastEnd: Date;
  firstStart: Date;
}

export interface Album {
  album: string; // Bandcamp album id
  name: string; // Bandcamp slug
  title: string;
}


// --------------------------------------------------------------- events --

function buildEvents(): SiteEvent[] {
  const raw = parse(eventsToml) as unknown as {
    eventData: Array<{
      key: string;
      kind?: EventKind;
      title: string;
      description?: string[];
      performancesTitle?: string;
      images?: EventImage[];
      performances?: RawPerformance[];
    }>;
  };

  return raw.eventData
    .map((e) => {
      const performances: Performance[] = (e.performances ?? [])
        .map((p, i) => {
          const w = performanceWindow(p.date, p.time);
          if (!w) {
            console.warn(`[events] Unparseable date in ${e.key}:`, p.date);
            return null;
          }
          return {
            ...p,
            id: `${e.key}-${i + 1}`,
            eventKey: e.key,
            eventTitle: e.title,
            eventKind: e.kind ?? 'concert',
            start: w.start,
            end: w.end,
          };
        })
        .filter((p): p is Performance => p !== null)
        .sort((a, b) => a.start.getTime() - b.start.getTime());

      const lastEnd = new Date(
        Math.max(0, ...performances.map((p) => p.end.getTime()))
      );
      const firstStart = performances[0]?.start ?? lastEnd;

      return {
        key: e.key,
        kind: e.kind ?? 'concert',
        title: e.title,
        description: e.description ?? [],
        performancesTitle: e.performancesTitle ?? 'Performances',
        images: e.images ?? [],
        performances,
        lastEnd,
        firstStart,
      };
    })
    .filter((e) => e.performances.length > 0);
}

export const events = buildEvents();

/** Upcoming at build time, soonest first. Pages also re-check in the browser. */
export const upcomingEvents = (now = new Date()) =>
  events
    .filter((e) => e.lastEnd > now)
    .sort((a, b) => a.firstStart.getTime() - b.firstStart.getTime());

/** Past at build time, most recent first. */
export const pastEvents = (now = new Date()) =>
  events
    .filter((e) => e.lastEnd <= now)
    .sort((a, b) => b.lastEnd.getTime() - a.lastEnd.getTime());

export const allPerformances = () => events.flatMap((e) => e.performances);

/** The next few concert performances, soonest first. */
export const nextPerformances = (count = 8, now = new Date()) =>
  allPerformances()
    .filter((p) => p.eventKind === 'concert' && p.end > now)
    .sort((a, b) => a.start.getTime() - b.start.getTime())
    .slice(0, count);

// --------------------------------------------------------------- albums --

export const albums: Album[] = (
  parse(albumsToml) as unknown as { album: Album[] }
).album;

/** Landing-page photo strip. */
export const gallery: EventImage[] = (
  parse(galleryToml) as unknown as { photo: EventImage[] }
).photo;
