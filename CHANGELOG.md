# v5.0.1

For react-leaflet 5 and React 19, like 5.0.0-rc.0. The component is rewritten, its props are the same.

**Check when you upgrade:** event handlers that were ignored now run, and TypeScript now checks the props.

### Fixed

- `onClusterClick`, `onClusterMouseOver`, `onClusterMouseOut`, `onSpiderfied`, `onUnspiderfied` and `onAnimationEnd` are called. Before, they were silently ignored, and only the short names like `onClick` worked ([#142](https://github.com/yuzhva/react-leaflet-markercluster/issues/142)).
- Removed markers don't stay on the map ([#220](https://github.com/yuzhva/react-leaflet-markercluster/issues/220)).
- A popup stays open when the page re-renders or its marker moves ([#225](https://github.com/yuzhva/react-leaflet-markercluster/issues/225)).
- A cluster that is spread out into its markers stays so when the page re-renders.
- A new event handler replaces the old one. Before, the first `onClick` was called forever, with its old props and state.
- A new `iconCreateFunction` redraws the clusters ([#115](https://github.com/yuzhva/react-leaflet-markercluster/issues/115)).
- `chunkedLoading` also works for markers that are added later ([#76](https://github.com/yuzhva/react-leaflet-markercluster/issues/76)).
- The component has real TypeScript types, and the package exports the types of its props and events. Before, the component was `any`, so TypeScript found no mistakes in its props.
- You can import `react-leaflet-markercluster/dist/styles.min.css` again. It was broken since 4.1.2.
- `require('react-leaflet-markercluster')` works in Node 22.14 and newer. It was broken since 4.1.2.

### Changed

- Markers appear right away. Before, they appeared after 50 ms.
- The global `L.MarkerClusterGroup` is not patched anymore. Groups that you create yourself with `L.markerClusterGroup()` work as in Leaflet.markercluster.

### For contributors

- The source is TypeScript and has tests.
- Build, lint and tests run with [@mainset/cli](https://www.npmjs.com/package/@mainset/cli). Dependencies are installed with pnpm.
- `dist` is not in git anymore. It is built for each release.

# v5.0.0-rc.0

- Support of react-leaflet 5 and React 19, by [@mrkvon](https://github.com/mrkvon) ([#218](https://github.com/yuzhva/react-leaflet-markercluster/pull/218)). Needs Leaflet 1.9.4 or newer.

# v4.2.1

- Code style only, nothing changes for users.

# v4.2.0

- The package has a TypeScript types file.

# v4.1.2

- ES module build, by [@charlieforward9](https://github.com/charlieforward9) ([#214](https://github.com/yuzhva/react-leaflet-markercluster/pull/214)).
- New path of the styles: `react-leaflet-markercluster/styles`.
- `dist/index.js` is replaced by `dist/esm/index.js` and `dist/cjs/index.js`.

# v4.1.1

- The npm package has no unnecessary files ([#212](https://github.com/yuzhva/react-leaflet-markercluster/pull/212)).

# v4.1.0

- Markers are added to the group all at once, after 50 ms, by [@olabalboa](https://github.com/olabalboa) ([#86](https://github.com/yuzhva/react-leaflet-markercluster/pull/86)).
- Example of clustering regions, by [@charlieforward9](https://github.com/charlieforward9) ([#211](https://github.com/yuzhva/react-leaflet-markercluster/pull/211)).

# v4.0.0-rc1

- Support of react-leaflet 4 and React 18 ([#210](https://github.com/yuzhva/react-leaflet-markercluster/pull/210)), with the work of [@changey](https://github.com/changey) ([#194](https://github.com/yuzhva/react-leaflet-markercluster/pull/194)).

# v3.0.0-rc1

- Support of react-leaflet 3 and React 17, by [@CodeCutterUK](https://github.com/CodeCutterUK) ([#124](https://github.com/yuzhva/react-leaflet-markercluster/pull/124), [#125](https://github.com/yuzhva/react-leaflet-markercluster/pull/125)).

<!-- The entries below are kept as they were written -->
<!-- prettier-ignore-start -->

# v2.0.0
There are critical changes that touches to the MarkerClusterGroup API:
**1.** Support of `marker` object `lat` and `lng` keys are removed.
**2.** `options` property of `MarkerClusterGroup` removed.
**3.** Console **deprecated warnings** are removed.
**4.** Better handling on events.
**5.** Demo application completely rewritten and replaced with StoryBook.

# v1.1.8
There are critical changes that touches to the MarkerClusterGroup API:

### **1.** `options` property is deprecated (will be removed at v1.2.0).
Since now you don't need to use `options` **prop** to pass [Leaflet.markercluster option](https://github.com/Leaflet/Leaflet.markercluster#all-options) into `<MarkerClusterGroup />`.

Just pass whatever option you need from [All Leaflet.markercluster Options](https://github.com/Leaflet/Leaflet.markercluster#all-options)
list to `MarkerClusterGroup` as `prop`.

For example:
```javascript
// New API
<MarkerClusterGroup showCoverageOnHover={false} />

// How it was before 1.1.8
<MarkerClusterGroup options={{ showCoverageOnHover: false }} />
```
or:
```javascript
const createClusterCustomIcon = function (cluster) {
  return L.divIcon({
    html: `<span>${cluster.getChildCount()}</span>`,
    className: 'marker-cluster-custom',
    iconSize: L.point(40, 40, true),
  });
}

// New API
<MarkerClusterGroup iconCreateFunction={createClusterCustomIcon} showCoverageOnHover={false} />

// How it was before 1.1.8
<MarkerClusterGroup options={{ iconCreateFunction: clusterCustomIcon, showCoverageOnHover: false }} />
```

### **2.** Deprecated `wrapperOptions` property has been removed.
How to replace `wrapperOptions` old `enableDefaultStyle | disableDefaultAnimation | removeDuplicates` features:
- `enableDefaultStyle:` to enable `leaflet.markercluster` default style for cluster,
just import Markercluster styles:
```javascript
@import '~react-leaflet-markercluster/dist/styles.min.css'; // sass
@import url('~react-leaflet-markercluster/dist/styles.min.css'); // css

require('react-leaflet-markercluster/dist/styles.min.css'); // inside .js file
```
or include CSS styles directly to the head of HTML file:
```html
<link rel="stylesheet" href="https://unpkg.com/react-leaflet-markercluster/dist/styles.min.css" />
```
- `disableDefaultAnimation:` to disable markers animation, set [Leaflet.markercluster](https://github.com/Leaflet/Leaflet.markercluster/#enabled-by-default-boolean-options)
`animate` option to `false`:
```javascript
<MarkerClusterGroup markers={markers} options={{ animate: false }} />
```
- `removeDuplicates:` you could use our previous solution for markers filtering
(before sending them to MarkerClusterGroup) as follows:
```javascript
function removeMarkersWithSameCoordinates(markers) {
  // init filtered markers list with first marker from list
  const filteredMarkers = [markers[0]];

  markers.forEach((marker) => {
    if (!JSON.stringify(filteredMarkers).includes(JSON.stringify(marker))) {
      filteredMarkers.push(marker);
    }
  });

  return filteredMarkers;
}

// ...
render() {
  const filteredMarkers = removeMarkersWithSameCoordinates(this.props.markers);
  return (
    // ...
    <MarkerClusterGroup markers={filteredMarkers} />
    // ...
  )
}
// ...
```

### **3.** Bug Fix
- Dependencies Update
- Demo-app: Update Panel props according to latest react-bootstrap specification
- **Remove** requiring of **deprecated-styles** inside **react-leaflet-markercluster.js** plugin
- **Use react context store to access markers instead of cloning markers during their render**
- Deprecation warnings about **MarkerClusterGroup** `options` property
- Update Demo-app with fresh examples

# v1.1.7
### **1.** marker object `lat` and `lng` keys are deprecated (will be removed at v1.2.0).
To set marker position, please use `position` key at marker object like:
```javascript
const markers = [
  { position: [49.8397, 24.0297] },
  { position: [52.2297, 21.0122] },
  { position: [51.5074, -0.0901] },
];
```
`position` that is [Leaflet.LatLng](http://leafletjs.com/reference.html#latlng)
`array` or `object`, that could be declared like:
```javascript
const markers = [
  { position: [49.8397, 24.0297] }, // [lat, lng]
  { position: { lat: 52.2297, lng: 21.0122 } },
  { position: { lat: 52.2297, lon: 21.0122 } },
];
```

### **2.** `wrapperOptions` is fully deprecated and will not be used anymore (will be removed at v1.1.8).

### **3.** Bug Fix
- Check if map className was already added/changed when MarkerClusterGroup is mounting
- Remove markers from map when MarkerClusterGroup received empty array in nextProps
- Updated MarkerClusterGroup API. Deprecation warnings about `wrapperOptions`
  and marker `lat` and `lng` object keys.
- React 16 peerDependency support
- Updated documentation

<!-- prettier-ignore-end -->
