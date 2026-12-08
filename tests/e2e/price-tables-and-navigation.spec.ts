import { test, expect } from '../../src/fixtures/base.fixture';
import { TROY_OUNCE_IN_GRAMS } from '../../src/utils/number-parser';

test.describe('GoldPrice.org Price Tables & Navigation @e2e', () => {
  test('should display mathematically consistent Ounce, Gram, and Kilo prices in Price Of Gold table', async ({
    goldPriceHomePage,
  }) => {
    await goldPriceHomePage.open();

    const summary = await goldPriceHomePage.getPriceOfGoldSummary();

    expect(summary.perOunce).toBeGreaterThan(0);
    expect(summary.perGram).toBeGreaterThan(0);
    expect(summary.perKilo).toBeGreaterThan(0);
    expect(summary.timestamp).toMatch(/NY time/i);

    // 1 kilogram = 1000 grams (allow 1% tolerance for rounding/live tick updates)
    const expectedKilo = summary.perGram * 1000;
    expect(Math.abs(summary.perKilo - expectedKilo) / expectedKilo).toBeLessThan(0.01);

    // 1 troy ounce ≈ 31.1035 grams
    const expectedOunce = summary.perGram * TROY_OUNCE_IN_GRAMS;
    expect(Math.abs(summary.perOunce - expectedOunce) / expectedOunce).toBeLessThan(0.01);
  });

  test('should display Gold & Silver performance sections and multi-currency annual table', async ({
    goldPriceHomePage,
  }) => {
    await goldPriceHomePage.open();

    await expect(goldPriceHomePage.goldPerformanceHeading).toBeVisible();
    await expect(goldPriceHomePage.silverPerformanceHeading).toBeVisible();
    await expect(goldPriceHomePage.annualChangeTable).toBeVisible();

    for (const currency of ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD']) {
      await expect(goldPriceHomePage.annualChangeTable).toContainText(currency);
    }
  });

  test('should navigate cleanly to key GoldPrice.org subpages', async ({ page }) => {
    const subpages = [
      { path: '/spot-gold.html', expectedTitle: /Spot Gold/i },
      { path: '/gold-price-per-gram.html', expectedTitle: /Gold Price.*Gram/i },
      { path: '/gold-silver-ratio.html', expectedTitle: /Gold.*Silver Ratio/i },
    ];

    for (const { path, expectedTitle } of subpages) {
      const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);
      await expect(page).toHaveURL(new RegExp(path.replace('.', '\\.')));
      await expect(page).toHaveTitle(expectedTitle);
    }
  });
});
