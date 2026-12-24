// @vitest-environment jsdom
// What the developers using this package rely on. These pass on 5.0.0-rc.0 too: a failure here
// is a breaking change.
import { afterEach, describe, expect, it, vi } from '@mainset/cli/test';
import L from 'leaflet';
import { createRef, useEffect } from 'react';
import { LayerGroup, Marker, Pane, Polygon, Popup } from 'react-leaflet';
import type { MarkerClusterEventHandlerMap } from 'react-leaflet-markercluster';
import MarkerClusterGroup from 'react-leaflet-markercluster';

import { renderMap, settle, unmountMaps } from './helpers/render-map';

const LVIV: L.LatLngTuple = [49.8397, 24.0297];
const LVIV_SUBURB: L.LatLngTuple = [49.84, 24.03];
const LONDON: L.LatLngTuple = [51.5074, -0.0901];

const createGroupRef = () => createRef<L.MarkerClusterGroup>();

/** Fires an event as Leaflet does: on the cluster's icon, from where it reaches the group */
const fireClusterEvent = (group: L.MarkerClusterGroup, type: string) => {
  const cluster = group.getVisibleParent(group.getLayers()[0] as L.Marker);

  expect(cluster).toBeInstanceOf(L.MarkerCluster);
  cluster.fire(type, {}, true);
};

afterEach(unmountMaps);

