import {
  defineConfig,
  mergeConfig,
  vitestMainsetConfig,
} from '@mainset/cli/vitest';
import path from 'path';

// NOTE: the tests import the package by its name. RLMC_ENTRY points that name at another build,
// e.g. an unpacked release from npm, to compare its behaviour with the source's:
// RLMC_ENTRY=/tmp/package/dist/esm/index.js pnpm test
const entryPath = path.resolve(process.env.RLMC_ENTRY ?? 'src/index.mts');

export default mergeConfig(
  vitestMainsetConfig,
  defineConfig({
    resolve: {
      alias: [
        { find: /^react-leaflet-markercluster$/u, replacement: entryPath },
      ],
    },
    server: { fs: { strict: false } },
    // the browser tests of e2e/ run with Playwright
    test: { dir: 'src' },
  }),
);
