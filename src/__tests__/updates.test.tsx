// @vitest-environment jsdom
// How the group follows its props and children. Each of these failed in 5.0.0-rc.0; the numbers
// are the issues they were reported in.
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from '@mainset/cli/test';
import L from 'leaflet';
import { cloneElement, createRef } from 'react';
import { Marker, Polygon, Popup } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-markercluster';

import { renderMap, settle, unmountMaps } from './helpers/render-map';

const LVIV: L.LatLngTuple = [49.8397, 24.0297];
const LVIV_SUBURB: L.LatLngTuple = [49.84, 24.03];
const LONDON: L.LatLngTuple = [51.5074, -0.0901];
const WARSAW: L.LatLngTuple = [52.2297, 21.0122];

/** A new array each time, as `position={[lat, lng]}` in JSX gives on every render */
const copy = ([lat, lng]: L.LatLngTuple): L.LatLngTuple => [lat, lng];

/** The group's own listeners read the event's cluster, which a bare `fire()` doesn't have */
const WITHOUT_OWN_REACTIONS = {
  spiderfyOnMaxZoom: false,
  showCoverageOnHover: false,
  zoomToBoundsOnClick: false,
};

const createGroupRef = () => createRef<L.MarkerClusterGroup>();

afterEach(unmountMaps);

