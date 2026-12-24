import type L from 'leaflet';
import type { ReactNode } from 'react';
import { StrictMode, act } from 'react';
import type { Root } from 'react-dom/client';
import { createRoot } from 'react-dom/client';
import { MapContainer } from 'react-leaflet';

const MAP_SIZE = 800;

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// NOTE: jsdom has no layout, and Leaflet shows only what fits the container's size
for (const property of ['clientWidth', 'clientHeight'] as const) {
  Object.defineProperty(HTMLElement.prototype, property, {
    configurable: true,
    get: () => MAP_SIZE,
  });
}

const mountedMaps: { root: Root; container: HTMLElement }[] = [];

/** Lets everything scheduled run: React's effects, bulk adding, the 50 ms delay of 5.0.0-rc.0 */
const settle = (delay = 80) =>
  act(async () => {
    await new Promise((resolve) => {
      setTimeout(resolve, delay);
    });
  });

type RenderMapOptions = { strict?: boolean; zoom?: number };

async function renderMap(
  children: ReactNode,
  { strict = false, zoom = 4 }: RenderMapOptions = {},
) {
  const container = document.createElement('div');
  const root = createRoot(container);
  const mapRef: { current: L.Map | null } = { current: null };

  document.body.append(container);
  mountedMaps.push({ root, container });

  /** Renders without waiting, so that two updates can follow each other closely */
  const update = (nextChildren: ReactNode) => {
    const map = (
      <MapContainer
        ref={mapRef}
        center={[51, 19]}
        zoom={zoom}
        maxZoom={18}
        zoomAnimation={false}
        fadeAnimation={false}
      >
        {nextChildren}
      </MapContainer>
    );

    return act(async () => {
      root.render(strict ? <StrictMode>{map}</StrictMode> : map);
    });
  };

  const queryAll = (selector: string) => [
    ...container.querySelectorAll<HTMLElement>(selector),
  ];

  await update(children);
  await settle();

  return {
    container,
    update,
    unmount: () => act(async () => root.unmount()),
    getMap: () => mapRef.current!,
    /** The icons of single markers, without the clusters' */
    getMarkerIcons: () => queryAll('img.leaflet-marker-icon'),
    getClusterIcons: () => queryAll('.leaflet-marker-icon.marker-cluster'),
    getPopups: () => queryAll('.leaflet-popup'),
    queryAll,
  };
}

async function unmountMaps() {
  const maps = mountedMaps.splice(0);

  await act(async () => {
    for (const { root } of maps) {
      root.unmount();
    }
  });

  for (const { container } of maps) {
    container.remove();
  }
}

export { renderMap, settle, unmountMaps };
