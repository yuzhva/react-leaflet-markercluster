import 'leaflet/dist/leaflet.css';
import { useState } from 'react';
import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

// A constant: a new array on every render counts as a move, which closes the spread out markers
const LONDON: [number, number] = [51.5074, -0.0901];

function EventsExample() {
  const [messages, setMessages] = useState(['Click a cluster or a marker']);

  const log = (message: string) => {
    setMessages((previous) => [message, ...previous].slice(0, 4));
  };

  return (
    <>
      <MapContainer
        center={[51, 19]}
        zoom={4}
        maxZoom={18}
        style={{ height: 400 }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />

        <MarkerClusterGroup
          onClusterClick={(event) => {
            log(`Clicked a cluster of ${event.layer.getChildCount()}`);
          }}
          onSpiderfied={(event) => {
            log(`Spread out ${event.markers.length} markers`);
          }}
        >
          <Marker position={[49.8397, 24.0297]} />
          <Marker position={[52.2297, 21.0122]} />

          {/* At the same place, so a click spreads them out */}
          <Marker position={LONDON} />
          <Marker position={LONDON} />
          <Marker position={LONDON} />

          {/* <Marker> and <Popup> have no `on...` props, only `eventHandlers` */}
          <Marker
            position={[40.4168, -3.7038]}
            title="Madrid"
            eventHandlers={{
              click(event) {
                log(`Clicked the marker at ${event.latlng.toString()}`);
              },
            }}
          >
            <Popup
              eventHandlers={{
                remove() {
                  log('Closed the popup');
                },
              }}
            >
              Madrid
            </Popup>
          </Marker>
        </MarkerClusterGroup>
      </MapContainer>

      <pre style={{ margin: 8 }}>{messages.join('\n')}</pre>
    </>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('events') } } },
});

/**
 * Handlers of cluster events are props of `<MarkerClusterGroup>`. Those of a marker or its popup go
 * into their `eventHandlers` prop.
 *
 * @summary clicks on clusters, markers and popups
 */
export const Events = meta.story({ render: EventsExample });
