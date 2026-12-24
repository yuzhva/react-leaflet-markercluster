import type {
  DivIcon,
  Icon,
  LeafletEvent,
  LeafletEventHandlerFnMap,
  LeafletMouseEvent,
  MarkerCluster,
  MarkerClusterSpiderfyEvent,
  PathOptions,
  Point,
  PolylineOptions,
} from 'leaflet';
// NOTE: adds MarkerCluster and the group's events to the types of {leaflet}. Not `import type {}`:
// TypeScript leaves that one out of the .d.ts file, and this file is types only anyway
import 'leaflet.markercluster';
import type { ReactNode } from 'react';

/** A mouse event of a cluster. `event.layer` is the cluster. */
type MarkerClusterMouseEvent = LeafletMouseEvent & { layer: MarkerCluster };

type MarkerClusterEventHandler = (event: MarkerClusterMouseEvent) => void;

/** Handlers by Leaflet's event names. A cluster's events start with "cluster". */
interface MarkerClusterEventHandlerMap extends LeafletEventHandlerFnMap {
  clusterclick?: MarkerClusterEventHandler | undefined;
  clusterdblclick?: MarkerClusterEventHandler | undefined;
  clustermousedown?: MarkerClusterEventHandler | undefined;
  clustermouseover?: MarkerClusterEventHandler | undefined;
  clustermouseout?: MarkerClusterEventHandler | undefined;
  clustercontextmenu?: MarkerClusterEventHandler | undefined;
  spiderfied?: ((event: MarkerClusterSpiderfyEvent) => void) | undefined;
  unspiderfied?: ((event: MarkerClusterSpiderfyEvent) => void) | undefined;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [eventType: string]: ((...args: any[]) => any) | undefined;
}

interface MarkerClusterGroupProps {
  /**
   * The markers to cluster: `<Marker>`, `<CircleMarker>`, or your own layer that has a marker's
   * `getLatLng`, `setLatLng` and `_latlng`. Other layers, like `<Polygon>`, are shown on the map
   * without being clustered.
   */
  children?: ReactNode;

  // ========== Events ==========
  /** A cluster was clicked. Same as `onClusterClick`. */
  onClick?: MarkerClusterEventHandler | undefined;
  /** A cluster was clicked. `event.layer.getAllChildMarkers()` gives its markers. */
  onClusterClick?: MarkerClusterEventHandler | undefined;
  /** The mouse entered a cluster. */
  onClusterMouseOver?: MarkerClusterEventHandler | undefined;
  /** The mouse left a cluster. */
  onClusterMouseOut?: MarkerClusterEventHandler | undefined;
  /** A cluster was spread out into its markers: `event.cluster`, `event.markers`. */
  onSpiderfied?: ((event: MarkerClusterSpiderfyEvent) => void) | undefined;
  /** A spread out cluster was closed: `event.cluster`, `event.markers`. */
  onUnspiderfied?: ((event: MarkerClusterSpiderfyEvent) => void) | undefined;
  /** The clusters finished splitting or merging after a zoom. */
  onAnimationEnd?: ((event: LeafletEvent) => void) | undefined;
  /**
   * Handlers by Leaflet's own event names, as in every react-leaflet component:
   * `{ clusterclick: (event) => {} }`.
   */
  eventHandlers?:
    MarkerClusterEventHandlerMap | LeafletEventHandlerFnMap | undefined;

  // ========== Look ==========
  /**
   * Creates the icon of a cluster. Called again when the group re-renders: clusters whose icon is
   * different now are redrawn.
   */
  iconCreateFunction?:
    ((cluster: MarkerCluster) => Icon | DivIcon) | null | undefined;
  /**
   * Shows the area a cluster covers when the mouse is over it.
   * @default true
   */
  showCoverageOnHover?: boolean | undefined;
  /** Style of the area shown by `showCoverageOnHover`. */
  polygonOptions?: PolylineOptions | undefined;
  /**
   * Shows a single marker as a cluster of 1, with the icon of `iconCreateFunction`.
   * @default false
   */
  singleMarkerMode?: boolean | undefined;
  /**
   * The map pane of the clusters' icons.
   * @default 'markerPane'
   */
  clusterPane?: string | undefined;
  /** The map pane of the group. By default, the one of the `<Pane>` around it. */
  pane?: string | undefined;
  /** Path options, passed to Leaflet's `setStyle`. */
  pathOptions?: PathOptions | undefined;

