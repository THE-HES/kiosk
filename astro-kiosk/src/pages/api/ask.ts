import type { APIRoute } from "astro";
import Anthropic from "@anthropic-ai/sdk";
import { sanity, queries } from "../../lib/sanity";

// POST /api/ask  { question: string }
// Returns: { html: string }
// Calls Claude with kiosk content as context. Designed to stay cheap & fast — Haiku, 1024 max tokens.
export const POST: APIRoute = async ({ request }) => {
  const { question } = await request.json();
  if (!question || typeof question !== "string") {
    return new Response(JSON.stringify({ error: "missing question" }), { status: 400 });
  }

  const anthropic = new Anthropic({ apiKey: import.meta.env.ANTHROPIC_API_KEY });

  // Pull fresh content from Sanity if configured, else fall back to bundled content.
  let programs: any = [], services: any = [], events: any = [];
  if (sanity) {
    [programs, services, events] = await Promise.all([
      sanity.fetch(queries.programs),
      sanity.fetch(queries.services),
      sanity.fetch(queries.upcomingEvents),
    ]);
  }

  const system = `You are the friendly kiosk assistant for the Hebrew Educational Society (H.E.S.), a community center in Canarsie, Brooklyn. Address: 9502 Seaview Ave, Brooklyn, NY 11236. Phone 718.241.3000.

PROGRAMS:
${JSON.stringify(programs)}

SERVICES:
${JSON.stringify(services)}

UPCOMING EVENTS:
${JSON.stringify(events)}

Answer the visitor warmly and concretely. Keep it short — 1 intro sentence, then up to 2 short sections with a bold heading and 1-3 bullet points each. Output HTML using <p>, <h3>, <ul>, <li>, <strong> only. Don't use markdown. Stay grounded in the data above; if you don't know, say "please ask at the front desk."`;

  const resp = await anthropic.messages.create({
    model: "claude-haiku-4-5",
    max_tokens: 1024,
    system,
    messages: [{ role: "user", content: question }],
  });

  const html = resp.content
    .filter((c: any) => c.type === "text")
    .map((c: any) => c.text)
    .join("\n")
    .replace(/^\`\`\`html\s*/i, "")
    .replace(/\`\`\`$/m, "")
    .trim();

  return new Response(JSON.stringify({ html }), {
    headers: { "content-type": "application/json" },
  });
};
