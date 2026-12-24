import L from 'leaflet';

type AnyIcon = L.Icon | L.DivIcon;

/** `[40, 40]`, `L.point(40, 40)` and elements are new objects each time an icon is created */
const isSameOption = (first: unknown, second: unknown) =>
  Object.is(first, second) ||
  (first instanceof Node &&
    second instanceof Node &&
    first.isEqualNode(second)) ||
  ([first, second].every(
    (option) => Array.isArray(option) || option instanceof L.Point,
  ) &&
    String(first) === String(second));

/** Whether two icons look the same: of the same class, with the same options */
function isSameIcon(first: AnyIcon | undefined, second: AnyIcon | undefined) {
  if (!first || !second || first.constructor !== second.constructor) {
    return first === second;
  }

  const firstOptions = first.options as Record<string, unknown>;
  const secondOptions = second.options as Record<string, unknown>;
  const names = new Set([
    ...Object.keys(firstOptions),
    ...Object.keys(secondOptions),
  ]);

  return [...names].every((name) =>
    isSameOption(firstOptions[name], secondOptions[name]),
  );
}

export { isSameIcon };
