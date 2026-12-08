import { test as base, expect } from '@playwright/test';
import { GoldPriceHomePage } from '../pages/goldprice-home.page';

type FrameworkFixtures = {
  goldPriceHomePage: GoldPriceHomePage;
};

export const test = base.extend<FrameworkFixtures>({
  goldPriceHomePage: async ({ page }, use) => {
    const homePage = new GoldPriceHomePage(page);
    await use(homePage);
  },
});

export { expect };
