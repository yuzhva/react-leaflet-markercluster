import type { Page } from '@mainset/cli/e2e';

import { expect, test } from './docs-test';

const openExample = async (page: Page, id: string) => {
  await page.goto(`iframe.html?id=examples--${id}`);
  await expect(page.locator('.leaflet-container')).toBeVisible();
};

const getClusters = (page: Page) => page.locator('.marker-cluster');
const getMarkers = (page: Page) => page.locator('img.leaflet-marker-icon');
const getRegions = (page: Page) =>
  page.locator('path.leaflet-interactive').filter({ visible: true });
const getPopup = (page: Page) => page.locator('.leaflet-popup');

/** A broken image is 0 pixels wide */
const countBrokenImages = (page: Page) =>
  getMarkers(page).evaluateAll(
    (images) =>
      images.filter((image) => !(image as HTMLImageElement).naturalWidth)
        .length,
  );

/** What an example shows at first. The ones with thousands of layers have a test of their own */
const FIRST_VIEWS = [
  { id: 'basic', clusters: ['2'], markerCount: 1 },
  { id: 'popups', clusters: ['2'], markerCount: 1 },
  { id: 'tooltips', clusters: ['2'], markerCount: 2 },
  { id: 'marker-icon', clusters: ['2'], markerCount: 3 },
  { id: 'events', clusters: ['2', '3'], markerCount: 1 },
  { id: 'dynamic-markers', clusters: ['3'], markerCount: 2 },
  { id: 'ref', clusters: ['3'], markerCount: 1 },
];

test.describe('every example', () => {
  for (const { id, clusters, markerCount } of FIRST_VIEWS) {
    test(`${id} shows its clusters and markers`, async ({ page }) => {
      await openExample(page, id);

      await expect(getMarkers(page)).toHaveCount(markerCount);
      await expect(getClusters(page)).toHaveCount(clusters.length);
      expect((await getClusters(page).allTextContents()).sort()).toEqual(
        clusters,
      );

      await expect.poll(() => countBrokenImages(page)).toBe(0);
    });
  }

  test('custom-cluster-icon draws the clusters with its own icon', async ({
    page,
  }) => {
    await openExample(page, 'custom-cluster-icon');

    await expect(getClusters(page)).toHaveCount(0);

    const icons = page.locator('.leaflet-marker-pane');

    await expect(icons.getByText('2', { exact: true })).toBeVisible();
    await expect(icons.getByText('4', { exact: true })).toBeVisible();
  });

  test('large-data-set loads all of its markers', async ({ page }) => {
    await openExample(page, 'large-data-set');

    await expect(page.getByText('10,000 of 10,000 markers')).toBeVisible();
    await expect(getClusters(page).first()).toBeVisible();

    const counts = await getClusters(page).allTextContents();

    // clusters far outside of the map are left out
    expect(
      counts.reduce((sum, count) => sum + Number(count), 0),
    ).toBeGreaterThan(5000);
  });

  test('regions clusters its polygons, and opens their popups', async ({
    page,
  }) => {
    await openExample(page, 'regions');

    await expect(getClusters(page).first()).toBeAttached();

    // an event, not a click: the middle of a polygon's box can be outside of the polygon
    await getRegions(page).first().dispatchEvent('click');

    await expect(getPopup(page)).toContainText(/Region \d+/u);
  });
});

test.describe('a click on a cluster', () => {
  test('zooms in to its markers', async ({ page }) => {
    await openExample(page, 'basic');
    await getClusters(page).click();

    await expect(getClusters(page)).toHaveCount(0);
    await expect(getMarkers(page)).toHaveCount(3);
  });

  test('spreads out markers of the same place, and calls the handlers', async ({
    page,
  }) => {
    await openExample(page, 'events');
    await getClusters(page).filter({ hasText: '3' }).click();

    // the spread out ones, and the one that was alone before
    await expect(getMarkers(page)).toHaveCount(4);
    await expect(page.getByText('Clicked a cluster of 3')).toBeVisible();
    await expect(page.getByText('Spread out 3 markers')).toBeVisible();
  });
});

test('a popup stays open while the page renders again', async ({ page }) => {
  await openExample(page, 'popups');
  await getMarkers(page).click();
  await getPopup(page).getByRole('button', { name: 'Like (0)' }).click();
  await expect(getPopup(page)).toContainText('Like (1)');

  // NOTE: a popup that closes is still on the page while it fades out, for 0.2 s
  await page.waitForTimeout(500);
  await expect(getPopup(page)).toContainText('Like (1)');
});

test('the handlers of a marker and its popup are called', async ({ page }) => {
  await openExample(page, 'events');
  await getMarkers(page).click();

  await expect(getPopup(page)).toContainText('Madrid');
  await expect(page.getByText('Clicked the marker at')).toBeVisible();

  await getPopup(page).getByRole('button', { name: 'Close popup' }).click();

  await expect(getPopup(page)).toHaveCount(0);
  await expect(page.getByText('Closed the popup')).toBeVisible();
});

test.describe('markers that change', () => {
  test.beforeEach(async ({ page }) => {
    await openExample(page, 'dynamic-markers');
  });

  test('a filter takes them out of the clusters and off the map', async ({
    page,
  }) => {
    await page.getByLabel('Show').selectOption('museums');

    await expect(getClusters(page)).toHaveText('2');
    await expect(getMarkers(page)).toHaveCount(1);

    await page.getByLabel('Show').selectOption('all places');

    await expect(getClusters(page)).toHaveText('3');
    await expect(getMarkers(page)).toHaveCount(2);
  });

  test('a removed one disappears, with its popup', async ({ page }) => {
    await page.getByTitle('museum 1').click();
    await getPopup(page).getByRole('button', { name: 'Remove' }).click();

    await expect(page.getByTitle('museum 1')).toHaveCount(0);
    await expect(getPopup(page)).toHaveCount(0);
    await expect(getMarkers(page)).toHaveCount(1);
    await expect(getClusters(page)).toHaveText('3');
  });

  test('an added one joins the clusters', async ({ page }) => {
    await page.getByRole('button', { name: 'Add a park' }).click();

    await expect(page.getByText('6 on the map')).toBeVisible();
    await expect
      .poll(async () => {
        const counts = await getClusters(page).allTextContents();

        return (
          counts.reduce((sum, count) => sum + Number(count), 0) +
          (await getMarkers(page).count())
        );
      })
      .toBe(6);
  });
});

test.describe('the ref of the group', () => {
  test.beforeEach(async ({ page }) => {
    await openExample(page, 'ref');
  });

  test('zooms to a marker inside of a cluster', async ({ page }) => {
    await page.getByRole('button', { name: 'Show Lviv' }).click();

    await expect(getPopup(page)).toHaveText(/Lviv/u);
  });

  test('gives the bounds of all markers', async ({ page }) => {
    await expect(getClusters(page)).toHaveText('3');

    await page.getByRole('button', { name: 'Show all markers' }).click();

    // as close as all four fit into the map, which is close enough to need no cluster
    await expect(getClusters(page)).toHaveCount(0);
    await expect(getMarkers(page)).toHaveCount(4);
  });
});
