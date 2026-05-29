import { defineField, defineType } from "sanity";

// A Service is a community resource (food pantry, benefits help, senior program, etc.)
export default defineType({
  name: "service",
  title: "Service",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: r => r.required() }),
    defineField({ name: "group", type: "string", title: "Group / Category", validation: r => r.required() }),
    defineField({ name: "summary", type: "text", rows: 3 }),
    defineField({ name: "hours", type: "string", description: "e.g. 'Mon-Fri 9:30AM - 2PM'" }),
    defineField({ name: "location", type: "string", description: "e.g. 'Lobby'" }),
    defineField({ name: "contactPhone", type: "string" }),
    defineField({ name: "sort", type: "number", initialValue: 100 }),
    defineField({ name: "active", type: "boolean", initialValue: true }),
  ],
  preview: { select: { title: "title", subtitle: "group" } },
});
