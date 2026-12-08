# Automation_PlaywrightFramework

Base web UI automation test framework built with **Playwright** and **TypeScript**, structured around the **Page Object Model (POM)** pattern, with sample automated test suites for [goldprice.org](https://goldprice.org/).

## Project Structure

```text
Automation_PlaywrightFramework/
├── docs/ci-playwright.yml                     # Sample GitHub Actions CI workflow
├── src/
│   ├── config/env.ts                          # Centralized environment configuration
│   ├── fixtures/base.fixture.ts               # Custom Playwright test fixtures (POM injection)
│   ├── pages/
│   │   ├── base.page.ts                       # Reusable BasePage abstraction
│   │   └── goldprice-home.page.ts             # GoldPrice.org homepage Page Object
│   └── utils/
│       ├── logger.ts                          # Structured test logger
│       └── number-parser.ts                   # Numeric parsing & troy-ounce constants
├── tests/
│   ├── smoke/
│   │   └── homepage.spec.ts                   # Homepage branding, live tickers, charts & news
│   └── e2e/
│       ├── ticker-and-charts.spec.ts          # Currency, weight unit & chart period switching
│       └── price-tables-and-navigation.spec.ts # Price math consistency, tables & subpages
├── .env.example                               # Environment variable template
├── playwright.config.ts                       # Playwright runner & browser config
├── tsconfig.json                              # TypeScript configuration
└── package.json
```

## Sample Test Coverage (`https://goldprice.org/`)

| Suite | File | Scenarios Covered |
| --- | --- | --- |
| Smoke | `tests/smoke/homepage.spec.ts` | HTTP 200 & branding verification, live Gold & Silver spot tickers, live chart image rendering & financial news headlines |
| E2E — Widgets | `tests/e2e/ticker-and-charts.spec.ts` | Switching spot currency (`USD` -> `EUR`), recalculating unit (`oz` -> `g` by troy-ounce ratio), updating chart image (`EUR` + `30_day`) |
| E2E — Data & Navigation | `tests/e2e/price-tables-and-navigation.spec.ts` | Ounce/Gram/Kilo mathematical consistency in "Price Of Gold" table, performance & annual multi-currency tables, subpage navigation |

## Getting Started

### Prerequisites
- Node.js 20+
- npm 10+

### Installation
```bash
npm install
npx playwright install chromium
```

### Configuration
Copy `.env.example` to `.env` if you want to override defaults:
```bash
cp .env.example .env
```

### Running Tests
```bash
# Run all tests on Chromium
npm run test:chromium

# Run all tests across all configured browsers
npm test

# Run only smoke tests
npx playwright test --grep @smoke --project=chromium

# Run in headed mode
npm run test:headed

# Open Playwright UI mode
npm run test:ui

# Type-check TypeScript files
npm run typecheck

# View HTML report
npm run report
```
