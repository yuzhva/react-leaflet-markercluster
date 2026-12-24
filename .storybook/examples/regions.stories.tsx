import {
  createElementObject,
  createPathComponent,
  extendContext,
} from '@react-leaflet/core';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { PolygonProps } from 'react-leaflet';
import { MapContainer, Popup, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

/** A polygon that Leaflet.markercluster takes for a marker at the polygon's center */
class RegionLayer extends L.Polygon {
  // Leaflet.markercluster reads both `_latlng` and `getLatLng()`
  _latlng = this.getBounds().getCenter();

  getLatLng() {
    return this._latlng;
  }

  // Called when a cluster opens, to move its markers. A region stays where it is
  setLatLng() {
    return this;
  }
}

const Region = createPathComponent<L.Polygon, PolygonProps>(
  ({ positions, ...options }, context) => {
    const region = new RegionLayer(positions, options);

    return createElementObject(
      region,
      extendContext(context, { overlayContainer: region }),
    );
  },
);

// The same "random" numbers on every load
let seed = 1;
const random = () => {
  seed = (seed * 16_807) % 2_147_483_647;

  return seed / 2_147_483_647;
};

const REGIONS = Array.from({ length: 2000 }, (): [number, number][] => {
  const lat = 40 + random() * 20;
  const lng = random() * 40;

  return [
    [lat, lng],
    [lat + random() / 5, lng + 0.3],
    [lat - 0.2, lng + random() / 2],
    [lat - random() / 5, lng - 0.2],
  ];
});

function RegionsExample() {
  return (
    <MapContainer
      center={[51, 19]}
      zoom={7}
      maxZoom={18}
      style={{ height: 500 }}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      <MarkerClusterGroup>
        {REGIONS.map((positions, index) => (
          <Region key={index} positions={positions}>
            <Popup>Region {index + 1}</Popup>
          </Region>
        ))}
      </MarkerClusterGroup>
    </MapContainer>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('regions') } } },
});

/**
 * 2,000 polygons, clustered like markers. `<MarkerClusterGroup>` clusters every layer that has a
 * position as a marker has it: `getLatLng`, `setLatLng` and `_latlng`. Give your layer these three.
 *
 * @summary cluster polygons, or any other layer
 */
export const Regions = meta.story({ render: RegionsExample });
