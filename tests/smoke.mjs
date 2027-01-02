import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });
const page = await browser.newPage({ viewport: { width: 375, height: 800 }, locale: 'tr-TR' });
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

// Edit a step and type an emoji that is not in the quick picks
await page.click('#stepsList li:first-child button[title=Düzenle]');
await page.fill('#editEmoji', '🥝');
await page.fill('#editTitle', 'Kivi ye');
await page.fill('#editDuration', '4');
await page.click('#stepsList button[type=submit]');
await page.reload();
assert.match(await text('#stepsList li:first-child'), /🥝\s+Kivi ye\s+4 dakika/);
assert.equal(await text('#totalDurationDisplay'), '33 dk');
await page.fill('#newStepEmoji', 'abc');
assert.equal(await page.inputValue('#newStepEmoji'), '✨');
await page.click('text=Varsayılana Dön');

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

// Languages: default titles are translated, own titles stay, choice is kept
await page.selectOption('#langSelect', 'de');
assert.equal(await text('#timerStatusText'), 'Läuft');
assert.equal(await text('#activeStepTitle'), 'Ein Glas Wasser trinken');
await page.selectOption('#langSelect', 'en');
await page.reload();
assert.match(await text('#stepsList li:nth-child(3)'), /Make the bed/);
const keys = await page.evaluate(() => Object.values(I18N).map(l => Object.keys(l).join()));
assert.equal(new Set(keys).size, 1);
await page.selectOption('#langSelect', 'tr');
await page.click('#startRoutineBtn');

// Done plays four notes and celebrates, skip moves on quietly
await page.evaluate(() => {
  window.notes = [];
  const play = Tone.PolySynth.prototype.triggerAttackRelease;
  Tone.PolySynth.prototype.triggerAttackRelease = function (...args) { notes.push(args[0]); return play.apply(this, args); };
});
await page.getByRole('button', { name: 'Bitti ✓' }).click();
assert.ok(await page.locator('#cheer').isVisible());
await page.waitForFunction(() => notes.length === 4);
await page.clock.fastForward(1200);
assert.ok(!(await page.locator('#cheer').isVisible()));
await page.getByRole('button', { name: 'Atla' }).click();
assert.match(await text('#stepCounterBadge'), /3 \/ 6/);
assert.ok(!(await page.locator('#cheer').isVisible()));
assert.equal(await page.evaluate(() => notes.length), 4);

// Back returns to the previous step with its full time
await page.getByRole('button', { name: 'Önceki adım' }).click();
assert.match(await text('#stepCounterBadge'), /2 \/ 6/);
assert.equal(await text('#timerText'), '01:00');
await page.getByRole('button', { name: 'Önceki adım' }).click();
assert.ok(await page.locator('#backBtn').isDisabled());
await page.getByRole('button', { name: 'Atla' }).click();
await page.getByRole('button', { name: 'Atla' }).click();

// Finish every step
for (let i = 0; i < 4; i++) await page.getByRole('button', { name: 'Bitti ✓' }).click();
assert.ok(await page.locator('#completeView').isVisible());
await page.click('#completeView button');

// Routines: add, fill, switch, rename, delete
await page.getByRole('button', { name: '+ Yeni rutin' }).click();
await page.fill('#routineName', 'Akşam');
await page.click('#routineForm button[type=submit]');
assert.ok(await page.locator('#startRoutineBtn').isDisabled());
await page.fill('#newStepTitle', 'Kitap oku');
await page.click('#addStepForm button[type=submit]');
await page.reload();
assert.equal(await text('#routineTitle'), 'Akşam');
assert.equal(await page.locator('#stepsList li').count(), 1);
await page.getByRole('button', { name: 'Sabah Akışım' }).click();
assert.equal(await page.locator('#stepsList li').count(), 6);
await page.getByRole('button', { name: 'Akşam' }).click();
await page.click('button[title="Rutini düzenle"]');
await page.fill('#routineName', 'Gece');
await page.click('#routineForm button[type=submit]');
assert.equal(await text('#routineTitle'), 'Gece');
await page.click('button[title="Rutini düzenle"]');
await page.click('#deleteRoutineBtn');
await page.click('#deleteRoutineBtn');
assert.equal(await text('#routineTitle'), 'Sabah Akışım');

// Night mode is kept after a reload
const bodyColor = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
const day = await bodyColor();
await page.click('#themeToggleBtn');
const night = await bodyColor();
assert.notEqual(night, day);
await page.reload();
assert.equal(await bodyColor(), night);
await page.click('#themeToggleBtn');
assert.equal(await bodyColor(), day);

// Steps saved by the version with one routine are kept
await page.evaluate(() => {
  localStorage.removeItem('sabah_akisim_routines');
  localStorage.setItem('sabah_akisim_steps', JSON.stringify([{ id: '9', emoji: '🥝', title: 'Eski adım', duration: 3 }]));
});
await page.reload();
assert.match(await text('#stepsList'), /Eski adım/);
assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
assert.deepEqual(errors, []);
await browser.close();
console.log('All checks passed');
