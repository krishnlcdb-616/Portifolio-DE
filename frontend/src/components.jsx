// Reusable presentational React components; profile data comes from FastAPI via App.
import React from "react"; // JSX components render DOM elements.
import { resumeUrl } from "./api.js"; // Get PDF URLs without repeating deployment logic.

// Build a validated HTTPS URL. Invalid/empty links should not become clickable elements.
function safeExternalUrl(value) {
  try {
    const parsed = new URL(value); // Browser URL parser validates the supplied URL.
    return parsed.protocol === "https:" ? parsed.href : null; // Only HTTPS profile links.
  } catch {
    return null; // Invalid or empty values are simply not rendered.
  }
}

// ContactLinks can be reused in the hero, contact section, and other components.
export function ContactLinks({ profile }) {
  const linkedin = safeExternalUrl(profile.linkedin); // Validate the user-supplied LinkedIn URL.
  const github = safeExternalUrl(profile.github); // Hide the optional GitHub link until configured.
  const digits = profile.phone?.replace(/[^0-9+]/g, ""); // Convert display phone to a tel: URL.

  return (
    <div className="actions">
      {/* Render external links only when a valid HTTPS URL exists. noopener protects the original tab. */}
      {linkedin && <a className="button secondary" href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>}
      {github && <a className="button secondary" href={github} target="_blank" rel="noopener noreferrer">GitHub</a>}
      {/* mailto and tel open the visitor's email and dialer apps instead of storing messages. */}
      {profile.email && <a className="button secondary" href={"mailto:" + profile.email}>Email</a>}
      {digits && <a className="button secondary" href={"tel:" + digits}>Call</a>}
    </div>
  );
}

// Header keeps navigation consistent across the one-page site; anchors also work without a router.
export function Header({ profile }) {
  return (
    <header className="header">
      <nav className="nav shell" aria-label="Main navigation">
        {/* Initials and name are taken from the API, not hardcoded old information. */}
        <a className="brand" href="#top"><span>{profile.initials}<i>.</i></span><small>{profile.name}</small></a>
        {/* Section IDs are the same as the links, allowing familiar in-page navigation. */}
        <div className="navlinks">
          <a href="#projects">Projects</a>
          <a href="#skills">Skills</a>
          <a href="#experience">Experience</a>
          <a href="#education">Education</a>
          <a href="#resume">Résumé</a>
          <a href="#contact">Contact</a>
        </div>
      </nav>
    </header>
  );
}

// Tags displays concise technologies. React keys identify each element during updates.
function Tags({ items }) {
  return <div className="tags">{items.map((item, i) => <span key={`${item}-${i}`}>{item}</span>)}</div>;
}

// A reusable architecture renderer; every case study supplies its own ordered stage pairs.
export function Architecture({ project }) {
  return (
    <figure className="architecture">
      {/* Figure caption identifies the diagram as a representative model, not actual company infrastructure. */}
      <figcaption><strong>Representative architecture</strong><span>{project.category}</span></figcaption>
      {/* An ordered list communicates the flow in sequence for both visual and screen-reader users. */}
      <ol className="pipeline">
        {project.architecture.map(([stage, detail], index) => (
          <li key={`${project.id}-${index}`}>
            <span className="flow-dot" aria-hidden="true" />
            <strong>{stage}</strong>
            <span>{detail}</span>
          </li>
        ))}
      </ol>
      {/* Supporting controls are listed separately so they are not incorrectly treated as sequential stages. */}
      <div className="controls"><strong>Supporting capabilities</strong><Tags items={project.controls} /></div>
    </figure>
  );
}

