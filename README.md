# Puls E2E Screenshot Tests

Standalone Playwright tests for the Puls district platform frontend.
Captures screenshots for user and admin roles across 11 authenticated pages and 3 public pages.

## Setup

```bash
npm install
npx playwright install chromium
```

## Run

```bash
npm test                    # all tests (default baseURL: http://localhost:3051)
npm run test:ui             # interactive UI mode
npm run test:report         # view HTML report
```
