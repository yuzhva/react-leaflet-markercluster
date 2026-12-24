import type L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useRef } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

function RefExample() {
  const mapRef = useRef<L.Map>(null);
  const groupRef = useRef<L.MarkerClusterGroup>(null);
  const lvivRef = useRef<L.Marker>(null);

  const showAll = () => {
    if (mapRef.current && groupRef.current) {
      mapRef.current.fitBounds(groupRef.current.getBounds(), {
        padding: [40, 40],
      });
    }
  };

  const showLviv = () => {
    const lviv = lvivRef.current;

    if (lviv) {
      // Zooms in until the marker is out of its cluster, then calls the function
      groupRef.current?.zoomToShowLayer(lviv, () => {
        lviv.openPopup();
      });
    }
  };

  return (
    <>
      <p style={{ margin: 8 }}>
        <button type="button" onClick={showAll}>
          Show all markers
        </button>{' '}
        <button type="button" onClick={showLviv}>
          Show Lviv
        </button>
      </p>

      <MapContainer
        ref={mapRef}
        center={[51, 19]}
        zoom={4}
        maxZoom={18}
        style={{ height: 460 }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <MarkerClusterGroup ref={groupRef}>
          <Marker ref={lvivRef} position={[49.8397, 24.0297]}>
            <Popup>Lviv</Popup>
          </Marker>
          <Marker position={[50.0647, 19.945]} />
          <Marker position={[52.2297, 21.0122]} />
          <Marker position={[51.5074, -0.0901]} />
        </MarkerClusterGroup>
      </MapContainer>
    </>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('ref') } } },
});

/**
 * `ref` gives the `L.MarkerClusterGroup` of Leaflet.markercluster, for everything that is a method
 * and not a prop: `getBounds`, `zoomToShowLayer`, `refreshClusters`.
 *
 * @summary call the group's methods, e.g. to zoom to a marker
 */
export const Ref = meta.story({ render: RefExample });
