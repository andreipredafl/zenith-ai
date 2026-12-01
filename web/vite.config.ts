import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const api = {
  target: "http://localhost:3000",
  headers: {
    "x-merchant-id": "aaaaaaaa-0000-4000-8000-000000000001",
    "x-subscriber-id": "aaaaaaaa-0000-4000-8000-000000000011",
  },
};

export default defineConfig({
  plugins: [react()],
  server: { proxy: { "/v1": api } },
  preview: { proxy: { "/v1": api } },
});
