import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 375, height: 800 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.clock.install({ time: new Date('2026-01-05T07:00:00') });
await page.goto(new URL('../index.html', import.meta.url).href);
const text = sel => page.locator(sel).textContent();

// List: defaults, add, reload, delete
assert.equal(await page.locator('#stepsList li').count(), 6);
assert.equal(await text('#totalDurationDisplay'), '31 dk');
await page.fill('#newStepTitle', '<b>Not</b> yaz');
await page.click('#addStepForm button[type=submit]');
await page.reload();
assert.equal(await page.locator('#stepsList li').count(), 7);
assert.match(await text('#stepsList li:last-child'), /<b>Not<\/b> yaz/);
await page.click('#stepsList li:last-child button[title=Sil]');
assert.equal(await page.locator('#stepsList li').count(), 6);

// Timer follows the clock, even after the browser was asleep
await page.click('#startRoutineBtn');
await page.clock.fastForward(60000);
assert.equal(await text('#timerText'), '01:00');
await page.click('#pauseResumeBtn');
await page.clock.fastForward(30000);
assert.equal(await text('#timerText'), '01:00');
await page.click('#pauseResumeBtn');
await page.clock.fastForward(70000);
assert.equal(await text('#timerText'), '+00:10');
assert.equal(await text('#timerStatusText'), 'Süre aşıldı');
await page.click('button[title="1 dakika ekle"]');
assert.equal(await text('#timerText'), '00:50');
assert.equal(await text('#timerStatusText'), 'Devam ediyor');

// Finish every step
for (let i = 0; i < 6; i++) await page.getByRole('button', { name: 'Bitti ✓' }).click();
assert.ok(await page.locator('#completeView').isVisible());
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
assert.deepEqual(errors, []);
await browser.close();
console.log('All checks passed');
