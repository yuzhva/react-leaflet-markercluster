import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MapContainer, Marker, TileLayer } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';
import 'react-leaflet-markercluster/styles';

import { getExampleCode } from '../get-example-code';
import preview from '../preview';

function CustomClusterIconExample() {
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

      <MarkerClusterGroup
        showCoverageOnHover={false}
        iconCreateFunction={(cluster) =>
          L.divIcon({
            html: `<div style="background: #6a3fc4; border-radius: 50%; color: white; font: bold 14px/40px sans-serif; text-align: center">${cluster.getChildCount()}</div>`,
            // Without it, Leaflet draws its white square
            className: '',
            iconSize: [40, 40],
          })
        }
      >
        <Marker position={[49.8397, 24.0297]} />
        <Marker position={[50.4501, 30.5234]} />
        <Marker position={[52.2297, 21.0122]} />
        <Marker position={[50.0647, 19.945]} />
        <Marker position={[51.5074, -0.0901]} />
        <Marker position={[51.4545, -2.5879]} />
      </MarkerClusterGroup>
    </MapContainer>
  );
}

const meta = preview.meta({
  title: 'Examples',
  component: MarkerClusterGroup,
  parameters: {
    docs: { source: { code: getExampleCode('custom-cluster-icon') } },
  },
});

/**
 * Clusters with your own look: `iconCreateFunction` gets the cluster and returns a Leaflet icon.
 * To style it in your CSS, give the icon a `className`.
 *
 * @summary clusters with your own look
 */
export const CustomClusterIcon = meta.story({
  render: CustomClusterIconExample,
});
