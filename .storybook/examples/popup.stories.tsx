import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

function PopupExample() {
  const [likes, setLikes] = useState(0);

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
        <Marker position={[51.5074, -0.0901]} title="London">
          {/* Changing the state renders the map again, and the popup stays open */}
          <Popup>
            <b>London</b>{' '}
            <button
              type="button"
              onClick={() => {
                setLikes(likes + 1);
              }}
            >
              Like ({likes})
            </button>
          </Popup>
        </Marker>

        <Marker position={[49.8397, 24.0297]} title="Lviv">
          <Popup>Lviv</Popup>
        </Marker>
        <Marker position={[52.2297, 21.0122]} title="Warsaw">
          <Popup>Warsaw</Popup>
        </Marker>
      </MarkerClusterGroup>
    </MapContainer>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('popup') } } },
});

/**
 * Markers with a popup: put react-leaflet's `<Popup>` into `<Marker>`. It stays open when the map
 * is rendered again.
 *
 * @summary markers that open a popup when clicked
 */
export const Popups = meta.story({ render: PopupExample });
