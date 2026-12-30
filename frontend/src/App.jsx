// App owns the asynchronous data and interaction state for all portfolio components.
import React, { useEffect, useMemo, useState } from "react"; // Effects, derived values, and persistent component state.
import { fetchProfile } from "./api.js"; // Central HTTP client; uses FastAPI by default.
import { ContactLinks, Facts, Footer, Header, Hero, ProjectCard, Resume } from "./components.jsx";

export default function App() { // Root React component imported in main.jsx.
  const [profile, setProfile] = useState(null); // Holds the API response after it arrives.
  const [error, setError] = useState(""); // Empty means there is no request error.
  const [attempt, setAttempt] = useState(0); // Change this value to retry a failed request.
  const [expandedIds, setExpandedIds] = useState(() => new Set()); // Track which project detail lists are open.
  const [query, setQuery] = useState(""); // Stores the user's skill search term.

  // Run this effect when the page mounts or the retry counter changes.
  useEffect(() => {
    const controller = new AbortController(); // Abort obsolete network requests during cleanup.
    let active = true; // Prevent stale requests from modifying state after unmount.
    setError(""); // Clear the prior error before trying again.
    fetchProfile(controller.signal) // Load backend data asynchronously.
      .then((data) => { if (active) setProfile(data); }) // Store valid profile data in state.
      .catch((err) => { if (active && err.name !== "AbortError") setError(err.message); }); // Ignore deliberate cancellation.
    return () => { // React runs this cleanup before rerunning the effect and on unmount.
      active = false; // Mark the request as no longer relevant.
      controller.abort(); // Gracefully cancel pending fetch work.
    };
  }, [attempt]); // Refetch only when the retry button increments attempt.

  // Update browser tab title using the profile that actually arrived.
  useEffect(() => {
    if (profile) document.title = profile.name + " | Data Engineering Portfolio";
  }, [profile]);

  // useMemo computes matching skills only when the source profile or search term changes.
  const filteredSkills = useMemo(() => {
    const q = query.trim().toLowerCase(); // Normalize search for case-insensitive filtering.
    return Object.entries(profile?.skills || {}).filter(([category, values]) =>
      (category + " " + values).toLowerCase().includes(q), // Match names and technologies.
    );
  }, [profile, query]); // Derived UI is kept in sync with state.

  // A failed request provides real retry feedback instead of displaying a blank website.
  if (error) return (
    <main className="state-panel shell" role="alert">
      <h1>Unable to load portfolio</h1>
      <p>{error}</p>
      <p>For local API mode, confirm FastAPI is running on port 8000.</p>
      <button className="button primary" onClick={() => setAttempt((n) => n + 1)}>Try again</button>
    </main>
  );

  // Until data arrives, use a loading state instead of dereferencing null fields.
  if (!profile) return <main className="state-panel shell" role="status"><h1>Loading portfolio…</h1></main>;

  const allExpanded = profile.projects.every((p) => expandedIds.has(p.id)); // True only if every project is open.
  const toggleOne = (id) => setExpandedIds((old) => { // Functional update avoids stale state.
    const next = new Set(old); // Create a new Set instead of mutating React state in place.
    if (next.has(id)) next.delete(id); // Close an open project.
    else next.add(id); // Open a closed project.
    return next; // React observes the new reference and updates the UI.
  });
  const toggleAll = () => setExpandedIds(allExpanded ? new Set() : new Set(profile.projects.map((p) => p.id)));
  // The same project IDs are used for list keys and timeline anchors.

  return (
    <>
      {/* Accessibility shortcut lets keyboard users skip navigation links. */}
      <a className="skip" href="#main">Skip to content</a>
      <Header profile={profile} />
      <main id="main">
        {/* Profile name, original summary, contact details, and illustrative data-platform diagram. */}
        <Hero profile={profile} />
        <Facts profile={profile} />
        <section className="section shell" id="projects">
          <div className="section-heading">
            <div><h2>Professional projects</h2><p>{profile.projects.length} case studies with representative architecture diagrams and résumé responsibilities.</p></div>
            <button className="button secondary" onClick={toggleAll}>{allExpanded ? "Collapse all details" : "Expand all details"}</button>
          </div>
          {/* Map each server record to a reusable React component, preserving résumé ordering. */}
          <div className="project-grid">
            {profile.projects.map((project) => (
              <ProjectCard key={project.id} project={project} expanded={expandedIds.has(project.id)} onToggle={() => toggleOne(project.id)} />
            ))}
          </div>
        </section>
        <section className="section shell" id="skills">
          <div className="section-heading">
            <div><h2>Technical skills</h2><p>Technologies listed in the supplied résumé, grouped by capability.</p></div>
            {/* Controlled search input: React state is always the input's source of truth. */}
            <label className="search">Filter skills<input type="search" value={query} placeholder="e.g. PySpark" onChange={(event) => setQuery(event.target.value)} /></label>
          </div>
          {/* Announce matching categories only while a filter is active. */}
          {query.trim() && <p className="search-status" aria-live="polite">{filteredSkills.length} skill categories match.</p>}
          <div className="skill-grid">
            {filteredSkills.map(([category, values]) => (
              <article className="skill" key={category}><h3>{category}</h3><p>{values}</p></article>
            ))}
          </div>
        </section>
        <section className="section shell" id="experience">
          <div className="section-heading"><div><h2>Professional experience</h2></div></div>
          <div className="career-grid">
            {/* Experience timeline uses the same data as projects, so dates cannot disagree between sections. */}
            {profile.projects.map((p) => (
              <article className="career-item" key={p.id}>
                <span>{p.dates}</span><a href={"#project-" + p.id}><strong>{p.role}, {p.organization}</strong><span>{p.title}</span></a>
              </article>
            ))}
          </div>
          <details className="about"><summary>Full professional summary</summary>{profile.summary.map((p, i) => <p key={i}>{p}</p>)}</details>
        </section>
        <section className="section shell" id="education">
          <div className="section-heading"><div><h2>Education</h2></div></div>
          {/* Render only the education provided in the latest source résumé. */}
          {profile.education.map((line, i) => <article className="skill" key={i}><p>{line}</p></article>)}
        </section>
        {/* Original exact four-page PDF with inline preview and download. */}
        <Resume profile={profile} />
        <section className="section shell contact" id="contact">
          <h2>Contact</h2>
          <p>{profile.location}</p>
          <p>{profile.email}{profile.phone ? " · " + profile.phone : ""}</p>
          <ContactLinks profile={profile} />
        </section>
      </main>
      <Footer profile={profile} />
    </>
  );
}
