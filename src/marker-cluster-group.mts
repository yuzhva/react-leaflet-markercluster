import L from 'leaflet';
// NOTE: registers itself on the {L} of the import above
import 'leaflet.markercluster';

import { isSameIcon } from './is-same-icon.mjs';

type IconCreateFunction = NonNullable<
  L.MarkerClusterGroupOptions['iconCreateFunction']
>;
type PropHandlers = Record<string, L.LeafletEventHandlerFn>;

type MarkerMoveEvent = {
  /** `_preSpiderfyLatlng`: its position, while a spread out cluster shows it at another one */
  target: L.Marker & { _preSpiderfyLatlng?: L.LatLng; __dragStart?: L.LatLng };
  oldLatLng: L.LatLng;
  latlng: L.LatLng;
};

/** The private parts of Leaflet.markercluster 1.x used here, which its types leave out */
type ClusterInternals = {
  _icon?: HTMLElement | undefined;
  _iconObj?: L.Icon | L.DivIcon;
  _iconNeedsUpdate: boolean;
  _childClusters: (L.MarkerCluster & ClusterInternals)[];
  _recursivelyAddChildrenToMap(...args: unknown[]): void;
};
type GroupInternals = {
  _map: L.Map | null;
  _needsClustering: L.Layer[];
  /** Not a point, so not clustered: polygons and the like */
  _nonPointGroup: L.FeatureGroup;
  _ignoreMove?: boolean;
  _topClusterLevel?: L.MarkerCluster & ClusterInternals;
  _defaultIconCreateFunction: IconCreateFunction;
  _generateInitialClusters(): void;
  _addLayer(layer: L.Layer, zoom: number): void;
  _childMarkerMoved(event: MarkerMoveEvent): void;
  _moveChild(marker: L.Marker, from: L.LatLng, to: L.LatLng): void;
  _extractNonGroupLayers(group: L.LayerGroup, output?: L.Layer[]): L.Layer[];
};

const BaseMarkerClusterGroup = L.MarkerClusterGroup as unknown as new (
  options?: L.MarkerClusterGroupOptions,
) => L.MarkerClusterGroup & GroupInternals;

/** Leaflet's own events of the group. The others are a cluster's and start with "cluster" */
const GROUP_EVENT_TYPES = ['spiderfied', 'unspiderfied', 'animationend'];

/** `onClick`, `onClusterClick` -> `clusterclick`; `onSpiderfied` -> `spiderfied` */
const getEventType = (propName: string) => {
  const eventName = propName.slice('on'.length).toLowerCase();

  return eventName.startsWith('cluster') ||
    GROUP_EVENT_TYPES.includes(eventName)
    ? eventName
    : `cluster${eventName}`;
};

/**
 * The group React adds markers to and removes them from, one by one and at any time, while
 * Leaflet.markercluster is fast only with many at once.
 */
class ReactMarkerClusterGroup extends BaseMarkerClusterGroup {
  /** Added in this turn, on their way to the map */
  private readonly _pendingLayers = new Set<L.Layer>();
  /**
   * All that were added and not removed since. With `chunkedLoading`, a layer can be removed
   * before its chunk
   */
  private _ownLayers = new WeakSet<L.Layer>();
  private readonly _listenedPropNames = new Set<string>();
  private _propHandlers: PropHandlers = {};
  private _isUpdateScheduled = false;
  private _areIconsOutdated = false;

  constructor(options?: L.MarkerClusterGroupOptions) {
    super(options);

    const nonPointGroup = this._nonPointGroup;
    const addNonPointLayer = nonPointGroup.addLayer.bind(nonPointGroup);

    nonPointGroup.addLayer = (layer) =>
      this._ownLayers.has(layer) ? addNonPointLayer(layer) : nonPointGroup;
  }

  // ========== Adding and removing ==========

  /**
   * React runs the effects of all new markers in a row, and each adds its own one. Adding them
   * together, right after the last, takes a fraction of the time. It is also after the effects of
   * the components around, and an error in it doesn't make React remove the whole page.
   */
  override addLayer(layer: L.Layer) {
    this._pendingLayers.add(layer);
    this._scheduleUpdate();

    return this;
  }

