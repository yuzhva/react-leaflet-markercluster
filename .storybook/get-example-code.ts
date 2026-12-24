const sourceByPath = import.meta.glob<string>('./examples/*.stories.tsx', {
  eager: true,
  import: 'default',
  query: '?raw',
});

/** The code of an example as a reader needs it: its file, without the lines for Storybook */
function getExampleCode(name: string) {
  const source = sourceByPath[`./examples/${name}.stories.tsx`];

  if (!source) {
    throw new Error(`There is no example "${name}"`);
  }

  return source
    .replace(/^import .* from '\.\.\/.*';\n/gmu, '')
    .replace(/^const meta = preview\.meta\([^]*/mu, '')
    .replace(/^function (?=\w+Example\()/mu, 'export default function ')
    .replace(/\n{3,}/gu, '\n\n')
    .trim();
}

export { getExampleCode };
