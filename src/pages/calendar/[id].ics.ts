import type { APIRoute, GetStaticPaths } from 'astro';
import { allPerformances, type Performance } from '../../lib/data';

/** One downloadable .ics per performance: /calendar/<event-key>-<n>.ics */
export const getStaticPaths: GetStaticPaths = () =>
  allPerformances().map((p) => ({ params: { id: p.id }, props: { p } }));

const stamp = (d: Date) =>
  d
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
const esc = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1');

export const GET: APIRoute = ({ props, site }) => {
  const p = (props as { p: Performance }).p;
  const desc = [
    p.ticketLink && p.ticketLink !== 'special' ? `Tickets: ${p.ticketLink}` : '',
    p.googleMaps ? `Map: ${p.googleMaps}` : '',
    p.note ?? '',
    `${site}concerts/`,
  ]
    .filter(Boolean)
    .join('\n');

  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Magical Strings//Events//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${p.id}@magicalstrings.com`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(p.start)}`,
    `DTEND:${stamp(p.end)}`,
    `SUMMARY:${esc(`Magical Strings — ${p.eventTitle}`)}`,
    `LOCATION:${esc(`${p.venue}, ${p.location}`)}`,
    `DESCRIPTION:${esc(desc)}`,
    `URL:${site}concerts/`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/calendar; charset=utf-8' },
  });
};
