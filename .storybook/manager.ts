import { addons } from 'storybook/manager-api';
import { create } from 'storybook/theming';

addons.setConfig({
  theme: create({
    base: 'light',
    brandTitle: 'react-leaflet-markercluster',
    brandUrl: 'https://github.com/yuzhva/react-leaflet-markercluster',
    brandTarget: '_blank',
  }),
});
