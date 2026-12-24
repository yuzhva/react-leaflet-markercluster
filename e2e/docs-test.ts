import { test as base, expect } from '@mainset/cli/e2e';

const TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1" />';

/** A page without the map server, on which an uncaught error fails the test */
const test = base.extend({
  async page({ page }, use) {
    const errors: string[] = [];

    page.on('pageerror', (error) => {
      errors.push(error.message);
    });
    await page.route('https://tile.openstreetmap.org/**', (route) =>
      route.fulfill({ body: TILE, contentType: 'image/svg+xml' }),
    );

    await use(page);

    expect(errors, 'uncaught errors on the page').toEqual([]);
  },
});

export { expect, test };