// Main hero uses the exact corrected summary and a representative technical visualization.
export function Hero({ profile }) {
  // Hero data is provided by the API; the simplified diagram is illustrative only.
  return (
    <section className="hero shell" id="top">
      <div className="hero-copy">
        <p className="eyebrow">{profile.headline}</p>
        <h1>{profile.name}.<br /><em>Cloud data engineering.</em></h1>
        <p className="intro">{profile.intro}</p>
        <p className="location">{profile.location}</p>
        {/* Primary calls to action navigate directly to the user's work and original résumé. */}
        <div className="actions">
          <a className="button primary" href="#projects">Explore my projects ↓</a>
          <a className="button secondary" href="#resume">View original résumé</a>
        </div>
        <ContactLinks profile={profile} />
      </div>
      {/* A simple HTML/CSS diagram makes the data engineering specialization tangible. */}
      <aside className="hero-system" aria-label="Illustrative lakehouse architecture">
        <div className="system-top"><strong>DATA PLATFORM</strong><span>Source → Value</span></div>
        <div className="system-row"><div><small>STREAM</small><strong>Kafka</strong></div><div><small>BATCH</small><strong>Azure ADF</strong></div></div>
        <div className="join-line" aria-hidden="true" />
        <div className="system-node"><small>PROCESS &amp; TRANSFORM</small><strong>Databricks · PySpark</strong></div>
        <div className="join-line" aria-hidden="true" />
        <div className="medallion"><div><strong>Bronze</strong><small>Raw</small></div><div><strong>Silver</strong><small>Validated</small></div><div><strong>Gold</strong><small>Curated</small></div></div>
        <div className="join-line" aria-hidden="true" />
        <div className="system-row"><div>BI / Analytics</div><div>AI / ML</div></div>
        <p>Representative lakehouse flow</p>
      </aside>
    </section>
  );
}

// Facts are calculated from live data, preventing outdated project counts.
export function Facts({ profile }) {
  return (
    <section className="facts shell" aria-label="Career overview">
      <div><strong>{profile.years}</strong><span>Years of experience</span></div>
      <div><strong>{profile.projects.length}</strong><span>Project case studies</span></div>
      <div><strong>{profile.projects[0]?.organization}</strong><span>{profile.projects[0]?.role}</span></div>
      <div><strong>AWS / Azure</strong><span>Cloud technologies</span></div>
    </section>
  );
}

// Render one project. expanded and onToggle are controlled by App, not duplicated here.
export function ProjectCard({ project, expanded, onToggle }) {
  // A stable ID connects the button to its expandable content.
  const detailId = "details-" + project.id;
  return (
    <article className="project" id={"project-" + project.id}>
      <header className="project-header">
        <div><p className="project-context">{project.organization} · {project.dates}</p><h3>{project.title}</h3></div>
        <span className="role-label">{project.role}</span>
      </header>
      <p className="project-purpose">{project.purpose}</p>
      <Tags items={project.tags} />
      {/* Render the five-stage architecture using the reusable component. */}
      <Architecture project={project} />
      <div className="impact"><strong>Business contribution</strong><p>{project.impact}</p></div>
      {/* Accessible toggle button exposes its current open/closed state and target. */}
      <button className="detail-button" aria-expanded={expanded} aria-controls={detailId} onClick={onToggle}>
        {expanded ? "− Hide" : "+ Show"} résumé responsibilities ({project.responsibilities.length})
      </button>
      {/* Keep the list in the DOM; hidden hides it visually and from assistive technologies until expanded. */}
      <div id={detailId} hidden={!expanded}>
        <ul className="responsibilities">
          {project.responsibilities.map((item, index) => <li key={`${project.id}-bullet-${index}`}>{item}</li>)}
        </ul>
      </div>
    </article>
  );
}

// Resume embeds the original file, and provides links that work if a browser cannot embed PDFs.
export function Resume({ profile }) {
  const pdf = resumeUrl(); // Exact inline PDF route or static file.
  const download = resumeUrl(true); // FastAPI uses Content-Disposition attachment for this URL.
  return (
    <section className="section shell" id="resume">
      <div className="section-heading">
        <div><h2>Original résumé</h2><p>The supplied four-page PDF, unchanged. Use the direct link if your browser cannot display an embedded PDF.</p></div>
      </div>
      <div className="actions resume-actions">
        <a className="button secondary" href={pdf} target="_blank" rel="noopener noreferrer">Open original PDF</a>
        <a className="button primary" href={download} download="Krish_K_Resume.pdf">Download PDF ↓</a>
      </div>
      {/* Browser PDF engines render the actual supplied document, not an HTML reconstruction. */}
      <object className="pdf-frame" data={pdf + "#view=FitH"} type="application/pdf" title={profile.name + " original résumé PDF"}>
        <p>PDF preview unavailable. <a href={pdf}>Open original PDF</a>.</p>
      </object>
    </section>
  );
}

// Footer links back to the top and returns the user to the main professional information.
export function Footer({ profile }) {
  return <footer className="footer shell"><span>© {profile.name} · Personal portfolio</span><a href="#top">Back to top ↑</a></footer>;
}
