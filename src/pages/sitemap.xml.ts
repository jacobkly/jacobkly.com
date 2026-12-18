// The pages search engines should know. check:site fails when a page is missing here.
import type { APIRoute } from "astro";

const pages = ["/", "/projects/"];

export const GET: APIRoute = ({ site }) =>
  new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...pages.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`),
      "</urlset>",
      "",
    ].join("\n"),
    { headers: { "Content-Type": "application/xml" } },
  );
