import { defineConfig, playwrightMainsetConfig } from '@mainset/cli/playwright';

// NOTE: the sub-path of GitHub Pages, where an absolute URL of an asset would be a 404
const BASE_PATH = '/react-leaflet-markercluster/';
const PORT = 6007;
const LOCAL_URL = `http://localhost:${PORT}${BASE_PATH}`;

export default defineConfig(
  playwrightMainsetConfig,
  { fullyParallel: true },
  process.env.E2E_BASE_URL
    ? {}
    : {
        use: { baseURL: LOCAL_URL },
        webServer: {
          command: `pnpm build:docs && pnpm exec vite preview --outDir storybook-static --base ${BASE_PATH} --port ${PORT} --strictPort`,
          cwd: '..',
          url: LOCAL_URL,
        },
      },
);
