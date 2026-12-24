import 'leaflet/dist/leaflet.css';
import { useMemo, useState } from 'react';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

// The same "random" numbers on every load
let seed = 1;
const random = () => {
  seed = (seed * 16_807) % 2_147_483_647;

  return seed / 2_147_483_647;
};

const POSITIONS = Array.from({ length: 10_000 }, (): [number, number] => [
  40 + random() * 20,
  random() * 40,
]);

function LargeDataSetExample() {
  const [loadedCount, setLoadedCount] = useState(0);

  // Every step of the progress renders this component again. With the same elements, React skips
  // the 10,000 markers
  const markers = useMemo(
    () =>
      POSITIONS.map((position, index) => (
        <Marker key={index} position={position} />
      )),
    [],
  );

  return (
    <>
      <p style={{ margin: 8 }}>
        <progress value={loadedCount} max={POSITIONS.length} />{' '}
        {loadedCount.toLocaleString('en')} of{' '}
        {POSITIONS.length.toLocaleString('en')} markers
      </p>

      <MapContainer
        center={[51, 19]}
        zoom={4}
        maxZoom={18}
        style={{ height: 460 }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <MarkerClusterGroup
          chunkedLoading
          chunkInterval={50}
          chunkProgress={(processed) => {
            setLoadedCount(processed);
          }}
        >
          {markers}
        </MarkerClusterGroup>
      </MapContainer>
    </>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('large-data-set') } } },
});

/**
 * 10,000 markers with a progress bar. `chunkedLoading` clusters them in parts, so that the page
 * can react in between, and calls `chunkProgress` after each part.
 *
 * @summary thousands of markers with a progress bar
 */
export const LargeDataSet = meta.story({ render: LargeDataSetExample });
