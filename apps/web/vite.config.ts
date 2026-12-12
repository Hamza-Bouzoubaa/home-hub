import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // In dev, the browser calls /api on the Vite server, which forwards it to the API.
    // API_URL points a second dev copy at another API instance.
    proxy: { "/api": process.env.API_URL ?? "http://localhost:3000" },
  },
});
