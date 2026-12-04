const { defineConfig } = require("@playwright/test");

const baseURL = "http://127.0.0.1:43180";

module.exports = defineConfig({
  testDir: "./tests",
  workers: 1,
  use: { baseURL, browserName: "chromium", colorScheme: "light" },
  webServer: {
    command: "bundle exec jekyll serve --skip-initial-build --no-watch --host 127.0.0.1 --port 43180",
    url: baseURL,
    reuseExistingServer: false,
  },
});
