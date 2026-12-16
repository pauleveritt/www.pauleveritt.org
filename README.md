# www.pauleveritt.org
My website and blog

## Layout checks

After `npm ci`, install Playwright’s Chromium once with
`npx playwright install --only-shell chromium`. Run `npm run test:layout` to
check the site at narrow mobile and wide desktop sizes. Playwright starts the
Eleventy development server and keeps failure traces in `.cache/playwright`.
