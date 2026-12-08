import { test, expect } from '../../src/fixtures/base.fixture';

test.describe('GoldPrice.org Homepage Smoke Tests @smoke', () => {
  test('should load the homepage with expected title, logo, and slogan', async ({
    goldPriceHomePage,
    page,
  }) => {
    const response = await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    await goldPriceHomePage.dismissOptionalConsentBanner();

    await expect(page).toHaveTitle(/Gold Price/i);
    await expect(goldPriceHomePage.mainLogo).toBeVisible();
    await expect(goldPriceHomePage.siteNameHeading).toContainText(/GoldPrice/i);
    await expect(goldPriceHomePage.sloganHeading).toContainText(
      /WHERE THE WORLD CHECKS THE GOLD PRICE/i
    );
  });

  test('should display live Gold and Silver spot prices with valid numeric values', async ({
    goldPriceHomePage,
  }) => {
    await goldPriceHomePage.open();

    const gold = await goldPriceHomePage.getGoldSpotTicker();
    const silver = await goldPriceHomePage.getSilverSpotTicker();

    expect(gold.price).toBeGreaterThan(0);
    expect(silver.price).toBeGreaterThan(0);
    // Gold per ounce is historically much higher than Silver per ounce
    expect(gold.price).toBeGreaterThan(silver.price);

    expect(gold.changeText).toMatch(/^[+-]?\d[\d,.]*$/);
    expect(gold.percentChangeText).toMatch(/^[+-]?\d[\d,.]*%$/);
    expect(silver.changeText).toMatch(/^[+-]?\d[\d,.]*$/);
    expect(silver.percentChangeText).toMatch(/^[+-]?\d[\d,.]*%$/);
  });

  test('should render live Gold and Silver chart images and financial news headlines', async ({
    goldPriceHomePage,
  }) => {
    await goldPriceHomePage.open();

    await goldPriceHomePage.expectImageLoaded(goldPriceHomePage.goldChartImage);
    await goldPriceHomePage.expectImageLoaded(goldPriceHomePage.silverChartImage);

    const headlines = await goldPriceHomePage.getNewsHeadlines();
    expect(headlines.length).toBeGreaterThan(0);
  });
});
