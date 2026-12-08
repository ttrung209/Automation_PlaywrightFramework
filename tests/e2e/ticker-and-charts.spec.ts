import { test, expect } from '../../src/fixtures/base.fixture';
import { TROY_OUNCE_IN_GRAMS } from '../../src/utils/number-parser';

test.describe('GoldPrice.org Spot Ticker & Chart Interactions @e2e', () => {
  test.beforeEach(async ({ goldPriceHomePage }) => {
    await goldPriceHomePage.open();
  });

  test('should update Gold spot price when switching currency from USD to EUR', async ({
    goldPriceHomePage,
  }) => {
    const usdTicker = await goldPriceHomePage.getGoldSpotTicker();

    await goldPriceHomePage.selectGoldTickerCurrency('EUR');

    await expect
      .poll(async () => (await goldPriceHomePage.getGoldSpotTicker()).priceText, {
        message: 'Expected Gold spot price to update after switching currency to EUR',
        timeout: 10_000,
      })
      .not.toBe(usdTicker.priceText);

    const eurTicker = await goldPriceHomePage.getGoldSpotTicker();
    expect(eurTicker.price).toBeGreaterThan(0);
  });

  test('should recalculate Gold spot price proportionally when switching unit from Ounce to Gram', async ({
    goldPriceHomePage,
  }) => {
    const ounceTicker = await goldPriceHomePage.getGoldSpotTicker();

    await goldPriceHomePage.selectGoldTickerUnit('g');

    await expect
      .poll(async () => (await goldPriceHomePage.getGoldSpotTicker()).price, {
        message: 'Expected Gold spot price to drop to per-gram scale',
        timeout: 10_000,
      })
      .toBeLessThan(ounceTicker.price / 10);

    const gramTicker = await goldPriceHomePage.getGoldSpotTicker();
    const expectedGramPrice = ounceTicker.price / TROY_OUNCE_IN_GRAMS;

    // Allow small tolerance for live market tick fluctuations during the test
    expect(Math.abs(gramTicker.price - expectedGramPrice) / expectedGramPrice).toBeLessThan(
      0.02
    );
  });

  test('should update Gold chart image source when selecting EUR currency and 30-day period', async ({
    goldPriceHomePage,
  }) => {
    const initialSrc = await goldPriceHomePage.getGoldChartSrc();
    expect(initialSrc).toContain('gold_');

    await goldPriceHomePage.selectGoldChartCurrency('EUR');
    await goldPriceHomePage.selectGoldChartPeriod('30_day');

    await expect
      .poll(async () => goldPriceHomePage.getGoldChartSrc(), {
        message: 'Expected Gold chart image URL to reflect 30_day and EUR selection',
        timeout: 10_000,
      })
      .toMatch(/30_day.*eur/i);
  });
});
