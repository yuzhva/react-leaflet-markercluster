import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';
import redFilledMarkerUrl from './icons/red-filled-marker.svg';
import redStrokeMarkerUrl from './icons/red-stroke-marker.svg';

const filledIcon = L.icon({
  iconUrl: redFilledMarkerUrl,
  iconSize: [40, 40],
  // The point of the image that is at the marker's position: the middle of its bottom
  iconAnchor: [20, 40],
});

const strokeIcon = L.icon({
  iconUrl: redStrokeMarkerUrl,
  iconSize: [40, 40],
  iconAnchor: [20, 40],
});

function MarkerIconExample() {
  return (
    <MapContainer
      center={[51, 19]}
      zoom={4}
      maxZoom={18}
      style={{ height: 500 }}
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />

      <MarkerClusterGroup>
        <Marker
          position={[51.5074, -0.0901]}
          icon={filledIcon}
          title="London"
        />
        <Marker
          position={[40.4168, -3.7038]}
          icon={strokeIcon}
          title="Madrid"
        />
        <Marker position={[59.3293, 18.0686]} title="Stockholm" />

        <Marker position={[49.8397, 24.0297]} icon={filledIcon} title="Lviv" />
        <Marker
          position={[52.2297, 21.0122]}
          icon={strokeIcon}
          title="Warsaw"
        />
      </MarkerClusterGroup>
    </MapContainer>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('marker-icon') } } },
});

/**
 * Markers with an image of their own and a title, which the browser shows on hover. Both are props
 * of react-leaflet's `<Marker>`.
 *
 * @summary markers with their own image and title
 */
export const MarkerIcon = meta.story({ render: MarkerIconExample });
