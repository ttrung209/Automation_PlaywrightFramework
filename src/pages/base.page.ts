import { Locator, Page, expect } from '@playwright/test';
import { Logger } from '../utils/logger';

export abstract class BasePage {
  protected readonly page: Page;
  protected readonly logger: Logger;

  constructor(page: Page, pageName: string) {
    this.page = page;
    this.logger = new Logger(pageName);
  }

  async goto(path = '/'): Promise<void> {
    this.logger.info(`Navigating to ${path}`);
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async waitForVisible(locator: Locator, timeout?: number): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
  }

  async safeClick(locator: Locator): Promise<void> {
    await this.waitForVisible(locator);
    await locator.click();
  }

  async getTrimmedText(locator: Locator): Promise<string> {
    await this.waitForVisible(locator);
    const text = await locator.innerText();
    return text.trim();
  }

  async assertUrlContains(expectedSubstring: string): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(expectedSubstring, 'i'));
  }

  async dismissOptionalConsentBanner(): Promise<void> {
    const consentSelectors = [
      'button:has-text("Accept")',
      'button:has-text("Agree")',
      'button:has-text("Consent")',
      'button:has-text("Got it")',
      'button[aria-label="Consent"]',
    ];

    for (const selector of consentSelectors) {
      const btn = this.page.locator(selector).first();
      if (await btn.isVisible({ timeout: 1_500 }).catch(() => false)) {
        this.logger.info(`Dismissing consent banner via ${selector}`);
        await btn.click().catch(() => undefined);
        return;
      }
    }
  }
}
