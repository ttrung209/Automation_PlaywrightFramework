import { Locator, Page, expect } from '@playwright/test';
import { BasePage } from './base.page';
import { parseNumericValue } from '../utils/number-parser';

export interface SpotTickerData {
  priceText: string;
  price: number;
  changeText: string;
  percentChangeText: string;
}

export interface PriceOfGoldSummary {
  perOunce: number;
  perGram: number;
  perKilo: number;
  timestamp: string;
}

export type WeightUnit = 'o' | 'g' | 'k';
export type MetalType = 'Gold' | 'Silver';

export class GoldPriceHomePage extends BasePage {
  readonly mainLogo: Locator;
  readonly siteNameHeading: Locator;
  readonly sloganHeading: Locator;

  readonly goldTicker: Locator;
  readonly silverTicker: Locator;

  readonly goldChartSection: Locator;
  readonly goldChartImage: Locator;
  readonly silverChartImage: Locator;

  readonly priceOfGoldSection: Locator;
  readonly priceOfGoldTimestamp: Locator;

  readonly goldPerformanceHeading: Locator;
  readonly silverPerformanceHeading: Locator;
  readonly annualChangeTable: Locator;

  readonly newsSectionHeading: Locator;
  readonly newsTitles: Locator;

  constructor(page: Page) {
    super(page, 'GoldPriceHomePage');

    this.mainLogo = page.locator('img[alt="main-logo"]').first();
    this.siteNameHeading = page.locator('h1.gp-sitename-infobar');
    this.sloganHeading = page.locator('h2.gp-slogan-infobar');

    this.goldTicker = page.locator('.ticker-wrapper').nth(0);
    this.silverTicker = page.locator('.ticker-wrapper').nth(1);

    this.goldChartImage = page.locator('img[alt="gold_chart"]').first();
    this.silverChartImage = page.locator('img[alt="silver_chart"]').first();
    this.goldChartSection = page
      .locator('section.current-price')
      .filter({ has: page.locator('img[alt="gold_chart"]') })
      .first();

    this.priceOfGoldSection = page.locator('#priceofgold');
    this.priceOfGoldTimestamp = page.locator('#gpxTickTab_date');

    this.goldPerformanceHeading = page.getByRole('heading', {
      name: /Gold Price Performance/i,
    });
    this.silverPerformanceHeading = page.getByRole('heading', {
      name: /Silver Price Performance/i,
    });
    this.annualChangeTable = page.locator('table.annual-table-container');

    this.newsSectionHeading = page.getByRole('heading', {
      name: /Latest Financial News Impacting Gold Prices/i,
    });
    this.newsTitles = page.locator('h3.news-title');
  }

  async open(): Promise<void> {
    await this.goto('/');
    await this.dismissOptionalConsentBanner();
    await this.waitForVisible(this.goldTicker.locator('.price-value .gpoticker-price'));
  }

  private async readTicker(ticker: Locator): Promise<SpotTickerData> {
    const priceLocator = ticker.locator('.price-value .gpoticker-price');
    const changeLocator = ticker.locator('.price-chg .gpoticker-price');
    const percentLocator = ticker.locator('.price-pc .gpoticker-price');

    await expect(priceLocator).toHaveText(/\d[\d,.]*/);

    const priceText = await this.getTrimmedText(priceLocator);
    const changeText = await this.getTrimmedText(changeLocator);
    const percentChangeText = await this.getTrimmedText(percentLocator);

    return {
      priceText,
      price: parseNumericValue(priceText),
      changeText,
      percentChangeText,
    };
  }

  async getGoldSpotTicker(): Promise<SpotTickerData> {
    return this.readTicker(this.goldTicker);
  }

  async getSilverSpotTicker(): Promise<SpotTickerData> {
    return this.readTicker(this.silverTicker);
  }

  async selectGoldTickerCurrency(currencyCode: string): Promise<void> {
    this.logger.info(`Selecting currency "${currencyCode}" on Gold spot ticker`);
    await this.goldTicker.locator('select.country').selectOption(currencyCode);
  }

  async selectGoldTickerUnit(unit: WeightUnit): Promise<void> {
    this.logger.info(`Selecting unit "${unit}" on Gold spot ticker`);
    await this.goldTicker.locator('select.kg').selectOption(unit);
  }

  async selectGoldTickerMetal(metal: MetalType): Promise<void> {
    this.logger.info(`Selecting metal "${metal}" on primary spot ticker`);
    await this.goldTicker.locator('select.gold-silver').selectOption(metal);
  }

  async selectGoldChartCurrency(currencyCode: string): Promise<void> {
    this.logger.info(`Selecting chart currency "${currencyCode}"`);
    await this.goldChartSection.locator('select.country').selectOption(currencyCode);
  }

  async selectGoldChartPeriod(periodValue: string): Promise<void> {
    this.logger.info(`Selecting chart period "${periodValue}"`);
    await this.goldChartSection.locator('select.days').selectOption(periodValue);
  }

  async getGoldChartSrc(): Promise<string> {
    return (await this.goldChartImage.getAttribute('src')) ?? '';
  }

  async expectImageLoaded(imgLocator: Locator, timeout = 15_000): Promise<void> {
    await this.waitForVisible(imgLocator, timeout);
    await expect
      .poll(
        () =>
          imgLocator.evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0
          ),
        {
          message: 'Expected chart image to finish loading with naturalWidth > 0',
          timeout,
        }
      )
      .toBe(true);
  }

  async getPriceOfGoldSummary(): Promise<PriceOfGoldSummary> {
    await this.waitForVisible(this.priceOfGoldSection);

    const ounceRow = this.priceOfGoldSection.locator('tr', {
      hasText: /Gold Price per Ounce/i,
    });
    const gramRow = this.priceOfGoldSection.locator('tr', {
      hasText: /Gold Price per Gram/i,
    });
    const kiloRow = this.priceOfGoldSection.locator('tr', {
      hasText: /Gold Price per Kilo/i,
    });

    await expect(ounceRow.locator('td').nth(1)).toHaveText(/\d[\d,.]*/);

    const perOunce = parseNumericValue(await ounceRow.locator('td').nth(1).innerText());
    const perGram = parseNumericValue(await gramRow.locator('td').nth(1).innerText());
    const perKilo = parseNumericValue(await kiloRow.locator('td').nth(1).innerText());
    const timestamp = await this.getTrimmedText(this.priceOfGoldTimestamp);

    return { perOunce, perGram, perKilo, timestamp };
  }

  async getNewsHeadlines(): Promise<string[]> {
    await this.waitForVisible(this.newsSectionHeading);
    const texts = await this.newsTitles.allInnerTexts();
    return texts.map((t) => t.trim()).filter(Boolean);
  }
}
