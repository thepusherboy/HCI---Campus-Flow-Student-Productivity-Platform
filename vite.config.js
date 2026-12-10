import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Standard Vite config with the React plugin
export default defineConfig({
  plugins: [react()],
});