describe('MarkerClusterGroup: contract', () => {
  it('clusters close markers and shows a far one alone', async () => {
    const map = await renderMap(
      <MarkerClusterGroup>
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
        <Marker position={LONDON} />
      </MarkerClusterGroup>,
    );

    expect(map.getClusterIcons()).toHaveLength(1);
    expect(map.getClusterIcons()[0]?.textContent).toBe('2');
    expect(map.getMarkerIcons()).toHaveLength(1);
  });

  it('gives the L.MarkerClusterGroup instance through ref', async () => {
    const ref = createGroupRef();
    const map = await renderMap(
      <MarkerClusterGroup ref={ref}>
        <Marker position={LVIV} />
      </MarkerClusterGroup>,
    );

    expect(ref.current).toBeInstanceOf(L.MarkerClusterGroup);
    expect(ref.current?.getLayers()).toHaveLength(1);
    expect(map.getMap().hasLayer(ref.current!)).toBe(true);
  });

  it('passes Leaflet.markercluster options as props', async () => {
    const ref = createGroupRef();

    await renderMap(
      <MarkerClusterGroup
        ref={ref}
        showCoverageOnHover={false}
        maxClusterRadius={12}
        spiderfyDistanceMultiplier={2}
      >
        <Marker position={LVIV} />
      </MarkerClusterGroup>,
    );

    expect(ref.current?.options).toMatchObject({
      showCoverageOnHover: false,
      maxClusterRadius: 12,
      spiderfyDistanceMultiplier: 2,
      // a default that wasn't set
      zoomToBoundsOnClick: true,
    });
  });

  it('draws clusters with iconCreateFunction', async () => {
    const map = await renderMap(
      <MarkerClusterGroup
        iconCreateFunction={(cluster: L.MarkerCluster) =>
          L.divIcon({
            className: 'custom-cluster',
            html: `n=${cluster.getChildCount()}`,
          })
        }
      >
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
      </MarkerClusterGroup>,
    );

    expect(map.queryAll('.custom-cluster')[0]?.textContent).toBe('n=2');
  });

  it.each([
    ['onClick', 'clusterclick'],
    ['onDblClick', 'clusterdblclick'],
    ['onMouseOver', 'clustermouseover'],
    ['onmouseout', 'clustermouseout'],
    ['onContextMenu', 'clustercontextmenu'],
  ])('calls %s on "%s"', async (propName, eventType) => {
    const ref = createGroupRef();
    const handler = vi.fn();

    await renderMap(
      <MarkerClusterGroup ref={ref} {...{ [propName]: handler }}>
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
      </MarkerClusterGroup>,
    );
    fireClusterEvent(ref.current!, eventType.replace('cluster', ''));

    expect(handler).toHaveBeenCalledTimes(1);
    expect(handler.mock.calls[0]?.[0]).toMatchObject({ type: eventType });
  });

  it('zooms to a clicked cluster, and passes it to the handler', async () => {
    const handler = vi.fn();
    const map = await renderMap(
      <MarkerClusterGroup onClick={handler}>
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
      </MarkerClusterGroup>,
    );
    const zoomBefore = map.getMap().getZoom();

    map.getClusterIcons()[0]?.click();
    await settle();

    expect(map.getMap().getZoom()).toBeGreaterThan(zoomBefore);
    expect(handler.mock.calls[0]?.[0].layer.getAllChildMarkers()).toHaveLength(
      2,
    );
  });

  it('adds, replaces and removes eventHandlers', async () => {
    const ref = createGroupRef();
    const first = vi.fn();
    const second = vi.fn();
    const withHandlers = (eventHandlers?: MarkerClusterEventHandlerMap) => (
      <MarkerClusterGroup
        ref={ref}
        zoomToBoundsOnClick={false}
        {...(eventHandlers && { eventHandlers })}
      >
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(withHandlers({ clusterclick: first }));

    fireClusterEvent(ref.current!, 'click');
    await map.update(withHandlers({ clusterclick: second }));
    fireClusterEvent(ref.current!, 'click');
    await map.update(withHandlers());
    fireClusterEvent(ref.current!, 'click');

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('takes a pane from its prop or from <Pane>', async () => {
    const ownPaneRef = createGroupRef();
    const parentPaneRef = createGroupRef();

    await renderMap(
      <>
        <MarkerClusterGroup ref={ownPaneRef} pane="tooltipPane">
          <Marker position={LVIV} />
        </MarkerClusterGroup>
        <Pane name="custom">
          <MarkerClusterGroup ref={parentPaneRef}>
            <Marker position={LONDON} />
          </MarkerClusterGroup>
        </Pane>
      </>,
    );

    expect(ownPaneRef.current?.options.pane).toBe('tooltipPane');
    expect(parentPaneRef.current?.options.pane).toBe('custom');
  });

  it('accepts pathOptions', async () => {
    const map = await renderMap(
      <MarkerClusterGroup pathOptions={{ color: 'red' }}>
        <Marker position={LVIV} />
      </MarkerClusterGroup>,
    );

    expect(map.getMarkerIcons()).toHaveLength(1);
  });

  it('renders without children', async () => {
    const ref = createGroupRef();
    const map = await renderMap(<MarkerClusterGroup ref={ref} />);

    expect(ref.current?.getLayers()).toHaveLength(0);
    expect(map.getMarkerIcons()).toHaveLength(0);
  });

  it('adds and removes markers with their components', async () => {
    const ref = createGroupRef();
    const withMarkers = (positions: L.LatLngTuple[]) => (
      <MarkerClusterGroup ref={ref}>
        {positions.map((position) => (
          <Marker key={position.join()} position={position} />
        ))}
      </MarkerClusterGroup>
    );
    const map = await renderMap(withMarkers([LVIV]));

    await map.update(withMarkers([LVIV, LVIV_SUBURB, LONDON]));
    await settle();
    expect(ref.current?.getLayers()).toHaveLength(3);
    expect(map.getClusterIcons()).toHaveLength(1);

    await map.update(withMarkers([LONDON]));
    await settle();
    expect(ref.current?.getLayers()).toHaveLength(1);
    expect(map.getClusterIcons()).toHaveLength(0);
    expect(map.getMarkerIcons()).toHaveLength(1);
  });

  it('opens the popup of a clustered marker', async () => {
    const map = await renderMap(
      <MarkerClusterGroup>
        <Marker position={LVIV}>
          <Popup>Hello</Popup>
        </Marker>
      </MarkerClusterGroup>,
    );

    map.getMarkerIcons()[0]?.click();
    await settle();

    expect(map.getPopups()[0]?.textContent).toContain('Hello');
  });

  it('clusters the markers of a nested LayerGroup', async () => {
    const ref = createGroupRef();
    const map = await renderMap(
      <MarkerClusterGroup ref={ref}>
        <LayerGroup>
          <Marker position={LVIV} />
          <Marker position={LVIV_SUBURB} />
        </LayerGroup>
      </MarkerClusterGroup>,
    );

    expect(ref.current?.getLayers()).toHaveLength(2);
    expect(map.getClusterIcons()).toHaveLength(1);
  });

  it('shows a layer that is not a point, outside of the clusters', async () => {
    const ref = createGroupRef();
    const map = await renderMap(
      <MarkerClusterGroup ref={ref}>
        <Polygon positions={[LVIV, LONDON, [45, 10]]} />
        <Marker position={LVIV} />
      </MarkerClusterGroup>,
    );

    expect(map.queryAll('path.leaflet-interactive')).toHaveLength(1);
    expect(ref.current?.getLayers()).toHaveLength(2);
  });

  it('leaves nothing on the map after it unmounts', async () => {
    const map = await renderMap(
      <MarkerClusterGroup>
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
        <Marker position={LONDON} />
      </MarkerClusterGroup>,
    );

    await map.update(null);
    await settle();

    expect(map.queryAll('.leaflet-marker-icon')).toHaveLength(0);
  });

  it('works in StrictMode', async () => {
    const ref = createGroupRef();
    const map = await renderMap(
      <MarkerClusterGroup ref={ref}>
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
        <Marker position={LONDON} />
      </MarkerClusterGroup>,
      { strict: true },
    );

    expect(ref.current?.getLayers()).toHaveLength(3);
    expect(map.getClusterIcons()).toHaveLength(1);
    expect(map.getMarkerIcons()).toHaveLength(1);
  });
});

describe('MarkerClusterGroup: contract, found by a review of the rewrite', () => {
  it('keeps a marker in the group when it moves with its popup open', async () => {
    const ref = createGroupRef();
    const withPosition = (position: L.LatLngTuple) => (
      <MarkerClusterGroup ref={ref}>
        <Marker position={position} title="moves">
          <Popup>Hello</Popup>
        </Marker>
        <Marker position={LONDON} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(withPosition(LVIV));

    map.queryAll('[title="moves"]')[0]?.click();
    await settle();
    await map.update(withPosition([49, 20]));
    await settle();
    expect(ref.current?.getLayers()).toHaveLength(2);

    map.getMap().setZoom(1, { animate: false });
    await settle(300);
    expect(map.getClusterIcons().map((icon) => icon.textContent)).toEqual([
      '2',
    ]);
    expect(map.getMarkerIcons()).toHaveLength(0);
  });

  it('adds the markers after the effects of the components around it', async () => {
    const labelRef: { current: { text: string } | null } = { current: null };
    const handleLayerAdd = vi.fn();
    const App = () => {
      useEffect(() => {
        labelRef.current = { text: 'ready' };
      }, []);

      return (
        <MarkerClusterGroup
          eventHandlers={{ layeradd: handleLayerAdd }}
          iconCreateFunction={() =>
            L.divIcon({ className: 'my-cluster', html: labelRef.current!.text })
          }
        >
          <Marker position={LVIV} />
          <Marker position={LVIV_SUBURB} />
        </MarkerClusterGroup>
      );
    };

    const map = await renderMap(<App />);

    expect(map.queryAll('.my-cluster')[0]?.textContent).toBe('ready');
    expect(handleLayerAdd).toHaveBeenCalledTimes(2);
  });

  it("redraws a cluster when its marker's icon changes", async () => {
    const createIcon = (cluster: L.MarkerCluster) =>
      L.divIcon({
        className: 'my-cluster',
        html: cluster
          .getAllChildMarkers()
          .map((marker) => marker.options.icon?.options.className)
          .sort()
          .join(),
      });
    const withStatus = (status: string) => (
      <MarkerClusterGroup iconCreateFunction={createIcon}>
        <Marker
          position={[49.8397, 24.0297]}
          icon={L.divIcon({ className: status })}
        />
        <Marker
          position={[49.84, 24.03]}
          icon={L.divIcon({ className: 'free' })}
        />
      </MarkerClusterGroup>
    );
    const map = await renderMap(withStatus('free'));

    await map.update(withStatus('busy'));
    await settle();

    expect(map.queryAll('.my-cluster')[0]?.textContent).toBe('busy,free');
  });

  it('takes layers while it is off the map', async () => {
    const ref = createGroupRef();
    const map = await renderMap(<MarkerClusterGroup ref={ref} />);
    const group = ref.current!;
    const [first, second] = [L.marker(LVIV), L.marker(LVIV_SUBURB)];

    group.addLayer(first);
    await settle();
    group.remove();
    // both twice: one is in the group already, the other isn't
    group.addLayer(first);
    group.addLayer(second);
    group.addLayer(second);
    await settle();
    group.removeLayers([second]);
    group.removeLayer(first);
    await settle();
    group.addTo(map.getMap());
    await settle();

    expect(group.getLayers()).toHaveLength(0);
    expect(map.queryAll('.leaflet-marker-icon')).toHaveLength(0);

    group.addLayers([first, second]);
    await settle();
    expect(map.getClusterIcons()).toHaveLength(1);
  });
});
