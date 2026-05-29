import { createClient, type SanityClient } from "@sanity/client";

// Lazy-create the Sanity client only when a project ID is configured.
// This lets the kiosk run on fallback content alone (no Sanity required to start dev).
const PROJECT_ID = import.meta.env.PUBLIC_SANITY_PROJECT_ID;

export const sanity: SanityClient | null = PROJECT_ID
  ? createClient({
      projectId: PROJECT_ID,
      dataset: import.meta.env.PUBLIC_SANITY_DATASET || "production",
      apiVersion: "2025-01-01",
      useCdn: true,
      token: import.meta.env.SANITY_API_READ_TOKEN, // optional, for drafts
    })
  : null;

// ---- Query helpers ----

export interface ProgramDoc {
  _id: string;
  title: string;
  group: string;
  summary?: string;
  ageRange?: string;
  schedule?: string;
}
export interface ServiceDoc {
  _id: string;
  title: string;
  group: string;
  summary?: string;
  hours?: string;
  location?: string;
}
export interface EventDoc {
  _id: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  location?: string;
  summary?: string;
}
export interface CalendarDoc {
  _id: string;
  title: string;
  startsAt: string;
  endsAt: string;
  room?: string;
}

export const queries = {
  programs: `*[_type == "program" && active == true] | order(group asc, sort asc) {
    _id, title, group, summary, ageRange, schedule
  }`,
  services: `*[_type == "service" && active == true] | order(group asc, sort asc) {
    _id, title, group, summary, hours, location
  }`,
  upcomingEvents: `*[_type == "event" && startsAt >= now()] | order(startsAt asc)[0...20] {
    _id, title, startsAt, endsAt, location, summary
  }`,
  todaysCalendar: (today: Date) => {
    const start = new Date(today); start.setHours(0,0,0,0);
    const end = new Date(today); end.setHours(23,59,59,999);
    return {
      query: `*[_type == "calendarEntry" && startsAt >= $start && startsAt <= $end] | order(startsAt asc) {
        _id, title, startsAt, endsAt, room
      }`,
      params: { start: start.toISOString(), end: end.toISOString() },
    };
  },
};

// Group an array of items by their .group field, preserving first-seen order.
export function groupBy<T extends { group: string }>(items: T[]): { group: string; items: T[] }[] {
  const map = new Map<string, T[]>();
  for (const it of items) {
    if (!map.has(it.group)) map.set(it.group, []);
    map.get(it.group)!.push(it);
  }
  return [...map.entries()].map(([group, items]) => ({ group, items }));
}
