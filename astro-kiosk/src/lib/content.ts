// Single content-loader for kiosk pages.
// - If Sanity is configured (PUBLIC_SANITY_PROJECT_ID is set) and returns docs, use it.
// - Otherwise, return FALLBACK so pages still render during development / before content is seeded.
// Page code never has to think about this — just call getPrograms(), getServices(), etc.

import { sanity, queries, type ProgramDoc, type ServiceDoc, type EventDoc, type CalendarDoc } from "./sanity";
import { FALLBACK } from "./fallback";

const HAS_SANITY = !!import.meta.env.PUBLIC_SANITY_PROJECT_ID;

async function safeFetch<T>(query: string, params?: Record<string, unknown>, fallback?: T): Promise<T> {
  if (!HAS_SANITY || !sanity) return fallback as T;
  try {
    const r = await sanity.fetch<T>(query, params ?? {});
    // If Sanity returns an empty array, prefer fallback so empty pages don't ship
    if (Array.isArray(r) && r.length === 0 && fallback) return fallback as T;
    return r ?? (fallback as T);
  } catch {
    return fallback as T;
  }
}

export const getPrograms = (): Promise<ProgramDoc[]> =>
  safeFetch<ProgramDoc[]>(queries.programs, undefined, FALLBACK.programs as ProgramDoc[]);

export const getServices = (): Promise<ServiceDoc[]> =>
  safeFetch<ServiceDoc[]>(queries.services, undefined, FALLBACK.services as ServiceDoc[]);

export const getEvents = (): Promise<EventDoc[]> =>
  safeFetch<EventDoc[]>(queries.upcomingEvents, undefined, FALLBACK.events as EventDoc[]);

export const getCalendar = (): Promise<CalendarDoc[]> => {
  const { query, params } = queries.todaysCalendar(new Date());
  return safeFetch<CalendarDoc[]>(query, params, FALLBACK.calendar as CalendarDoc[]);
};
