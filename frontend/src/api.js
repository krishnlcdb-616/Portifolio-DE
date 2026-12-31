// Browser-side API client: centralizes the URLs instead of hardcoding them in components.

// Read the Vite mode; GitHub Pages uses an exported JSON snapshot, while development uses FastAPI.
export const isStaticMode = import.meta.env.VITE_DATA_MODE === "static";
// In static mode, Vite's relative base points at the published repository root.
const basePath = import.meta.env.BASE_URL;
// When a separate FastAPI deployment is configured, use its HTTPS origin; otherwise use the same origin.
const apiOrigin = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/+$/, "");

// Name one endpoint for each data mode.
const profileUrl = isStaticMode ? basePath + "data/profile.json" : apiOrigin + "/api/profile";

// Retrieve the full profile; signal allows cancellation when the React component unmounts.
export async function fetchProfile(signal) {
  const response = await fetch(profileUrl, { signal, headers: { Accept: "application/json" } }); // HTTP GET.
  if (!response.ok) throw new Error(`Profile request failed (HTTP ${response.status}).`); // Report failures.
  const data = await response.json(); // Parse the JSON response into a JavaScript object.
  if (!data.name || !Array.isArray(data.projects)) throw new Error("Profile data is incomplete."); // Basic guard.
  return data; // App stores this object in React state.
}

// Build a PDF URL; FastAPI can set attachment disposition, while Pages uses a static file.
export function resumeUrl(download = false) {
  if (isStaticMode) return basePath + "data/resume.pdf"; // Exact PDF file copied into the Pages build.
  return apiOrigin + "/api/resume" + (download ? "?download=true" : ""); // Inline preview or download.
}
