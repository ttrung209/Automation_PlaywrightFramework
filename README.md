# Automation_PlaywrightFramework

Base web UI automation test framework built with **Playwright** and **TypeScript**, structured around the **Page Object Model (POM)** pattern.

## Project Structure

```text
Automation_PlaywrightFramework/
├── docs/ci-playwright.yml            # Sample GitHub Actions CI workflow
├── src/
│   ├── config/env.ts                 # Centralized environment configuration
│   ├── fixtures/base.fixture.ts      # Custom Playwright test fixtures
│   ├── pages/base.page.ts            # Reusable BasePage abstraction
│   └── utils/logger.ts               # Structured test logger
├── tests/                            # Automated test suites
├── .env.example                      # Environment variable template
├── playwright.config.ts              # Playwright runner & browser config
├── tsconfig.json                     # TypeScript configuration
└── package.json
```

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
# Run all tests (all configured browsers)
npm test

# Run tests on Chromium
npm run test:chromium

# Run in headed mode
npm run test:headed

# Open Playwright UI mode
npm run test:ui

# Type-check TypeScript files
npm run typecheck

# View HTML report
npm run report
```
