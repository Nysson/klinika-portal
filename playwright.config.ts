import { defineConfig } from "@playwright/test";
// Yig'ilgan demo (out/) ustida ishlaydi: avval `npm run build`
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: "http://localhost:4180", viewport: { width: 1280, height: 900 } },
  webServer: { command: "npx serve out -l 4180", url: "http://localhost:4180", reuseExistingServer: false },
});
