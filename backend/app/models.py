"""Pydantic models document and validate the shape of REST API responses."""

from pydantic import BaseModel  # Provides validation and JSON serialization.


class Project(BaseModel):  # A single professional project / job entry.
    id: str  # Stable slug used in the project detail API and React list keys.
    role: str  # Job title from the résumé.
    organization: str  # Employer name from the résumé.
    dates: str  # Employment date range; kept as printed.
    title: str  # Descriptive portfolio case-study title, not a claimed official project name.
    category: str  # Human-readable architecture category.
    purpose: str  # Purpose from the corresponding résumé responsibility.
    tags: list[str]  # Selected technologies shown on the project card.
    architecture: list[tuple[str, str]]  # Ordered (stage, explanation) pairs.
    controls: list[str]  # Supporting practices and technologies.
    impact: str  # Résumé-grounded business contribution, with qualifications.
    responsibilities: list[str]  # Every corresponding résumé bullet.


class Profile(BaseModel):  # Complete portfolio data returned to React.
    name: str  # Display name.
    initials: str  # Brand initials displayed in the navigation bar.
    headline: str  # Professional headline from the summary.
    years: str  # Years of experience as written.
    intro: str  # Full professional introduction.
    location: str  # Location on the supplied résumé.
    email: str  # Professional email address.
    phone: str  # Phone as supplied; review before public publishing.
    linkedin: str  # Personal LinkedIn URL.
    github: str = ""  # Optional GitHub profile link.
    site_url: str = ""  # Optional final deployed website URL.
    summary: list[str]  # Full summary paragraph(s).
    skills: dict[str, str]  # Category-to-skills mapping from the résumé.
    projects: list[Project]  # Ordered career experience and architecture data.
    education: list[str]  # Education lines exactly as provided.


class Health(BaseModel):  # Lightweight response for uptime checks.
    status: str  # "ok" means the application answered the request.
    service: str  # Identifies which application replied.
