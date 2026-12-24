import type { LeafletContextInterface } from '@react-leaflet/core';
import {
  createElementObject,
  createPathComponent,
  extendContext,
} from '@react-leaflet/core';
import type { MarkerClusterGroup as LeafletMarkerClusterGroup } from 'leaflet';
import type {
  ForwardRefExoticComponent,
  PropsWithChildren,
  RefAttributes,
} from 'react';

import type { PropHandlers } from './marker-cluster-group.mjs';
import { ReactMarkerClusterGroup } from './marker-cluster-group.mjs';
import type { MarkerClusterGroupProps } from './marker-cluster-group.types.mjs';

type UpdatableProps = PropsWithChildren<
  Pick<MarkerClusterGroupProps, 'iconCreateFunction'>
>;

/** `onClick` and the like are event handlers, everything else is an option of the group */
function splitProps(props: object) {
  const options: Record<string, unknown> = {};
  const propHandlers: PropHandlers = {};

  for (const [propName, value] of Object.entries(props)) {
    if (propName.startsWith('on')) {
      if (typeof value === 'function') {
        propHandlers[propName] = value;
      }
    } else if (propName !== 'children') {
      options[propName] = value;
    }
  }

  return { options, propHandlers };
}

function createMarkerClusterGroup(
  props: object,
  context: LeafletContextInterface,
) {
  const { options, propHandlers } = splitProps(props);
  const group = new ReactMarkerClusterGroup(options);

  group.setPropHandlers(propHandlers);

  return createElementObject(
    group,
    extendContext(context, { layerContainer: group }),
  );
}

function updateMarkerClusterGroup(
  group: ReactMarkerClusterGroup,
  props: UpdatableProps,
  prevProps: UpdatableProps,
) {
  group.setPropHandlers(splitProps(props).propHandlers);

  if (props.iconCreateFunction !== prevProps.iconCreateFunction) {
    group.setIconCreateFunction(props.iconCreateFunction);
  }
}

/**
 * Clusters the react-leaflet markers inside it. Takes every option of Leaflet.markercluster as a
 * prop, and gives its `L.MarkerClusterGroup` through `ref`.
 *
 * Handlers and `iconCreateFunction` can change at any time. The other options are read once,
 * when the group is created: to change them later, change the component's `key` too.
 *
 * @example
 * <MarkerClusterGroup>
 *   <Marker position={[49.8397, 24.0297]} />
 *   <Marker position={[52.2297, 21.0122]} />
 * </MarkerClusterGroup>
 */
const MarkerClusterGroup = createPathComponent(
  createMarkerClusterGroup,
  updateMarkerClusterGroup,
) as ForwardRefExoticComponent<
  MarkerClusterGroupProps & RefAttributes<LeafletMarkerClusterGroup>
>;

MarkerClusterGroup.displayName = 'MarkerClusterGroup';

export default MarkerClusterGroup;
