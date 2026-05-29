import { defineField, defineType } from "sanity";

// A Program is a long-running offering at H.E.S. (Summer Camp, After School, etc.)
export default defineType({
  name: "program",
  title: "Program",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: r => r.required() }),
    defineField({
      name: "group",
      type: "string",
      title: "Group / Category",
      description: "Programs with the same group are shown together (e.g. 'Youth & Teen Programs').",
      validation: r => r.required(),
    }),
    defineField({ name: "summary", type: "text", rows: 3, description: "Short kiosk blurb (1-2 sentences)." }),
    defineField({ name: "ageRange", type: "string", description: "e.g. 'Ages 13–19'" }),
    defineField({ name: "schedule", type: "string", description: "e.g. 'Wednesdays 6-8 PM'" }),
    defineField({ name: "registrationUrl", type: "url" }),
    defineField({
      name: "sort",
      type: "number",
      description: "Lower numbers appear first within their group.",
      initialValue: 100,
    }),
    defineField({
      name: "active",
      type: "boolean",
      description: "Uncheck to hide from the kiosk.",
      initialValue: true,
    }),
  ],
  preview: {
    select: { title: "title", subtitle: "group" },
  },
  orderings: [
    { title: "Group, then sort", name: "groupSort", by: [{ field: "group", direction: "asc" }, { field: "sort", direction: "asc" }] },
  ],
});
