import type { RslibPresetConfig } from '@mainset/builder-rslib';
import { generateWebPackageRslibConfig } from '@mainset/builder-rslib';
import { runtimePathById } from '@mainset/cli/runtime';
import path from 'path';

const generatedConfig = generateWebPackageRslibConfig({
  output: {
    // !IMPORTANT: the preset bundles `dependencies`. A copy of @react-leaflet/core inside the
    // package has a React context of its own, which no <MapContainer> provides
    autoExternal: { dependencies: true },
    // What @react-leaflet/core itself needs: it ships ES2020 (`?.`, `??`)
    overrideBrowserslist: [
      'chrome >= 80',
      'edge >= 80',
      'firefox >= 74',
      'safari >= 13.1',
      'ios_saf >= 13.4',
    ],
  },
});

// NOTE: a top-level entry would be built into the styles' output too
const { source, ...commonConfig } = generatedConfig;

const rslibConfig: RslibPresetConfig = {
  ...commonConfig,
  lib: [
    ...generatedConfig.lib.map((lib) => ({ ...lib, source })),
    // The `react-leaflet-markercluster/styles` export. The component doesn't import it: Node
    // and Next.js can't load CSS from a package's JS
    {
      format: 'esm',
      source: {
        entry: { styles: path.join(runtimePathById.src, 'styles.scss') },
      },
      output: {
        distPath: { root: runtimePathById.dist },
        filename: { css: 'styles.min.css' },
        minify: { js: false, css: true },
      },
    },
  ],
};

export default rslibConfig;
