import { test, expect } from '@playwright/test';
import path from 'path';

const fileUrl = `file://${path.resolve('index.html')}`;

test('should add an alarm and verify cache sync', async ({ page }) => {
  await page.goto(fileUrl);

  // Add an alarm
  await page.fill('#timeInput', '12:34:56');
  await page.click('#add_alarm');

  // Check if it appears in the list
  const alarmItem = page.locator('.list li', { hasText: '12 : 34 : 56 PM' });
  await expect(alarmItem).toBeVisible();

  // Verify it's in localStorage
  const localStorageValue = await page.evaluate(() => localStorage.getItem('12:34:56'));
  expect(localStorageValue).not.toBeNull();

  // Verify alarmsCache sync (via internal state check if possible, or just behavior)
  // We can check if it triggers by waiting for the time, but that's slow.
  // Instead, let's check toggle and delete which rely on the cache now.
});

test('should toggle an alarm', async ({ page }) => {
  await page.goto(fileUrl);

  // Add an alarm
  await page.fill('#timeInput', '10:00:00');
  await page.click('#add_alarm');

  const alarmItem = page.locator('.list li', { hasText: '10 : 00 : 00 AM' });
  const bellFill = alarmItem.locator('.bi-bell-fill');
  const bellSlash = alarmItem.locator('.bi-bell-slash-fill');

  // Initial state: bell-fill visible, bell-slash hidden (off class)
  await expect(bellFill).not.toHaveClass(/off/);
  await expect(bellSlash).toHaveClass(/off/);

  // Toggle
  await bellFill.click();

  // New state: bell-fill hidden, bell-slash visible
  await expect(bellFill).toHaveClass(/off/);
  await expect(bellSlash).not.toHaveClass(/off/);

  // Verify localStorage update
  const task = await page.evaluate(() => JSON.parse(localStorage.getItem('10:00:00')));
  expect(task.completed).toBe(true);
});

test('should delete an alarm', async ({ page }) => {
  await page.goto(fileUrl);

  // Add an alarm
  await page.fill('#timeInput', '11:11:11');
  await page.click('#add_alarm');

  const alarmItem = page.locator('.list li', { hasText: '11 : 11 : 11 AM' });
  await expect(alarmItem).toBeVisible();

  // Delete
  await alarmItem.locator('.delete').click();

  // Verify it's gone from UI
  await expect(alarmItem).not.toBeVisible();

  // Verify it's gone from localStorage
  const localStorageValue = await page.evaluate(() => localStorage.getItem('11:11:11'));
  expect(localStorageValue).toBeNull();
});

test('should trigger alarm matching cached time', async ({ page }) => {
    // This is a bit tricky since we can't easily change system time in Playwright easily without mocking Date
    // Let's mock Date to a specific time and see if the alarm triggers.

    await page.addInitScript(() => {
        const MockDate = class extends Date {
            constructor() {
                super('2023-01-01T12:00:00');
            }
            getHours() { return 12; }
            getMinutes() { return 0; }
            getSeconds() { return 0; }
        };
        // @ts-ignore
        window.Date = MockDate;
    });

    await page.goto(fileUrl);

    // Add alarm for 12:00:00
    await page.fill('#timeInput', '12:00:00');
    await page.click('#add_alarm');

    // Wait for the next interval (1s)
    const notify = page.locator('.alarm_on_off');
    await expect(notify).not.toHaveClass(/off/);
    await expect(notify).toContainText('Its 12 : 0 : 0 PM');
});
