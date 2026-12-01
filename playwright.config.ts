import { existsSync } from "node:fs";
import { defineConfig } from "@playwright/test";

if (existsSync(".env")) process.loadEnvFile();

export default defineConfig({
  testDir: "e2e",
  use: { baseURL: "http://localhost:5173" },
  webServer: [
    { command: "npm run dev", port: 3000, reuseExistingServer: true },
    { command: "npm --prefix web run dev", port: 5173, reuseExistingServer: true },
  ],
});
