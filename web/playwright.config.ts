import { defineConfig } from "@playwright/test";

// Sobe a API e a web em modo de produção (CA14). Sem retentativa, sem
// repetição e sem reaproveitar servidor já no ar: se a porta estiver
// ocupada, o Playwright falha em vez de testar outro servidor (CA16).
export default defineConfig({
  testDir: "e2e",
  retries: 0,
  use: {
    baseURL: "http://localhost:3000",
  },
  webServer: [
    {
      command: "uv run uvicorn manu.main:app --port 8000",
      cwd: "../api",
      url: "http://localhost:8000/saude",
      reuseExistingServer: false,
      timeout: 180_000,
    },
    {
      command: "npm run build && npm run start",
      url: "http://localhost:3000",
      // A web fala sempre com a API que o Playwright sobe acima (CA14),
      // mesmo com MANU_API_URL no shell ou em web/.env*.
      env: { MANU_API_URL: "http://localhost:8000" },
      reuseExistingServer: false,
      timeout: 180_000,
    },
  ],
});
