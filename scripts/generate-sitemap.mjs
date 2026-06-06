import { writeFileSync, mkdirSync } from "node:fs";

const siteUrl = process.env.VITE_SITE_URL || "https://eduvault.example.com";
const routes = ["/", "/notes", "/papers", "/premium", "/login", "/signup"];
const today = new Date().toISOString().slice(0, 10);

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes
  .map(
    (route) => `  <url>
    <loc>${siteUrl}${route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${route === "/" ? "1.0" : "0.8"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;

mkdirSync("dist", { recursive: true });
writeFileSync("dist/sitemap.xml", xml);

