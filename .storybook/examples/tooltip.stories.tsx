import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

function TooltipExample() {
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
        <Marker position={[51.5074, -0.0901]}>
          <Tooltip>London: shown on hover</Tooltip>
        </Marker>
        <Marker position={[40.4168, -3.7038]}>
          <Tooltip permanent direction="right">
            Madrid: always shown
          </Tooltip>
        </Marker>

        <Marker position={[49.8397, 24.0297]}>
          <Tooltip>Lviv</Tooltip>
        </Marker>
        <Marker position={[52.2297, 21.0122]}>
          <Tooltip>Warsaw</Tooltip>
        </Marker>
      </MarkerClusterGroup>
    </MapContainer>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: { docs: { source: { code: getExampleCode('tooltip') } } },
});

/**
 * Markers with a tooltip: put react-leaflet's `<Tooltip>` into `<Marker>`. A `permanent` one is
 * shown as soon as its marker is out of the cluster.
 *
 * @summary markers that show a tooltip on hover, or always
 */
export const Tooltips = meta.story({ render: TooltipExample });
