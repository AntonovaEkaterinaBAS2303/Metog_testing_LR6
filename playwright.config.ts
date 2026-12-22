import { defineConfig, devices } from '@playwright/test';

const RUN =
  process.env.RUN_ID ??
  new Date()
    .toLocaleString('sv-SE')
    .replace(' ', '_')
    .replace(/:/g, '-');

const RESULTS_DIR = `runs/${RUN}/test-results`;
const REPORT_DIR = `runs/${RUN}/report`;

export default defineConfig({
  testDir: './tests',
  outputDir: RESULTS_DIR,
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['html', { open: 'never', outputFolder: REPORT_DIR }]],
  use: {
    baseURL: 'https://testing.mtuci.tech',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});