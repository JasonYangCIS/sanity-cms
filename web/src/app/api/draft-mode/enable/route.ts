import { defineEnableDraftMode } from "next-sanity/draft-mode";
import { client } from "@/sanity/lib/client";
import { readToken } from "@/sanity/lib/live";

// Turns preview on for a request carrying a secret that the Studio has just created.
const handler = readToken ? defineEnableDraftMode({ client: client.withConfig({ token: readToken }) }) : null;

export async function GET(request: Request) {
  if (!handler) return new Response("Preview is not configured: set SANITY_API_READ_TOKEN.\n", { status: 503 });
  return handler.GET(request);
}
