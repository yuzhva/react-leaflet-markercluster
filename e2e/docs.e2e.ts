import { expect, test } from './docs-test';

const PAGES = [
  { id: 'getting-started', heading: 'Getting started' },
  { id: 'api', heading: 'API' },
  { id: 'events', heading: 'Events' },
  { id: 'troubleshooting', heading: 'Troubleshooting' },
];

for (const { id, heading } of PAGES) {
  test(`the page "${heading}" is shown`, async ({ page }) => {
    await page.goto(`iframe.html?viewMode=docs&id=${id}--docs`);

    await expect(
      page.getByRole('heading', { level: 1, name: heading }),
    ).toBeVisible();
  });
}

test('the site opens with "Getting started", and its links work', async ({
  page,
}) => {
  await page.goto('./');

  const docs = page.frameLocator('#storybook-preview-iframe');

  await expect(
    docs.getByRole('heading', { level: 1, name: 'Getting started' }),
  ).toBeVisible();

  await docs.getByRole('link', { name: 'Popups' }).click();

  await expect(page).toHaveURL(/path=\/story\/examples--popups/u);
  await expect(docs.locator('.leaflet-container')).toBeVisible();
});

test('the code of an example is a whole file, without Storybook', async ({
  page,
}) => {
  await page.goto('?path=/story/examples--basic');

  const code = page.getByRole('tabpanel', { name: 'Code' });

  await expect(code).toContainText(
    "import 'react-leaflet-markercluster/styles'",
  );
  await expect(code).toContainText('export default function BasicExample()');
  await expect(code).not.toContainText('preview');
});

test('the table of props has their descriptions and defaults', async ({
  page,
}) => {
  await page.goto('iframe.html?viewMode=docs&id=api--docs');

  const row = page.getByRole('row').filter({ hasText: 'maxClusterRadius' });

  await expect(row).toContainText('in pixels');
  await expect(row.getByRole('cell').last()).toHaveText('80');
});

test('the manifest for AI tools has the component, its props and examples', async ({
  request,
}) => {
  const manifestPath = 'manifests/components.json';
  const { components } = await (await request.get(manifestPath)).json();

  expect(Object.keys(components)).toEqual(['examples']);

  const { name, description, docgen, stories } = components.examples;

  expect(name).toBe('MarkerClusterGroup');
  expect(description).toContain('Clusters the react-leaflet markers inside it');

  /** Reads what a `{ $ref: '../file.json#/path/in/it' }` points to */
  const readRef = async ({ $ref }: { $ref: string }) => {
    const [filePath = '', pointer = ''] = $ref.split('#');
    const response = await request.get(
      new URL(filePath, `http://host/${manifestPath}`).pathname.slice(1),
    );

    return pointer
      .split('/')
      .slice(1)
      .reduce((value, key) => value[key], await response.json());
  };

  const { props } = (await readRef(docgen)).reactComponentMeta;

  expect(props.onClusterClick.description).toContain('A cluster was clicked');
  expect(props.maxClusterRadius.defaultValue.value).toBe('80');

  const examples = await readRef(stories);

  expect(Object.keys(examples.stories)).toHaveLength(10);
  expect(examples.stories['examples--basic'].snippet).toContain(
    '<MarkerClusterGroup>',
  );
});
