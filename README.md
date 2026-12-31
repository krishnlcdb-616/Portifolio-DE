<<<<<<< HEAD
# Krish K — Full-stack portfolio

The same corrected six-project portfolio, built as a real **React + Node.js (Vite) + Python FastAPI** application, with the unchanged four-page PDF résumé. All six employers, 70 responsibility bullets, eight skills categories, education and representative project diagrams are sourced from the latest supplied résumé. This version is a separate project: your previous static portfolio can stay running separately.

## Architecture and technology choices

- **React.js** is the frontend UI library. It renders project cards, timeline, skills search, expandable responsibility lists, contact links and the PDF on the browser.
- **Node.js** runs JavaScript tooling on your computer or in CI. npm installs dependencies; Vite serves JSX and builds it into static HTML, CSS and JS. The included Node build helper exports the same JSON and PDF for GitHub Pages.
- **FastAPI** is the Python backend. It defines read-only REST endpoints, validates the profile with Pydantic and serves the original PDF. Uvicorn runs the application.
- **JSON** is the editable data source. No database is needed because a single portfolio has limited read-only data and changes are version-controlled.
- **GitHub Pages** can host the compiled React static version, not the FastAPI server. This package includes both modes. A live public API would require Python-capable hosting separately or a host that runs the included optional container.

Local development:
```text
Browser :5173  →  Vite + React (Node.js)
                         │ /api/* proxy
                         ▼
                    FastAPI :8000
                         │
              profile.json + resume.pdf
```

Production FastAPI mode after npm run build:
```text
Browser :8000 → FastAPI
                 ├── / serves compiled frontend/dist (React)
                 ├── /api/profile reads backend/data/profile.json
                 └── /api/resume streams backend/data/resume.pdf
```

GitHub Pages mode:
```text
Browser → GitHub Pages → built React + static data/profile.json + data/resume.pdf
```
The last mode deliberately has no Python server. It uses exactly the same source content, compiled during deployment.

## 1. Install prerequisites

Windows (VS Code assumed):
- Python 3.10+ from https://www.python.org/downloads/
- Node.js 22.12+ or Node 24 LTS from https://nodejs.org/
- Git from https://git-scm.com/downloads
- VS Code from https://code.visualstudio.com/

The pinned npm packages are in package.json/package-lock.json. Node 24 was used to build this project.

Check in a new terminal:
```powershell
python --version
node --version
npm --version
git --version
```
On macOS/Linux, use python3 when python is unavailable.

## 2. Extract and open the folder

1. Extract the complete ZIP into a new folder such as portfolio-fullstack. Don't overwrite your old portfolio unless you've backed it up.
2. Open the folder containing backend, frontend and README.md in VS Code.
3. Open two terminals using Terminal > New Terminal.
4. If the previous static server is using port 8000, stop it using Ctrl+C in that terminal.

## 3. Start FastAPI (Terminal 1)

Run from the project root:
```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
macOS/Linux:
```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
cd backend
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```
If PowerShell activation is restricted, don't change an organization-managed security policy. From the project root use the venv executable directly instead:
```powershell
.\.venv\Scripts\python.exe -m pip install -r backend/requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --host 127.0.0.1 --port 8000
```

Open http://localhost:8000/docs — interactive Swagger UI. Visit http://localhost:8000/api/profile to inspect the complete data. If React has not been built, port 8000 initially displays a small API status message, not the portfolio.

## 4. Start React using Node.js (Terminal 2)

Open a second terminal at the project root, keeping FastAPI running:
```powershell
cd frontend
npm ci
npm run dev
```
Open http://localhost:5173. This is the actual development portfolio; it calls FastAPI through Vite's /api proxy.

Do not install Node modules into backend; npm reads frontend/package.json and frontend/package-lock.json.

Expected:
- FastAPI logs say Uvicorn running on http://127.0.0.1:8000.
- Vite prints Local: http://127.0.0.1:5173.
- Open the portfolio and check the six project cards. Click the Comcast and HCL responsibility toggle, use the skills search, and preview/download the original résumé.
- Stop either server with Ctrl+C in its own terminal.

## 5. FastAPI endpoint reference

| URL | Return value | Purpose |
| --- | --- | --- |
| GET /api/health | status JSON | Server readiness |
| GET /api/profile | Profile JSON | Main React data |
| GET /api/projects | Project array | All six projects |
| GET /api/projects/comcast | Project object | A single project |
| GET /api/projects/hcl | Project object | A single project |
| GET /api/resume | application/pdf | Inline original PDF |
| GET /api/resume?download=true | application/pdf | Download original PDF |
| GET /docs | Swagger UI | Try the REST APIs |
| GET /openapi.json | OpenAPI JSON | Machine-readable API contract |

The React app uses /api/profile and /api/resume. The project list/detail endpoints are included as additional API examples, not unused calls required to render the portfolio.

In Swagger, click GET /api/profile > Try it out > Execute. This is a read-only endpoint.

## 6. Where to edit the profile, resume, UI and API

- **backend/data/profile.json**: one source of truth for the professional profile. Edit name, years, headline, intro, summary, location, email, phone, linkedin, github, education, skills, and each project.
- Each project has id (unique lowercase slug), organization, role, dates, title, purpose, category, tags, architecture (ordered stage/detail pairs), controls, impact, responsibilities.
- **backend/data/resume.pdf**: replace with your future PDF using the same filename. The API streams this file unchanged. Replacing the PDF does not automatically parse its résumé text; update profile.json separately.
- **backend/app/main.py**: add/modify FastAPI routes.
- **backend/app/models.py**: schema and type validation when adding new fields.
- **backend/app/config.py**: source paths and allowed separate frontend origins.
- **frontend/src/App.jsx**: React state, data fetch, projects, filters, navigation sections.
- **frontend/src/components.jsx**: reusable cards, hero, architecture, résumé, footer.
- **frontend/src/api.js**: single API URL helper.
- **frontend/src/styles.css**: navy/teal visual styling, responsiveness.
- **frontend/index.html**: title, description, and static metadata. If changing branding, update favicon.png and social-card.png too.
- **frontend/vite.config.js**: Node/Vite dev and proxy configuration.
- **frontend/package.json**: npm commands/dependencies (JSON does not allow comments).
- **.github/workflows/deploy-pages.yml**: GitHub Actions publishing.

When editing profile.json or the PDF and running FastAPI locally, refresh the React page. Python re-reads profile.json for each API request. React code/CSS changes refresh automatically through Vite. If you deploy static Pages, commit and push to trigger the next snapshot build.

### Example: Add a project
Duplicate a project object in the projects array, use a unique id, and update all actual facts. Do not claim a completed metric or a technology you did not use. Add or remove architecture pairs as appropriate; the current CSS is optimized for five stages, and can be adjusted for different lengths.
Tests assert the existing six employers and 70 bullets; update those regression assertions deliberately if your professional history changes.

## 7. Run the code tests

Terminal from project root:
```powershell
cd backend
python -m unittest discover -s tests -v
cd ../frontend
npm test
npm run build
```
Backend tests verify all six employers, API response parity with JSON, PDF byte equality, response status, project 404 and OpenAPI schema. Node tests check the résumé data and PDF signature. Vite build checks React JSX/CSS compilation. See docs/CODE_WALKTHROUGH.md for explanations of source code by file.

## 8. Run production locally through FastAPI at port 8000

Instead of two development servers, compile React and let FastAPI serve the result:
```powershell
cd frontend
npm ci
npm run build
cd ../backend
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
Restart FastAPI after creating dist so the app mounts the built frontend. Visit http://localhost:8000/ to view the combined site and http://localhost:8000/docs for the API. If you already have a development server occupying 8000, stop it first. Production build uses the API; any front-end changes require an npm run build again.