describe.each([
  ['', { strict: false }],
  [' (StrictMode)', { strict: true }],
])('MarkerClusterGroup: updates%s', (_name, renderOptions) => {
  it('#220: leaves no marker behind when markers go right after a re-render', async () => {
    const ref = createGroupRef();
    const withMarkers = (positions: L.LatLngTuple[]) => (
      <MarkerClusterGroup ref={ref}>
        {positions.map((position) => (
          <Marker key={position.join()} position={copy(position)} />
        ))}
      </MarkerClusterGroup>
    );
    const map = await renderMap(withMarkers([LVIV, LONDON]), renderOptions);

    await map.update(withMarkers([LVIV, LONDON]));
    await map.update(withMarkers([]));
    await settle();

    expect(ref.current?.getLayers()).toHaveLength(0);
    expect(map.queryAll('.leaflet-marker-icon')).toHaveLength(0);
  });

  it('#220: leaves no marker behind when it goes right after it was added', async () => {
    const ref = createGroupRef();
    const withMarker = (hasMarker: boolean) => (
      <MarkerClusterGroup ref={ref}>
        {hasMarker && <Marker position={LVIV} />}
      </MarkerClusterGroup>
    );
    const map = await renderMap(withMarker(false), renderOptions);

    await map.update(withMarker(true));
    await map.update(withMarker(false));
    await settle();

    expect(ref.current?.getLayers()).toHaveLength(0);
    expect(map.queryAll('.leaflet-marker-icon')).toHaveLength(0);
  });

  it('#225: keeps a popup open when the page re-renders', async () => {
    const group = () => (
      <MarkerClusterGroup>
        <Marker position={copy(LVIV)} title="Lviv">
          <Popup>Hello</Popup>
        </Marker>
        <Marker position={copy(LONDON)} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(group(), renderOptions);

    map.queryAll('[title="Lviv"]')[0]?.click();
    await settle();
    expect(map.getPopups(), 'the click opens the popup').toHaveLength(1);

    await map.update(group());
    await settle();
    expect(map.getPopups(), 'the re-render keeps it').toHaveLength(1);
  });

  it('keeps a popup open when its marker moves', async () => {
    const withPosition = (position: L.LatLngTuple) => (
      <MarkerClusterGroup>
        <Marker position={position}>
          <Popup>Hello</Popup>
        </Marker>
      </MarkerClusterGroup>
    );
    const map = await renderMap(withPosition(LVIV), renderOptions);

    map.getMarkerIcons()[0]?.click();
    await settle();
    await map.update(withPosition(WARSAW));
    await settle();

    expect(map.getMarkerIcons()).toHaveLength(1);
    expect(map.getPopups()).toHaveLength(1);
  });

  it('does not touch markers whose coordinates stay the same', async () => {
    const ref = createGroupRef();
    const group = () => (
      <MarkerClusterGroup ref={ref}>
        <Marker position={copy(LVIV)} />
        <Marker position={copy(LONDON)} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(group(), renderOptions);
    const iconsBefore = map.getMarkerIcons();
    const handleLayerRemove = vi.fn();

    ref.current?.on('layerremove', handleLayerRemove);
    await map.update(group());
    // right away: no moment without markers
    expect(map.getMarkerIcons()).toHaveLength(2);
    await settle();

    expect(handleLayerRemove).not.toHaveBeenCalled();
    expect(new Set(map.getMarkerIcons())).toEqual(new Set(iconsBefore));
  });

  describe.each([
    ['animated', true],
    ['not animated', false],
  ])('a spread out cluster, %s', (_animation, animate) => {
    const renderSpreadOut = async () => {
      const ref = createGroupRef();
      const handleUnspiderfied = vi.fn();
      const withPositions = (...positions: L.LatLngTuple[]) => (
        <MarkerClusterGroup
          ref={ref}
          animate={animate}
          onUnspiderfied={handleUnspiderfied}
        >
          {positions.map((position, index) => (
            <Marker
              key={index}
              position={copy(position)}
              title={`Marker ${index}`}
            >
              <Popup>Hello</Popup>
            </Marker>
          ))}
        </MarkerClusterGroup>
      );
      const map = await renderMap(
        withPositions(LONDON, LONDON, LONDON),
        renderOptions,
      );

      map.getClusterIcons()[0]?.click();
      await settle(300);
      expect(map.getMarkerIcons(), 'the click spreads it out').toHaveLength(3);

      return { ...map, ref, withPositions, handleUnspiderfied };
    };

    it('stays so when the page re-renders', async () => {
      const map = await renderSpreadOut();
      const getPlaces = () =>
        map.getMarkerIcons().map((icon) => icon.style.transform);
      const placesBefore = getPlaces();

      await map.update(map.withPositions(LONDON, LONDON, LONDON));
      await settle(300);

      expect(new Set(placesBefore).size).toBe(3);
      expect(getPlaces()).toEqual(placesBefore);
      expect(map.handleUnspiderfied).not.toHaveBeenCalled();

      map.getMap().fire('click');
      await settle(300);

      expect(map.handleUnspiderfied).toHaveBeenCalledTimes(1);
      expect(map.getMarkerIcons()).toHaveLength(0);
      expect(map.getClusterIcons()[0]?.textContent).toBe('3');

      for (const layer of map.ref.current!.getLayers()) {
        expect((layer as L.Marker).getLatLng().equals(LONDON, 0)).toBe(true);
      }
    });

    it('keeps the popup of its marker open when the page re-renders', async () => {
      const map = await renderSpreadOut();

      map.queryAll('[title="Marker 1"]')[0]?.click();
      await settle();
      await map.update(map.withPositions(LONDON, LONDON, LONDON));
      await settle(300);

      const marker = map.ref
        .current!.getLayers()
        .find((layer) => layer.isPopupOpen()) as L.Marker | undefined;

      expect(map.getPopups()).toHaveLength(1);
      expect(marker?.options.title).toBe('Marker 1');
      expect(marker?.getPopup()?.getLatLng()).toEqual(marker?.getLatLng());
    });

    it('closes when one of its markers moves away', async () => {
      const map = await renderSpreadOut();

      await map.update(map.withPositions(LONDON, WARSAW, LONDON));
      await settle(300);

      expect(map.getClusterIcons().map((icon) => icon.textContent)).toEqual([
        '2',
      ]);
      expect(map.getMarkerIcons().map((icon) => icon.title)).toEqual([
        'Marker 1',
      ]);
      expect(
        map.queryAll('.leaflet-overlay-pane path'),
        'no lines are left',
      ).toHaveLength(0);
    });

    it('closes when a marker is added to it or removed', async () => {
      const map = await renderSpreadOut();

      await map.update(map.withPositions(LONDON, LONDON, LONDON, LONDON));
      await settle(300);
      expect(map.getClusterIcons()[0]?.textContent).toBe('4');

      await map.update(map.withPositions(LONDON, LONDON));
      await settle(300);

      expect(map.getClusterIcons()[0]?.textContent).toBe('2');
      expect(map.ref.current?.getLayers()).toHaveLength(2);
    });
  });

  it('singleMarkerMode: keeps the icon when the page re-renders', async () => {
    const group = () => (
      <MarkerClusterGroup singleMarkerMode>
        <Marker
          position={copy(LVIV)}
          icon={L.divIcon({ className: 'my-marker' })}
        />
      </MarkerClusterGroup>
    );
    const map = await renderMap(group(), renderOptions);

    await map.update(group());
    await settle();

    expect(map.getClusterIcons()[0]?.textContent).toBe('1');
    expect(map.queryAll('.my-marker')).toHaveLength(0);
  });

  it('keeps the element of a cluster whose icon is the same HTML', async () => {
    const group = () => (
      <MarkerClusterGroup
        iconCreateFunction={(cluster) => {
          const html = document.createElement('b');

          html.textContent = String(cluster.getChildCount());

          return L.divIcon({ className: 'my-cluster', html });
        }}
      >
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(group(), renderOptions);
    const [clusterBefore] = map.queryAll('.my-cluster');

    await map.update(group());
    await settle();

    expect(clusterBefore?.textContent).toBe('2');
    expect(map.queryAll('.my-cluster')).toEqual([clusterBefore]);
  });

  it('spiderfyOnEveryZoom: keeps all markers when a click re-renders the page', async () => {
    const ref = createGroupRef();
    const withLabel = (label: string) => (
      <MarkerClusterGroup
        ref={ref}
        spiderfyOnEveryZoom
        zoomToBoundsOnClick={false}
      >
        {[LVIV, LVIV_SUBURB, LONDON].map((position) => (
          <Marker key={position.join()} position={copy(position)} alt={label} />
        ))}
      </MarkerClusterGroup>
    );
    const map = await renderMap(withLabel('before'), renderOptions);

    map.getClusterIcons()[0]?.click();
    await map.update(withLabel('after'));
    await settle(300);
    expect(map.getMarkerIcons()).toHaveLength(3);

    map.getMap().fire('click');
    await settle(300);
    expect(map.getMarkerIcons()).toHaveLength(1);
    expect(map.getClusterIcons()[0]?.textContent).toBe('2');
    expect(ref.current?.getLayers()).toHaveLength(3);
  });

  it('moves a marker into a cluster', async () => {
    const ref = createGroupRef();
    const withPosition = (position: L.LatLngTuple) => (
      <MarkerClusterGroup ref={ref}>
        <Marker position={LVIV} />
        <Marker position={position} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(withPosition(LONDON), renderOptions);

    expect(map.getClusterIcons()).toHaveLength(0);
    await map.update(withPosition(LVIV_SUBURB));
    await settle();

    expect(ref.current?.getLayers()).toHaveLength(2);
    expect(map.getClusterIcons()).toHaveLength(1);
    expect(map.getMarkerIcons()).toHaveLength(0);
  });

  it.each([
    ['onClusterClick', 'clusterclick'],
    ['onClusterMouseOver', 'clustermouseover'],
    ['onclustermouseover', 'clustermouseover'],
    ['onSpiderfied', 'spiderfied'],
    ['onUnspiderfied', 'unspiderfied'],
    ['onAnimationEnd', 'animationend'],
  ])('#142: calls %s on "%s"', async (propName, eventType) => {
    const ref = createGroupRef();
    const handler = vi.fn();

    await renderMap(
      <MarkerClusterGroup
        ref={ref}
        {...WITHOUT_OWN_REACTIONS}
        {...{ [propName]: handler }}
      >
        <Marker position={LVIV} />
      </MarkerClusterGroup>,
      renderOptions,
    );
    handler.mockClear();
    ref.current?.fire(eventType);

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('calls the latest handler, and none after it was removed', async () => {
    const ref = createGroupRef();
    const first = vi.fn();
    const second = vi.fn();
    const withHandler = (onClick?: () => void) => (
      <MarkerClusterGroup
        ref={ref}
        {...WITHOUT_OWN_REACTIONS}
        {...(onClick && { onClick })}
      >
        <Marker position={LVIV} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(withHandler(first), renderOptions);

    await map.update(withHandler(second));
    ref.current?.fire('clusterclick');
    await map.update(withHandler());
    ref.current?.fire('clusterclick');

    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it('#115: redraws the clusters with a new iconCreateFunction', async () => {
    const withLabel = (label: string) => (
      <MarkerClusterGroup
        iconCreateFunction={() =>
          L.divIcon({ className: 'custom-cluster', html: label })
        }
      >
        <Marker position={LVIV} />
        <Marker position={LVIV_SUBURB} />
      </MarkerClusterGroup>
    );
    const map = await renderMap(withLabel('before'), renderOptions);

    await map.update(withLabel('after'));
    await settle();
    expect(map.queryAll('.custom-cluster')[0]?.textContent).toBe('after');

    // an inline function is a new one on every render: the same icon isn't drawn again
    const [iconBefore] = map.queryAll('.custom-cluster');
    const contentBefore = iconBefore?.firstChild;

    await map.update(withLabel('after'));
    await settle();
    const [iconAfter] = map.queryAll('.custom-cluster');

    expect(iconAfter).toBe(iconBefore);
    expect(iconAfter?.firstChild).toBe(contentBefore);
  });

  describe('chunkedLoading', () => {
    // each look at the clock is 1 ms later, so that every chunk ends after 200 markers
    beforeEach(() => {
      let now = 0;

      vi.spyOn(Date.prototype, 'getTime').mockImplementation(() => {
        now += 1;

        return now;
      });
    });
    afterEach(() => {
      vi.restoreAllMocks();
    });

    const renderChunkedGroup = async () => {
      const ref = createGroupRef();
      const chunkProgress = vi.fn();
      const withMarkers = (length: number) => (
        <MarkerClusterGroup
          ref={ref}
          chunkedLoading
          chunkInterval={1}
          chunkDelay={20}
          chunkProgress={chunkProgress}
        >
          {Array.from({ length }, (_, index) => (
            <Marker key={index} position={[45 + index / 100, 19]} />
          ))}
        </MarkerClusterGroup>
      );
      const map = await renderMap(withMarkers(0), renderOptions);

      chunkProgress.mockClear();

      return { map, ref, chunkProgress, withMarkers };
    };

    it('#76: loads markers added later in chunks', async () => {
      const { map, ref, chunkProgress, withMarkers } =
        await renderChunkedGroup();

      await map.update(withMarkers(1000));
      await settle(300);

      expect(chunkProgress.mock.calls.map(([processed]) => processed)).toEqual([
        200, 400, 600, 800, 1000,
      ]);
      expect(ref.current?.getLayers()).toHaveLength(1000);
    });

    it('leaves out the markers removed before their chunk', async () => {
      const { map, ref, chunkProgress, withMarkers } =
        await renderChunkedGroup();

      await map.update(withMarkers(1000));
      await vi.waitFor(() => expect(chunkProgress).toHaveBeenCalled());
      await map.update(withMarkers(10));
      await settle(400);

      expect(ref.current?.getLayers()).toHaveLength(10);
    });

    it('leaves out a polygon removed before its chunk', async () => {
      const { map, ref, chunkProgress, withMarkers } =
        await renderChunkedGroup();
      const withPolygon = (hasPolygon: boolean) => (
        <>
          {withMarkers(600).props.children}
          {hasPolygon && <Polygon positions={[LVIV, LONDON, WARSAW]} />}
        </>
      );
      const group = withMarkers(0);

      await map.update(cloneElement(group, {}, withPolygon(true)));
      await vi.waitFor(() => expect(chunkProgress).toHaveBeenCalled());
      await map.update(cloneElement(group, {}, withPolygon(false)));
      await settle(300);

      expect(ref.current?.getLayers()).toHaveLength(600);
      expect(map.queryAll('path.leaflet-interactive')).toHaveLength(0);
    });

    it('stops when the group is cleared between two chunks', async () => {
      const { map, ref, chunkProgress, withMarkers } =
        await renderChunkedGroup();

      await map.update(withMarkers(600));
      await vi.waitFor(() => expect(chunkProgress).toHaveBeenCalled());
      ref.current?.clearLayers();
      await settle(300);

      expect(ref.current?.getLayers()).toHaveLength(0);
      expect(map.queryAll('.leaflet-marker-icon')).toHaveLength(0);

      const marker = L.marker(LVIV);

      ref.current?.addLayer(marker);
      await settle();
      expect(ref.current?.getLayers()).toEqual([marker]);
    });

    it('stops when the group leaves the map between two chunks', async () => {
      const { map, chunkProgress, withMarkers } = await renderChunkedGroup();

      await map.update(withMarkers(1000));
      await vi.waitFor(() => expect(chunkProgress).toHaveBeenCalled());
      // an error in a later chunk is an unhandled one, which fails the run
      await map.update(null);
      await settle(300);

      expect(map.queryAll('.leaflet-marker-icon')).toHaveLength(0);
    });

    it('goes on when the group comes back to the map between two chunks', async () => {
      const { map, ref, chunkProgress, withMarkers } =
        await renderChunkedGroup();

      await map.update(withMarkers(1000));
      await vi.waitFor(() => expect(chunkProgress).toHaveBeenCalled());
      // as <LayersControl.Overlay> does: off the map, with its markers still rendered
      const group = ref.current!;
      group.remove();
      await settle(300);
      group.addTo(map.getMap());
      await settle(300);

      expect(group.getLayers()).toHaveLength(1000);
      expect(map.getClusterIcons().length).toBeGreaterThan(0);
    });
  });
});

describe('MarkerClusterGroup: the page around it', () => {
  it('leaves L.MarkerClusterGroup itself as it is', async () => {
    const map = await renderMap(
      <MarkerClusterGroup>
        <Marker position={LVIV} />
      </MarkerClusterGroup>,
    );
    const plainGroup = L.markerClusterGroup().addTo(map.getMap());

    plainGroup.addLayer(L.marker(LONDON));

    expect(plainGroup.getLayers()).toHaveLength(1);
  });
});
