import addonDocs from '@storybook/addon-docs';
import { definePreview } from '@storybook/react-vite';

import { fixMarkerImages } from './fix-marker-images';

fixMarkerImages();

export default definePreview({
  addons: [addonDocs()],
  parameters: {
    layout: 'fullscreen',
    docs: { source: { language: 'tsx' } },
  },
});
