# Data Engineering Portfolio – Krishna Nuvvala

This is my personal portfolio website where I share my professional experience, technical skills, certifications, and some of the projects I have worked on throughout my career. 

I built this application using React and Python FastAPI. The main purpose of this project is to have my resume, project details, and technical experience available in one place.

## Technologies Used

- Python
- FastAPI
- React.js
- Node.js
- Vite
- HTML and CSS
- JSON
- Docker
- Git and GitHub
- GitHub Actions
- GitHub Pages

## Features

- Professional profile and work experience
- Data engineering project details
- High-level project architecture diagrams
- Technical skills and certifications
- Resume preview and download
- REST APIs for accessing profile and project information
- Responsive design for desktop and mobile

## Project Structure

```text
portfolio/
├── .github/
│   └── workflows/
│       └── deploy-pages.yml
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── models.py
│   │   └── config.py
│   ├── data/
│   │   ├── profile.json
│   │   └── resume.pdf
│   ├── tests/
│   └── requirements.txt
├── frontend/
│   ├── public/
│   ├── scripts/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── components.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── tests/
│   ├── package.json
│   └── vite.config.js
├── docs/
├── .gitignore
├── .dockerignore
├── Dockerfile
└── README.md
```

## Application Architecture

```text
React Frontend
      |
      | REST API
      v
Python FastAPI Backend
      |
      v
Profile JSON and Resume PDF
```

The frontend displays the portfolio information using the REST APIs provided by FastAPI.

I used JSON to maintain my profile and project details instead of setting up a database, since the application mainly handles read-only information.

## Running the Application Locally

### Prerequisites

- Python 3.10 or above
- Node.js 22.12 or above
- Git
- VS Code or any preferred editor

### Clone the Repository

```bash
git clone https://github.com/krishnlcdb-616/Protifolio-DE.git
cd Protifolio-DE
```

### Backend Setup

Create and activate a Python virtual environment.

```powershell
python -m venv .venv .\.venv\Scripts\Activate.ps1
```

Install the required Python packages.

```powershell
python -m pip install -r backend/requirements.txt
```

Start the FastAPI application.

```powershell
cd backend
python -m uvicorn app.main:app --reload
```

Backend URL:

http://localhost:8000

Swagger API documentation:

http://localhost:8000/docs

### Frontend Setup

Open another terminal from the project root.

```powershell
cd frontend
npm ci
npm run dev
```

Open the application at:

http://localhost:5173

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/health | Application health check |
| GET | /api/profile | Professional profile details |
| GET | /api/projects | List of projects |
| GET | /api/projects/{id} | Individual project details |
| GET | /api/resume | Resume preview |
| GET | /api/resume?download=true | Download resume |

## Updating the Portfolio

The profile and project information is maintained in:

```text
backend/data/profile.json
```

To update the resume, replace the existing PDF at:

```text
backend/data/resume.pdf
```

Frontend changes can be made under the `frontend/src` directory.
Backend API changes can be made under `backend/app`.

## Running Tests

Backend tests:

```powershell
cd backend
python -m unittest discover -s tests -v
```

Frontend tests:

```powershell
cd frontend
npm test
```

## Building the Application

```powershell
cd frontend
npm ci
npm run build
```

Once the frontend build is complete, FastAPI can serve the compiled React application along with the REST APIs.

## Running with Docker

```bash
docker build -t krish-portfolio .
docker run --rm -p 8000:8000 krish-portfolio
```

## Deployment

The project includes a GitHub Actions workflow to build and deploy the portfolio to GitHub Pages.

Since GitHub Pages supports static hosting, the deployed version uses the built React application along with the profile JSON and resume PDF. FastAPI can be run locally or deployed separately when needed.

## About the Projects

The projects included in this portfolio are based on my professional experience in data engineering, cloud platforms, backend development, data integration, and analytics.

The architecture diagrams provide a high-level understanding of the data flow and technologies used. They do not include confidential client information or internal production infrastructure.

## Author

Krishna Nuvvala

Data Engineer | Python | SQL | Databricks | AWS | Azure

GitHub: https://github.com/krishnlcdb-616
