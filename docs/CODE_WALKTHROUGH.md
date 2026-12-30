# Full-stack portfolio: commented code learning guide

All handwritten Python/JavaScript/JSX source files contain comments on their imports, application state, functions, API calls, routes, and main markup blocks. CSS is commented by rule/section, and workflow/Docker files explain the build steps. JSON and the auto-generated lock file deliberately do not have inline comments because JSON syntax does not support them; field-by-field explanations are below. Braces, closing tags and other syntax-only lines close the structures explained by the preceding comments.

## 1. Backend data flow, line by line

Read files in this order: backend/app/config.py → models.py → main.py.

### config.py

| Code / expression | Why it matters |
|---|---|
| import os | Reads deployment-specific values from environment variables. |
| from pathlib import Path | Uses paths consistently on Windows, Mac and Linux. |
| Path(__file__).resolve().parents[1] | Locates backend regardless of where your terminal is opened. |
| DATA_DIR, PROFILE_PATH, RESUME_PATH | Keeps the only source profile and PDF together; avoids duplicated professional details. |
| FRONTEND_DIST | Locates the generated frontend folder for same-origin production serving. |
| os.getenv("PORTFOLIO_ALLOWED_ORIGINS", "") | Reads approved origins without hardcoding deployment domains. |
| split(",") / strip / if origin.strip() | Allows several explicit trusted origins; ignores whitespace and empty values. |

### models.py

- BaseModel is Pydantic's base model. It validates Python data types and creates JSON schemas used by FastAPI OpenAPI.
- Project models each work experience entry.
- id is a stable unique slug, organization/role/dates reflect résumé entries, title/category/purpose explain the case study, tags identify selected technologies.
- architecture is an ordered list of (stage, details) pairs. controls stays separate as supporting capabilities, so the diagram doesn't incorrectly imply a specific internal flow.
- responsibilities is the complete list of source résumé bullets. impact is a qualified summary of stated contribution.
- Profile groups personal and professional fields, skills, education, and projects.
- name / initials / headline / years / intro / summary / education drive the page content. location / phone / email / linkedin / github drive contact links; site_url is optional deployment metadata.
- list[str], dict[str,str], list[Project] are type annotations that enforce the response structure. The default empty GitHub/site URL means those optional fields can be left unconfigured.
- Health returns the API name and status, proving the process can respond.

### main.py: FastAPI

1. Imports: json reads the source, FastAPI creates the app, HTTPException returns structured errors, Query documents and validates the PDF download flag. FileResponse sends binary PDF content, StaticFiles serves compiled React, CORSMiddleware allows authorized browser origins if configured.
2. `app = FastAPI(...)` builds the ASGI app and generates `/docs` and `/openapi.json` without manual API documentation.
3. Middleware is optional because Vite proxies development requests; a same-origin production deployment also does not need CORS. Separate origins must be explicitly configured; CORS is not an authentication mechanism.
4. `load_profile()` reads UTF-8 JSON from a path relative to the module, parses the data, and validates with Pydantic. It reads each request, so refreshing React reflects local edits to profile.json. Errors produce a generic HTTP 500 instead of leaking stack traces or filesystem paths.
5. `@app.get("/api/health", response_model=Health)` registers a GET endpoint. The decorated function returns the same schema every time.
6. `@app.get("/api/profile", response_model=Profile)` exposes the complete profile. The profile response is the only fetch needed to render all project cards and details in the UI.
7. `@app.get("/api/projects", response_model=list[Project])` gives just the project array to other clients, e.g. Swagger or mobile apps.
8. `@app.get("/api/projects/{project_id}")` takes an ID from the URL. The for loop compares project IDs; a match returns the object; missing IDs return 404.
9. `@app.get("/api/resume", response_class=FileResponse)` serves binary PDF. A Python bool query parameter marks inline preview vs attachment download. The original PDF file bytes never get edited.
10. The if/else at the end checks whether React's dist/index.html exists. If present, StaticFiles mounts the built website after API routes; otherwise the root path provides a helpful API status message. This is why npm run build + restart FastAPI shows React at port 8000.

Try the routes in Swagger UI. Do not add a POST endpoint just to edit a portfolio: version-controlled JSON is enough and avoids an unauthenticated write API.

## 2. Node.js and React code

### package.json

This is a JSON manifest, so use this table instead of invalid inline comments.

| Property | Why |
|---|---|
| name | Identifies this npm project. |
| version | Your frontend app version. |
| private | Prevents accidental publishing to the npm package registry. |
| type: module | Enables modern ES module import/export syntax in .js and .mjs. |
| engines | Declares supported Node version ranges for Vite. |
| scripts.dev | Starts the Vite server with hot reloading. |
| scripts.build | Bundles the React live-API mode into frontend/dist. |
| scripts.build:pages | Bundles static mode and invokes the Node snapshot helper. |
| scripts.preview | Serves the built assets locally for testing. |
| scripts.test | Runs Node's built-in test runner. |
| dependencies | React and React DOM are runtime browser libraries. |
| devDependencies | Vite and its React plugin are build/development tools. |
| package-lock.json | Automatically records exact dependency versions and integrity hashes. Commit it; run npm ci to reproduce installs. Don't edit it manually. |

### Vite config

- defineConfig provides editor hints; react() transforms JSX and supports development Fast Refresh.
- base "./" generates relative static asset paths that work at a repository subpath on Pages.
- server.host/port/strictPort make the development origin predictable and local-only.
- server.proxy forwards browser requests to /api to the FastAPI process at port 8000. The browser sees localhost:5173 and does not need cross-origin access just for local development.
- preview is another Node HTTP server for the built frontend; port 4173 and the proxy enable local preview. It is not the production server.

