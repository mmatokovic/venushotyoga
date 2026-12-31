const { test, expect } = require('@playwright/test');
const { readFileSync } = require('node:fs');
const { parse } = require('yaml');

// Tests never send data to Netlify, Google, booking providers, or CMS services.
test.beforeEach(async ({ page }) => {
  await page.route('**/*', route => {
    if (!route.request().url().startsWith('http://127.0.0.1:4180/')) return route.abort();
    if (route.request().method() !== 'GET') return route.abort();
    return route.continue();
  });
});

for (const [locale, paths] of Object.entries({
  'hr-HR': ['/', '/o-nama/', '/hot-yoga/', '/cijenik/', '/kontakt/', '/faq/', '/posts/'],
  'en-US': ['/en/', '/en/about/', '/en/hot-yoga/', '/en/pricing/', '/en/contact/', '/en/faq/'],
})) {
  test(`${locale} pages render and have one primary heading`, async ({ page }) => {
    for (const path of paths) {
      const response = await page.goto(path);
      expect(response.status(), path).toBe(200);
      expect(response.headers()["content-security-policy"]).toContain("object-src 'none'");
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(page.locator('main')).toBeVisible();
      await expect(page.locator('main h1')).toHaveCount(1);
      await expect(page.locator('header a[href] img').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(await page.evaluate(() => innerWidth + 1));
    }
  });
}

test('language switcher and navigation work', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.locator('header a[hreflang="en-US"]').click();
  await expect(page).toHaveURL(/\/en\/$/);
  if (testInfo.project.name === 'mobile') {
    const opener = page.locator('header button[aria-controls="mobile-menu"]').first();
    await opener.click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await expect(opener).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).toBeHidden();
    await opener.click();
    await page.locator('#mobile-menu a[href="/en/contact/"]').click();
  } else {
    await page.locator('header > nav a[href="/en/contact/"]').click();
  }
  await expect(page).toHaveURL(/\/en\/contact\/$/);
  await page.locator('header a[hreflang="hr-HR"]').click();
  await expect(page).toHaveURL(/\/kontakt\/$/);
});

test('contact and newsletter form contracts, with isolated mocked submission', async ({ page }) => {
  await page.goto('/en/contact/');
  const contact = page.locator('form[name="contact"]');
  const newsletter = page.locator('form[name="newsletter"]');
  for (const [form, name] of [[contact, 'contact'], [newsletter, 'newsletter']]) {
    await expect(form).toHaveAttribute('data-netlify', 'true');
    await expect(form).toHaveAttribute('netlify-honeypot', 'bot-field');
    await expect(form.locator('input[name="form-name"]')).toHaveValue(name);
    await expect(form.locator('[name="bot-field"]')).toBeHidden();
  }
  await contact.locator('[name="name"]').fill('Local test');
  await contact.locator('[name="email"]').fill('test@example.invalid');
  await contact.locator('[name="message"]').fill('Local test only');
  let requests = 0;
  await page.route('http://127.0.0.1:4180/', async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    requests += 1;
    expect(route.request().postData()).toContain('form-name=contact');
    await route.fulfill({ status: requests === 1 ? 500 : 200, body: '' });
  });
  await contact.locator('[type="submit"]').click();
  await expect(contact.locator('[data-form-error]')).toBeVisible();
  await contact.locator('[type="submit"]').click();
  await expect(contact.locator('[data-form-success]')).toBeVisible();
  await expect(contact.locator('[name="email"]')).toHaveValue('');
  expect(requests).toBe(2);
});

test('Decap CMS static configuration keeps bilingual collections and noindex', async ({ request }) => {
  const config = parse(readFileSync('public/admin/config.yml', 'utf8'));
  expect(config.backend.name).toBe('git-gateway');
  expect(config.backend.branch).toBe('main');
  const files = config.collections.flatMap(collection => collection.files ?? []);
  expect(files.some(item => item.file.startsWith('content/hr/'))).toBeTruthy();
  expect(files.some(item => item.file.startsWith('content/en/'))).toBeTruthy();
  for (const item of files) expect(() => readFileSync(item.file)).not.toThrow();
  const response = await request.get('/admin/');
  expect(response.status()).toBe(200);
  expect(await response.text()).toContain('content="noindex"');
});
