import { defineField, defineType } from "sanity";

// A one-off or recurring Event (Street Fair, Open House, etc.)
export default defineType({
  name: "event",
  title: "Event",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: r => r.required() }),
    defineField({ name: "startsAt", type: "datetime", validation: r => r.required() }),
    defineField({ name: "endsAt", type: "datetime" }),
    defineField({ name: "location", type: "string" }),
    defineField({ name: "summary", type: "text", rows: 4 }),
    defineField({ name: "image", type: "image", options: { hotspot: true } }),
    defineField({ name: "registrationUrl", type: "url" }),
    defineField({ name: "free", type: "boolean", initialValue: true }),
  ],
  preview: {
    select: { title: "title", date: "startsAt" },
    prepare: ({ title, date }) => ({
      title,
      subtitle: date ? new Date(date).toLocaleString() : "(no date)",
    }),
  },
  orderings: [{ title: "Soonest first", name: "soonest", by: [{ field: "startsAt", direction: "asc" }] }],
});
