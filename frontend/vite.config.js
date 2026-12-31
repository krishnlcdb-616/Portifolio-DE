// Vite is the Node.js development server and React build tool.
import { defineConfig } from "vite"; // Provides typed editor hints for Vite settings.
import react from "@vitejs/plugin-react"; // Transforms JSX and supports React Fast Refresh.

// Export a Vite configuration object so the CLI can load it automatically.
export default defineConfig({
  plugins: [react()], // Enables JSX compilation and hot-reloading.
  base: "./", // Relative asset URLs work at GitHub Pages repository subpaths and FastAPI root.
  server: {
    host: "127.0.0.1", // Bind only to your computer while developing.
    port: 5173, // The normal frontend URL is http://localhost:5173.
    strictPort: true, // Do not silently change the port if it is occupied.
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8000", // Forward /api requests to FastAPI instead of Vite.
        changeOrigin: true, // Update the upstream Host header to match the target.
      },
    },
  },
  preview: {
    host: "127.0.0.1", // Keep a production build preview local.
    port: 4173, // Preview uses a different port from both development servers.
    proxy: {
      "/api": { target: "http://127.0.0.1:8000", changeOrigin: true }, // Enable API-mode preview too.
    },
  },
});