  override addLayers(layers: L.Layer[], skipLayerAddEvent?: boolean) {
    // NOTE: Leaflet.markercluster takes a single layer here too
    const ownLayers = this._flattenLayers([layers].flat());

    for (const layer of ownLayers) {
      this._ownLayers.add(layer);
    }

    return super.addLayers(ownLayers, skipLayerAddEvent);
  }

  override removeLayer(layer: L.Layer) {
    this._forgetLayers([layer]);

    return super.removeLayer(layer);
  }

  override removeLayers(layers: L.Layer[]) {
    this._forgetLayers(layers);

    return super.removeLayers(layers);
  }

  override clearLayers() {
    this._pendingLayers.clear();
    this._ownLayers = new WeakSet();

    return super.clearLayers();
  }

  // ========== Reading: what was added counts, also before it is on the map ==========

  override hasLayer(layer: L.Layer) {
    this._addPendingLayers();

    return super.hasLayer(layer);
  }

  // NOTE: {getLayers} and {getLayer} use it too
  override eachLayer(method: (layer: L.Layer) => void, context?: unknown) {
    this._addPendingLayers();

    return super.eachLayer(method, context);
  }

  override getBounds() {
    this._addPendingLayers();

    return super.getBounds();
  }

  override zoomToShowLayer(layer: L.Layer, callback?: () => void) {
    this._addPendingLayers();

    super.zoomToShowLayer(layer, callback);
  }

  // ========== Props ==========

  /**
   * One listener per prop, for good: it calls the prop's current handler. Replacing listeners
   * would move them behind the group's own, e.g. behind the zoom to a clicked cluster.
   */
  setPropHandlers(propHandlers: PropHandlers) {
    this._propHandlers = propHandlers;

    for (const propName of Object.keys(propHandlers)) {
      if (!this._listenedPropNames.has(propName)) {
        this._listenedPropNames.add(propName);
        this.on(getEventType(propName), (event: L.LeafletEvent) => {
          this._propHandlers[propName]?.call(this, event);
        });
      }
    }
  }

  /**
   * Redraws the icons that are different now. Not only for a new function: the same one can give
   * another icon, e.g. when it reads the icons of the markers.
   */
  setIconCreateFunction(iconCreateFunction?: IconCreateFunction | null) {
    (this.options as L.MarkerClusterGroupOptions).iconCreateFunction =
      iconCreateFunction ?? this._defaultIconCreateFunction;
    this._areIconsOutdated = true;
    this._scheduleUpdate();
  }

  // ========== Overrides of the private methods ==========

  override _generateInitialClusters() {
    super._generateInitialClusters();

    // NOTE: the last chunk ends with showing the clusters, which throws if the group has left
    // the map since the first one
    const topCluster = this._topClusterLevel!;
    const addChildrenToMap =
      topCluster._recursivelyAddChildrenToMap.bind(topCluster);

    topCluster._recursivelyAddChildrenToMap = (...args) => {
      if (this._map) {
        addChildrenToMap(...args);
      }
    };
  }

  /** Adds one marker to the clusters. Called in every chunk, long after `addLayers` */
  override _addLayer(layer: L.Layer, zoom: number) {
    if (!this._ownLayers.has(layer)) {
      return;
    }

    if (!this._map) {
      // the group left the map meanwhile: `onAdd` adds these when it's back
      this._needsClustering.push(layer);

      return;
    }

    super._addLayer(layer, zoom);
  }

