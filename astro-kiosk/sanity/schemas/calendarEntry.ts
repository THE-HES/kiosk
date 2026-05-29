import { defineField, defineType } from "sanity";

// A single time-slot on the kiosk Calendar (today's schedule).
// In practice, you may sync these from Google Calendar / Outlook on the server.
export default defineType({
  name: "calendarEntry",
  title: "Calendar Entry",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", title: "Event", validation: r => r.required() }),
    defineField({ name: "startsAt", type: "datetime", validation: r => r.required() }),
    defineField({ name: "endsAt", type: "datetime", validation: r => r.required() }),
    defineField({ name: "room", type: "string", description: "e.g. 'Lobby', 'Studio A'" }),
  ],
  preview: {
    select: { title: "title", room: "room", start: "startsAt" },
    prepare: ({ title, room, start }) => ({
      title,
      subtitle: `${start ? new Date(start).toLocaleString() : "?"} · ${room ?? ""}`,
    }),
  },
  orderings: [{ title: "By time", name: "byTime", by: [{ field: "startsAt", direction: "asc" }] }],
});
