import { defineMain } from '@storybook/react-vite/node';
import path from 'path';
import { mergeConfig } from 'vite';

const srcPath = path.resolve(import.meta.dirname, '../src');

export default defineMain({
  framework: '@storybook/react-vite',
  // NOTE: the examples share one title, so that the manifest for AI tools (manifests/components.json)
  // has one component with ten examples, not ten components. Storybook's warning "Multiple story
  // files share the component id" is about files of different components
  stories: ['./docs/*.mdx', './examples/*.stories.tsx'],
  storySorts: [
    {
      order: [
        'Getting started',
        'API',
        'Events',
        'Troubleshooting',
        'Examples',
        [
          'Basic',
          'Popups',
          'Tooltips',
          'Marker Icon',
          'Custom Cluster Icon',
          'Events',
          'Dynamic Markers',
          'Large Data Set',
          'Ref',
          'Regions',
        ],
      ],
      includeNames: true,
    },
  ],
  addons: ['@storybook/addon-docs'],
  staticDirs: ['./public'],
  features: {
    componentsManifest: true,
    // The examples are whole maps, without args to play with
    actions: false,
    controls: false,
    interactions: false,
  },
  viteFinal: (config) =>
    mergeConfig(config, {
      resolve: {
        // The examples import the package by its name, as its users do
        alias: [
          {
            find: /^react-leaflet-markercluster$/u,
            replacement: path.join(srcPath, 'index.mts'),
          },
          {
            find: /^react-leaflet-markercluster\/styles$/u,
            replacement: path.join(srcPath, 'styles.scss'),
          },
        ],
      },
    }),
});