  override _childMarkerMoved(event: MarkerMoveEvent) {
    // NOTE: `position={[lat, lng]}` is a new array on every render, so react-leaflet "moves" the
    // marker to where it is. Moving is removing and adding again, which closes its popup.
    // Exactly equal: the marker is found again by its coordinates.
    const { target: marker, oldLatLng, latlng } = event;

    if (oldLatLng.equals(latlng, 0)) {
      return;
    }

    // NOTE: the same, while its cluster is spread out: react-leaflet has moved the marker
    // back to its position. {_ignoreMove}: Leaflet.markercluster does so itself to close it
    if (
      !this._ignoreMove &&
      !marker.__dragStart &&
      marker._preSpiderfyLatlng?.equals(latlng, 0)
    ) {
      this._ignoreMove = true;
      marker.setLatLng(oldLatLng);
      this._ignoreMove = false;
      // for the listeners after this one: an open popup follows its marker
      event.latlng = oldLatLng;

      return;
    }

    super._childMarkerMoved(event);
  }

  override _moveChild(marker: L.Marker, from: L.LatLng, to: L.LatLng) {
    const isPopupOpen = marker.isPopupOpen();

    super._moveChild(marker, from, to);

    // NOTE: the caller opens the popup again, for which the marker has to be on the map
    if (isPopupOpen && this._pendingLayers.delete(marker)) {
      this._ownLayers.add(marker);
      super.addLayer(marker);
    }
  }

  // ========== Private ==========

  /** Runs once, right after everything React does in this turn */
  private _scheduleUpdate() {
    if (this._isUpdateScheduled) {
      return;
    }

    this._isUpdateScheduled = true;
    queueMicrotask(() => {
      this._isUpdateScheduled = false;
      this._addPendingLayers();

      if (this._areIconsOutdated) {
        this._areIconsOutdated = false;
        this._updateIcons();
      }
    });
  }

  private _addPendingLayers() {
    if (this._pendingLayers.size > 0) {
      const layers = [...this._pendingLayers];

      this._pendingLayers.clear();
      this.addLayers(layers);
    }
  }

  private _flattenLayers(layers: L.Layer[]) {
    return layers.flatMap((layer) =>
      layer instanceof L.LayerGroup
        ? this._extractNonGroupLayers(layer)
        : [layer],
    );
  }

  private _forgetLayers(layers: L.Layer[]) {
    for (const layer of [...layers, ...this._flattenLayers(layers)]) {
      this._pendingLayers.delete(layer);
      this._ownLayers.delete(layer);
    }
  }

  private _updateIcons() {
    const { iconCreateFunction, singleMarkerMode } = this
      .options as L.MarkerClusterGroupOptions;
    const createIcon = iconCreateFunction ?? this._defaultIconCreateFunction;

    if (this._topClusterLevel) {
      this._updateClusterIcons(this._topClusterLevel, createIcon);
    }

    if (singleMarkerMode) {
      this.eachLayer((layer) => {
        if (layer instanceof L.Marker) {
          this._updateSingleMarkerIcon(layer, createIcon);
        }
      });
    }
  }

  private _updateClusterIcons(
    cluster: L.MarkerCluster & ClusterInternals,
    createIcon: IconCreateFunction,
  ) {
    if (cluster._icon && cluster._iconObj) {
      const icon = createIcon(cluster);

      if (!isSameIcon(cluster._iconObj, icon)) {
        cluster._iconObj = icon;
        cluster._iconNeedsUpdate = false;
        // a cluster is its own icon: Leaflet.markercluster draws {_iconObj}
        cluster.setIcon(cluster as unknown as L.Icon);
      }
    } else {
      // drawn with the new function once it's on the map
      cluster._iconNeedsUpdate = true;
    }

    for (const childCluster of cluster._childClusters) {
      this._updateClusterIcons(childCluster, createIcon);
    }
  }

  private _updateSingleMarkerIcon(
    marker: L.Marker,
    createIcon: IconCreateFunction,
  ) {
    // what Leaflet.markercluster gives for a single marker
    const icon = createIcon({
      getChildCount: () => 1,
      getAllChildMarkers: () => [marker],
    } as unknown as L.MarkerCluster);

    if (!isSameIcon(marker.options.icon, icon)) {
      marker.setIcon(icon);
    }
  }
}

export { ReactMarkerClusterGroup };
export type { PropHandlers };
