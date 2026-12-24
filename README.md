# react-leaflet-markercluster

[![npm version](https://img.shields.io/npm/v/react-leaflet-markercluster.svg)](https://www.npmjs.com/package/react-leaflet-markercluster)
[![npm downloads](https://img.shields.io/npm/dm/react-leaflet-markercluster.svg)](https://www.npmjs.com/package/react-leaflet-markercluster)
[![license](https://img.shields.io/npm/l/react-leaflet-markercluster.svg)](./LICENSE)

Groups close markers on a [react-leaflet](https://react-leaflet.js.org/) map into clusters, with [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster/tree/v1.5.3).

![A map with clusters of markers](./preview.png)

**[Documentation and live examples](https://yuzhva.github.io/react-leaflet-markercluster/)** ([llms.txt](https://yuzhva.github.io/react-leaflet-markercluster/llms.txt) for AI assistants)

## Requirements

| react-leaflet-markercluster | react-leaflet | React |
| --------------------------- | ------------- | ----- |
| **5.0.1**                   | 5             | 19    |
| 4.2.1                       | 4             | 18    |
| 3.0.0-rc1                   | 3             | 17    |
| 2.0.0                       | 2             | 16.8+ |

All of them need Leaflet 1. Leaflet 2 is not supported.

## Install

```bash
npm install react-leaflet-markercluster leaflet@1 react-leaflet@5
npm install --save-dev @types/leaflet # for TypeScript
```

`leaflet.markercluster` comes with this package, don't install it yourself. Its version 2 is not supported.

## Quick start

```tsx
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

// Vite, webpack and Next.js break the path to Leaflet's default marker images
L.Icon.Default.imagePath = 'https://unpkg.com/leaflet@1.9.4/dist/images/';

// Without a height, the map is not visible
const mapStyle = { height: '90vh' };

export default function App() {
  return (
    <MapContainer center={[51, 19]} zoom={4} maxZoom={18} style={mapStyle}>
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <MarkerClusterGroup>
        <Marker position={[49.8397, 24.0297]}>
          <Popup>Lviv</Popup>
        </Marker>
        <Marker position={[52.2297, 21.0122]} />
        <Marker position={[51.5074, -0.0901]} />
      </MarkerClusterGroup>
    </MapContainer>
  );
}
```

The path of the older versions, `react-leaflet-markercluster/dist/styles.min.css`, works too. The same file is [on a CDN](https://unpkg.com/react-leaflet-markercluster/dist/styles.min.css).

## Options

Every [option of Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster/tree/v1.5.3#all-options) is a prop:

```tsx
const createClusterIcon = (cluster: L.MarkerCluster) =>
  L.divIcon({
    html: `<b>${cluster.getChildCount()}</b>`,
    className: 'my-cluster', // style it in your CSS
    iconSize: [40, 40],
  });

<MarkerClusterGroup
  iconCreateFunction={createClusterIcon}
  maxClusterRadius={40}
  showCoverageOnHover={false}
/>;
```

The group clusters `<Marker>` and `<CircleMarker>`. Other layers, like `<Polygon>`, are shown without clustering. To cluster them too, see the [Regions example](https://yuzhva.github.io/react-leaflet-markercluster/?path=/story/examples--regions).

## Events

| Prop                                      | Called when                                      |
| ----------------------------------------- | ------------------------------------------------ |
| `onClusterClick`, or `onClick`            | A cluster was clicked                            |
| `onClusterMouseOver`, `onClusterMouseOut` | The mouse entered or left a cluster              |
| `onSpiderfied`, `onUnspiderfied`          | A cluster was spread out into markers, or closed |
| `onAnimationEnd`                          | Clusters finished splitting or merging           |

`eventHandlers` takes the same events by their Leaflet names, like `clusterclick`. There, `click` is a click on a marker:

```tsx
<MarkerClusterGroup
  onClusterClick={(event) => console.log(event.layer.getAllChildMarkers())}
  eventHandlers={{ click: (event) => console.log(event.latlng) }}
/>
```

## Changing props later

You can add, move and remove markers, and change event handlers and `iconCreateFunction`, at any time.

Other options are read once, when the group is created. To change one later, change the `key` too:

```tsx
<MarkerClusterGroup key={radius} maxClusterRadius={radius} />
```

## Using the group

`ref` gives the Leaflet group with all its [methods](https://github.com/Leaflet/Leaflet.markercluster/tree/v1.5.3#methods):

```tsx
const groupRef = useRef<L.MarkerClusterGroup>(null);
const markerRef = useRef<L.Marker>(null);

const showMarker = () => {
  const marker = markerRef.current;

  // zooms in until the marker is out of its cluster
  if (marker) {
    groupRef.current?.zoomToShowLayer(marker, () => marker.openPopup());
  }
};

<MarkerClusterGroup ref={groupRef}>
  <Marker ref={markerRef} position={[49.8397, 24.0297]}>
    <Popup>Lviv</Popup>
  </Marker>
</MarkerClusterGroup>;
```

## Next.js and server rendering

Leaflet needs `window`, so it can't run on the server. Put the map in its own file, like `app/map.tsx`, and load it from a client component:

```tsx
'use client';

import dynamic from 'next/dynamic';

const CityMap = dynamic(() => import('./map'), { ssr: false });

export default function Page() {
  return <CityMap />;
}
```

## Upgrading

- **From 5.0.0-rc.0:** your code stays the same, but handlers that were ignored, like `onClusterClick`, now run. See the [changelog](./CHANGELOG.md).
- **From 4 or 3:** upgrade to React 19 and react-leaflet 5. The props of this package are the same.
- **From 2:** also, `ref.current` is now the Leaflet group itself, not `ref.current.leafletElement`.
- **Any version:** if you installed `leaflet.markercluster` only for this package, run `npm uninstall leaflet.markercluster`.

## Development and contributing

You need Node 26.15.1+ and pnpm 12. Fork the repo, then:

```bash
pnpm install
pnpm dev # the documentation, on http://localhost:6006
pnpm test
pnpm lint
```

The sources are in `src`, the examples in `.storybook`. Add a test for your change and open a pull request. Keep `src/__tests__/contract.test.tsx` passing: it tests what other developers rely on. Releases are published by the GitHub Actions workflow `publish-selected-package.yml`.

## Sponsor

<a href="https://mainset.io/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=react-leaflet-markercluster"><img src="./.github/mainset-logo.svg" alt="" width="48" height="48" align="middle"></a> <a href="https://mainset.io/?utm_source=github&amp;utm_medium=readme&amp;utm_campaign=react-leaflet-markercluster"><b>mainset</b></a> - enterprise software products users love.

## Special thanks

[![Contributors](https://contributors-img.web.app/image?repo=yuzhva/react-leaflet-markercluster)](https://github.com/yuzhva/react-leaflet-markercluster/graphs/contributors)

- [@webcarrot](https://github.com/webcarrot) for [react-leaflet v2 support](https://github.com/yuzhva/react-leaflet-markercluster/issues/71#issuecomment-403071677)
- [@CodeCutterUK](https://github.com/CodeCutterUK) for [react-leaflet v3 support](https://github.com/yuzhva/react-leaflet-markercluster/pull/124)
- [@charlieforward9](https://github.com/charlieforward9) for [region clustering](https://github.com/yuzhva/react-leaflet-markercluster/pull/211) and [ES module support](https://github.com/yuzhva/react-leaflet-markercluster/pull/214)
- [@mrkvon](https://github.com/mrkvon) for [react-leaflet v5 support](https://github.com/yuzhva/react-leaflet-markercluster/pull/218)

## License

[MIT](./LICENSE)