### Optional Docker container (for a host that runs full-stack web services)
From project root with Docker installed:
```bash
docker build -t krish-portfolio .
docker run --rm -p 127.0.0.1:8000:8000 krish-portfolio
```
React is compiled in the Node.js build stage; final Python container serves the React bundle and API together. This is a local Docker example. A public Docker deployment requires a separate hosting service. The Dockerfile is optional.

### Separately hosted React and FastAPI (optional)
Do not set these in local development unless needed. If React and FastAPI are deployed to different HTTPS domains, configure the FastAPI environment variable PORTFOLIO_ALLOWED_ORIGINS to the specific React origin (comma-separated, no paths). Set VITE_API_BASE_URL in a local frontend .env file as the API's HTTPS origin and run npm run build. Vite bakes the public API URL into the bundle. Do not place credentials or secrets in VITE_* variables. CORS is not authentication.

## 9. Publish to GitHub Pages for LinkedIn (static React mode)

GitHub Pages cannot run server-side Python. Choose this mode if you want a free public portfolio link, while the complete FastAPI code still exists in the repository for your technical demonstration.

Before publishing, review the résumé and source contact fields. Both the unchanged PDF and profile.json contain the phone number, email, metadata and employer details. Public repository files can be accessed even if not rendered. Remove private info from the source JSON AND replace with a safe public PDF before pushing if you do not want to expose those details.

1. Create an empty NEW public repository (e.g. portfolio-fullstack, or YOUR_USERNAME.github.io if you have no existing user site). If you already have a published portfolio you want to keep, choose a different repo name.
2. Set site_url in backend/data/profile.json to the real URL: https://YOUR_USERNAME.github.io/portfolio-fullstack/ (or https://YOUR_USERNAME.github.io/ for the user-site repository). Optionally set github to your GitHub profile URL.
3. From project root:
```bash
git init -b main
git add .
git commit -m "Build full-stack FastAPI and React data engineering portfolio"
git remote add origin https://github.com/YOUR_USERNAME/portfolio-fullstack.git
git push -u origin main
```
If using your existing repository, preserve its .git history, inspect git status and make an ordinary commit/push instead of re-initializing or force-pushing. Adjust repository URL as needed.
4. Open repo Settings > Pages. Under Build and deployment set Source to GitHub Actions (NOT Deploy from a branch).
5. Open the Actions tab. Select Deploy portfolio to GitHub Pages > Run workflow if automatic deployment hasn't run. The included workflow installs locked packages, runs npm test, builds React, copies JSON/PDF, and deploys frontend/dist.
6. Check Settings > Pages for the actual URL. Test anonymously in an incognito window and verify original PDF and contact links. It uses static JSON/PDF on Pages; /api/profile and /docs are not live there.
7. Add the public URL on LinkedIn: Profile > Add profile section > Recommended > Featured > Add a link. Also add to Contact info.
8. When editing later, commit/push changes and the Actions workflow builds a new static snapshot.

To test static mode locally:
```powershell
cd frontend
npm ci
npm run build:pages
npm run preview
```
Open http://localhost:4173. This mode has no backend dependency. Run npm run build instead when you want a live FastAPI production build.

## Notes

- The exact uploaded four-page PDF is included unchanged. No new certifications, roles or claims have been invented.
- The project architecture stages are representative examples, not the actual confidential company network or production infrastructure.
- The website provides direct PDF links as fallback for browsers without PDF embedding.
- This learning project is read-only: no login, payment, database, or write API. Public JSON is not secret. Use proper authentication if you later add write operations.
- This project uses Node.js as a development/build runtime; Express is deliberately not added because FastAPI is already the API backend.
=======
# Protifolio-DE
My Data Engineering portfolio 
>>>>>>> origin/main
