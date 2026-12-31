// The browser starts here; this file connects React to the HTML mount point.
import React from "react"; // Needed for React.StrictMode and JSX semantics.
import { createRoot } from "react-dom/client"; // Creates a modern React root in the browser.
import App from "./App.jsx"; // Import the portfolio's top-level React component.
import "./styles.css"; // Import global responsive styles into Vite's build.

// Find <div id="root"> from index.html and create the React render root.
const root = createRoot(document.getElementById("root"));
// StrictMode helps expose unsafe effects and cleanup problems during development.
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
