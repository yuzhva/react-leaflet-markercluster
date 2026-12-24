// Checked by `tsc`, not run: what the props accept and refuse
import type L from 'leaflet';
import { createRef } from 'react';
import MarkerClusterGroup from 'react-leaflet-markercluster';

const ref = createRef<L.MarkerClusterGroup>();

// typed by Leaflet, as code written for older versions may do
const leafletHandlers: L.LeafletEventHandlerFnMap = { click() {} };

const acceptedLeafletHandlers = (
  <MarkerClusterGroup eventHandlers={leafletHandlers} />
);

const accepted = (
  <MarkerClusterGroup
    ref={ref}
    chunkedLoading
    showCoverageOnHover={undefined}
    maxClusterRadius={(zoom) => zoom * 2}
    chunkProgress={null}
    disableClusteringAtZoom={null}
    iconCreateFunction={null}
    onClick={(event) => event.layer.getAllChildMarkers()}
    onSpiderfied={(event) => event.markers.length}
    // events without a prop of their own
    onDblClick={(event) => event.layer}
    onMouseOver={(event: L.LeafletEvent) => event.type}
    // options this package doesn't know
    elementsPlacementStrategy="original-locations"
    eventHandlers={{
      clusterclick: (event) => event.layer.getChildCount(),
      unspiderfied: (event) => event.cluster,
      // Leaflet's types don't know this one
      clusterkeypress: (event) => event,
    }}
  />
);

// @ts-expect-error: not a boolean
const wrongOption = <MarkerClusterGroup showCoverageOnHover="yes" />;

// @ts-expect-error: not a function
const wrongHandler = <MarkerClusterGroup onDblClick="alert()" />;

export { accepted, acceptedLeafletHandlers, wrongHandler, wrongOption };