  // ========== Clustering ==========
  /**
   * The radius a cluster covers from its central marker, in pixels: a number, or a function of
   * the zoom. A smaller one makes more, smaller clusters.
   * @default 80
   */
  maxClusterRadius?: number | ((zoom: number) => number) | undefined;
  /** From this zoom level on, markers are not clustered. */
  disableClusteringAtZoom?: number | null | undefined;
  /**
   * Zooms to the markers of a clicked cluster.
   * @default true
   */
  zoomToBoundsOnClick?: boolean | undefined;
  /**
   * Leaves clusters and markers far outside of the visible area off the map, for performance.
   * @default true
   */
  removeOutsideVisibleBounds?: boolean | undefined;

  // ========== Spiderfying: spreading out markers that are too close to split by zooming ==========
  /**
   * Spreads out a clicked cluster that zooming in can't split, e.g. of markers at the same place.
   * @default true
   */
  spiderfyOnMaxZoom?: boolean | undefined;
  /**
   * Spreads out a clicked cluster at any zoom level. Use it with `zoomToBoundsOnClick={false}`.
   * @default false
   */
  spiderfyOnEveryZoom?: boolean | undefined;
  /**
   * Multiplies the distance of the spread out markers from the center, e.g. for big icons.
   * @default 1
   */
  spiderfyDistanceMultiplier?: number | undefined;
  /** Gives the positions of the spread out markers. */
  spiderfyShapePositions?:
    ((count: number, centerPoint: Point) => Point[]) | undefined;
  /**
   * Style of the lines to the spread out markers.
   * @default { weight: 1.5, color: '#222', opacity: 0.5 }
   */
  spiderLegPolylineOptions?: PolylineOptions | undefined;

  // ========== Animation and loading ==========
  /**
   * Animates clusters when they split, merge or spread out.
   * @default true
   */
  animate?: boolean | undefined;
  /**
   * Animates a marker added to the group later on. Leaflet.markercluster supports it only for
   * markers added one by one.
   * @default false
   */
  animateAddingMarkers?: boolean | undefined;
  /**
   * Adds the markers in parts, so that thousands of them don't freeze the page.
   * @default false
   */
  chunkedLoading?: boolean | undefined;
  /**
   * With `chunkedLoading`: how long one part may take, in milliseconds.
   * @default 200
   */
  chunkInterval?: number | undefined;
  /**
   * With `chunkedLoading`: the pause between two parts, in milliseconds.
   * @default 50
   */
  chunkDelay?: number | undefined;
  /** With `chunkedLoading`: called after each part, e.g. for a progress bar. */
  chunkProgress?:
    | ((processed: number, total: number, elapsed: number) => void)
    | null
    | undefined;

  // NOTE: `any`, not `unknown`: up to 5.0.0-rc.0 the whole component was one, and code written
  // for it has to compile
  /* eslint-disable @typescript-eslint/no-explicit-any */
  /** A handler of any other event of a cluster: `onDblClick` is called on `clusterdblclick`. */
  [eventHandler: `on${string}`]: ((...args: any[]) => any) | null | undefined;
  /** Any other option of the group, e.g. one of a Leaflet.markercluster plugin. */
  [option: string]: any;
  /* eslint-enable @typescript-eslint/no-explicit-any */
}

export type {
  MarkerClusterEventHandler,
  MarkerClusterEventHandlerMap,
  MarkerClusterGroupProps,
  MarkerClusterMouseEvent,
};
