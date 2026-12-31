// Node.js build helper: export the exact profile and résumé to the static GitHub Pages build.
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises"; // Async filesystem operations.
import { fileURLToPath } from "node:url"; // Convert this module URL into an ordinary filesystem path.
import path from "node:path"; // Platform-independent path manipulation.

const here = path.dirname(fileURLToPath(import.meta.url)); // Resolve scripts folder, even from another terminal.
const frontend = path.resolve(here, ".."); // Parent frontend directory.
const profilesource = path.resolve(frontend, "../backend/data"); // Single source for profile JSON and original PDF.
const resumesource = path.resolve(frontend, "../docs");// Single source for resume  and original PDF.
const dist = path.join(frontend, "dist"); // Vite's already-built output directory.
const destination = path.join(dist, "data"); // Static profile and PDF will be served from this subfolder.

await mkdir(destination, { recursive: true }); // Create data folder if it does not exist.
await copyFile(path.join(profilesource, "profile.json"), path.join(destination, "profile.json")); // Preserve every JSON field.
await copyFile(path.join(resumesource, "resume.pdf"), path.join(destination, "resume.pdf")); // Preserve PDF byte-for-byte.

// If the user has configured the exact public URL, enrich the pre-rendered HTML's share metadata.
const profile = JSON.parse(await readFile(path.join(profilesource, "profile.json"), "utf8")); // Read the source site_url.
if (profile.site_url) {
  const parsed = new URL(profile.site_url); // Ensure the URL parses correctly.
  if (parsed.protocol !== "https:") throw new Error("site_url must use HTTPS"); // Public Pages uses HTTPS.
  const site = parsed.href.replace(/\/+$/, ""); // Remove trailing slash so appended asset paths are correct.
  const escape = (s) => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;"); // HTML attribute safety.
  const file = path.join(dist, "index.html"); // The built HTML crawler sees.
  const html = await readFile(file, "utf8"); // Read Vite-generated entry document.
  const meta = `<link rel="canonical" href="${escape(site + "/")}"><meta property="og:url" content="${escape(site + "/")}"><meta property="og:image" content="${escape(site + "/social-card.png")}">`;
  await writeFile(file, html.replace("</head>", meta + "</head>"), "utf8"); // Insert static LinkedIn preview metadata.
}
console.log("GitHub Pages snapshot prepared in frontend/dist. FastAPI is not required in static mode.");
