import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

type Place = {
  id: number;
  kind: 'museum' | 'park';
  position: [number, number];
};

const START_PLACES: Place[] = [
  { id: 1, kind: 'museum', position: [51.5074, -0.0901] },
  { id: 2, kind: 'park', position: [40.4168, -3.7038] },
  { id: 3, kind: 'museum', position: [49.8397, 24.0297] },
  { id: 4, kind: 'park', position: [50.0647, 19.945] },
  { id: 5, kind: 'museum', position: [52.2297, 21.0122] },
];

function DynamicMarkersExample() {
  const [places, setPlaces] = useState(START_PLACES);
  const [shownKind, setShownKind] = useState('all');

  const shownPlaces = places.filter(
    ({ kind }) => shownKind === 'all' || kind === shownKind,
  );

  const addPark = () => {
    const id = Math.max(0, ...places.map((place) => place.id)) + 1;

    setPlaces([...places, { id, kind: 'park', position: [59 - id, 5 + id] }]);
  };

  return (
    <>
      <p style={{ margin: 8 }}>
        <label>
          Show{' '}
          <select
            value={shownKind}
            onChange={(event) => {
              setShownKind(event.target.value);
            }}
          >
            <option value="all">all places</option>
            <option value="museum">museums</option>
            <option value="park">parks</option>
          </select>
        </label>{' '}
        <button type="button" onClick={addPark}>
          Add a park
        </button>{' '}
        {shownPlaces.length} on the map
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

        <MarkerClusterGroup>
          {shownPlaces.map(({ id, kind, position }) => (
            // The key is the place's id, not its index: removing a place then touches only its marker
            <Marker key={id} position={position} title={`${kind} ${id}`}>
              <Popup>
                {kind} {id}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setPlaces(places.filter((place) => place.id !== id));
                  }}
                >
                  Remove
                </button>
              </Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      </MapContainer>
    </>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('dynamic-markers') } } },
});

/**
 * Markers that are filtered, added and removed through React state. The clusters follow by
 * themselves; each marker needs a stable `key`.
 *
 * @summary filter, add and remove markers through state
 */
export const DynamicMarkers = meta.story({ render: DynamicMarkersExample });