### index.html and src/main.jsx

- The HTML declares Unicode, mobile viewport, metadata and a root container.
- Vite reads the module entry and converts JSX into browser JavaScript.
- createRoot finds the DOM root and starts React.
- React.StrictMode intentionally reruns setup/cleanup in development to catch common mistakes; the fetch effect's cleanup prevents leftover requests.
- Importing styles.css adds global styles to the bundle.
- App is the root portfolio component.

### src/api.js

- import.meta.env reads build configuration. The GitHub Pages .env.pages mode switches the app to a static snapshot URL.
- With no separate backend configured, profileUrl is /api/profile; Vite proxies it during dev and FastAPI serves it in live production.
- fetchProfile receives an AbortSignal from React; fetch performs a GET, checks response.ok, parses JSON and validates minimal shape. Network or HTTP errors are thrown back to App.
- resumeUrl builds the same inline/download URL independently from components, preventing duplicated hardcoded URLs.
- Only a separately hosted backend needs VITE_API_BASE_URL. No secrets belong in frontend environment variables.

### src/App.jsx

- useState creates persistent UI state for profile, error, retry counter, expanded-project Set and skill search.
- useEffect runs the HTTP request after mounting. AbortController and the active flag cancel/ignore old requests. The attempt dependency provides retry.
- The title effect synchronizes browser title with API name.
- useMemo derives filtered skills from the profile and query. Category names and values are searched case-insensitively.
- Conditional returns show a loading or network error state rather than crashing when profile is null.
- A functional state update creates a new Set when expanding/collapsing one project. Mutating the existing Set would not reliably trigger React render changes.
- The Expand All button creates an empty Set or a Set containing all IDs.
- The JSX returns a semantic navigation, main and footer with the hero, facts, project cards, skill search, timeline, education, original résumé and contact.
- map() renders each project from API data; a stable project.id key preserves identity across state updates.
- The input is controlled, using value={query} and onChange; changes update React state and memoized results.
- The same projects array is used in both cards and timeline: update JSON once and both areas remain consistent.

### src/components.jsx

| Component or function | Why |
|---|---|
| safeExternalUrl | Avoids rendering links with invalid or non-HTTPS profile URLs. |
| ContactLinks | Shared LinkedIn/GitHub/email/phone links; optional links disappear if absent. |
| Header | Native hash anchors work with React and static hosting without a router dependency. |
| Tags | Displays selected technologies as compact labels. |
| Architecture | Renders a semantic ordered list of diagram stages and separate supporting controls. |
| Hero | Uses current profile data and an explicitly illustrative data-platform diagram. |
| Facts | Computes project count from JSON, avoiding old hard-coded counts. |
| ProjectCard | Accepts props; has an accessible controlled responsibility toggle. |
| Resume | Embeds original PDF, includes direct open/download links for fallback. |
| Footer | Simple navigation and name. |

Props pass information down; callbacks send user actions up. The source code has comments surrounding each meaningful element or control.

### styles.css

- :root variables define reusable colors and sizing. All styles use built-in system fonts and no external fonts.
- Base rules set predictable box model, legibility, hidden states, scroll behavior and keyboard focus.
- Header uses flex layout and sticky positioning for desktop navigation.
- Hero uses CSS Grid to align profile text with the data flow visualization.
- Button styles distinguish primary navigation from secondary options.
- Diagram cards use grid and pseudo-elements for arrows. Supporting capabilities are below the ordered stages, not part of the sequence.
- Project details, skill cards and experience rows are visually grouped with consistent spacing/borders.
- PDF object has responsive height and width; direct open/download links handle unsupported viewers.
- At 900px hero becomes single-column. At 600px project pipeline stacks vertically and arrows rotate; skills and timeline become single-column.
- prefers-reduced-motion handles viewers who prefer fewer animations.

## 3. Data and update workflow

backend/data/profile.json is not executable code: each key names a value. See the README field guide. The original PDF is a binary document, not code. Edit both sources when a new résumé is available. API mode reads live JSON per request; Pages mode copies it when building.

Example of a project record (not a replacement for the full source data):
```json
{
  "id": "comcast",
  "role": "Software Engineer",
  "organization": "COMCAST",
  "dates": "June 2026 –Present."
}
```
A stable ID enables /api/projects/comcast and project-comcast anchors. Other project fields must be populated according to Project in models.py. Follow the original data structure and preserve confirmed résumé facts.

## 4. Node.js script and GitHub deployment

frontend/scripts/copy-pages-data.mjs uses Node's fs/promises, URL and path modules to find and copy the actual source files. It creates dist/data and copies the source JSON/PDF byte-for-byte. If the site_url field is set, it adds canonical URL and Open Graph image metadata to the built HTML for LinkedIn. No API client or backend is needed for Pages.

.github/workflows/deploy-pages.yml runs on main pushes or manual dispatch. It checks out code, installs Node, runs npm ci from the lock, runs the Node tests, builds React in static mode, uploads only frontend/dist and publishes it. The workflow's permissions are scoped to deploying Pages.

Dockerfile optionally builds React in the Node stage, then copies compiled assets into a Python stage. Uvicorn serves both on port 8000. The image never needs a separate runtime Node server.

## 5. Example interview explanation of this project

"I built a full-stack personal portfolio with React on the frontend and FastAPI for the REST API. Node.js and Vite handle local development and the build. The backend reads a validated JSON profile and streams the original résumé PDF. React consumes the profile data and renders reusable project components, architecture diagrams, filtering, and expandable work responsibilities. I created two deployment modes: FastAPI can serve the compiled React frontend together with the API, while GitHub Pages can serve a static build generated from the same JSON and PDF."

This describes the implementation, not a claim that a public deployment has already happened.
