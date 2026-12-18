import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://jacobkly.com",
  output: "static",
  trailingSlash: "ignore",
  build: { format: "directory", inlineStylesheets: "always" },
  prefetch: { prefetchAll: true, defaultStrategy: "viewport" },
  devToolbar: { enabled: false },
});
