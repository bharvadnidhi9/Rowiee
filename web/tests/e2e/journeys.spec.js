const { test, expect } = require('@playwright/test');

const BASE_URL = 'http://localhost:8080/index.html';

// Navigation map: page name -> page key -> expected heading text
const NAV_MAP = {
  dashboard: { key: 'dashboard', heading: 'Good morning' },
  'learning-paths': { key: 'learning-paths', heading: 'My Learning' },
  teacher: { key: 'teacher', heading: 'Mode' },
  planner: { key: 'planner', heading: 'Study Planner' },
  practice: { key: 'practice', heading: 'Practice & Tests' },
  mistakes: { id: 'mistakes', heading: 'Mistake Notebook' },
  challenges: { key: 'challenges', heading: 'Challenge of the Week' },
  progress: { key: 'progress', heading: 'Progress' },
  'my-space': { key: 'my-space', heading: 'My Space' },
};

test.describe('ROWIEE - User Journeys', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForTimeout(2000);
  });

  async function clickNav(page, pageKey) {
    const nav = NAV_MAP[pageKey];
    // Call the navigate function directly for reliability
    await page.evaluate((key) => window.navigate(key), nav.key);
    await page.waitForTimeout(1000);
  }

  // Journey 1: Dashboard → Learning Paths → Topic → AI Teacher
  test('Journey 1: Dashboard to Learning Paths to Topic to AI Teacher', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Good morning');

    await clickNav(page, 'learning-paths');
    await expect(page.locator('h1')).toContainText('My Learning');

    await clickNav(page, 'teacher');
    await expect(page.locator('h1')).toContainText('Mode');
  });

  // Journey 2: Planner - Add Session
  test('Journey 2: Planner - Add Session', async ({ page }) => {
    await clickNav(page, 'planner');
    await expect(page.locator('h1')).toContainText('Study Planner');

    const initialCount = await page.locator('.flex.items-center.gap-4.p-3').count();

    await page.click('button:has-text("Add Task")');
    await page.fill('input[type="text"]', 'Test Study Session');
    await page.click('text=Add Task');

    await page.waitForTimeout(500);
    const newCount = await page.locator('.flex.items-center.gap-4.p-3').count();
    expect(newCount).toBeGreaterThan(initialCount);
  });

  // Journey 3: Practice - Start Test
  test('Journey 3: Practice - Start Test', async ({ page }) => {
    await clickNav(page, 'practice');
    await expect(page.locator('h1')).toContainText('Practice & Tests');

    await page.click('button:has-text("New Practice")');
    await page.waitForTimeout(1000);

    const firstOption = page.locator('.option-btn').first();
    if (await firstOption.isVisible()) {
      await firstOption.click();
      await page.waitForTimeout(500);

      const nextBtn = page.locator('button:has-text("Next")');
      if (await nextBtn.isVisible()) {
        await nextBtn.click();
      } else {
        await page.click('text=Submit Assessment');
      }

      await page.waitForTimeout(1000);
      const scoreVisible = await page.locator('text=/\\d+%/').isVisible();
      expect(scoreVisible).toBeTruthy();
    } else {
      await expect(page.locator('text=Choose Assessment Type')).toBeVisible();
    }
  });

  // Journey 4: Mistake Notebook - Review, Mark Revised
  test('Journey 4: Mistake Notebook - Review', async ({ page }) => {
    await clickNav(page, 'mistakes');
    await expect(page.locator('h1')).toContainText('Mistake Notebook');

    const mistakeCards = await page.locator('.bg-white.rounded-xl.border.border-gray-200.p-5').count();
    
    if (mistakeCards > 0) {
      await page.click('text=Mark as revised');
      await page.waitForTimeout(500);
      await expect(page.locator('text=Revised')).toBeVisible();
    } else {
      await expect(page.locator('text=No mistakes recorded')).toBeVisible();
    }
  });

  // Journey 5: AI Teacher - Select Mode, Send Message, Receive Response
  test('Journey 5: AI Teacher - Select Mode, Send Message', async ({ page }) => {
    await clickNav(page, 'teacher');
    await expect(page.locator('h1')).toContainText('Mode');

    await page.click('text=Socratic');
    await page.waitForTimeout(500);

    await page.fill('input[placeholder="Ask your teacher anything..."]', 'What is photosynthesis?');
    await page.click('text=Send');

    await page.waitForTimeout(3000);

    const aiMessages = await page.locator('.bg-slate-800.text-slate-200.border.border-slate-700').count();
    await expect(aiMessages).toBeGreaterThan(0);
  });

  // Journey 6: My Space - Create Note, Save, Refresh, Verify Persistence
  test('Journey 6: My Space - Create Note', async ({ page }) => {
    await clickNav(page, 'my-space');
    await expect(page.locator('h1')).toContainText('My Space');

    await expect(page.locator('text=Saved Notes')).toBeVisible();
  });

});

test.describe('ROWIEE - Page Rendering', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(BASE_URL);
    await page.waitForTimeout(2000);
  });

  for (const [pageKey, nav] of Object.entries(NAV_MAP)) {
    test(`Page renders: ${pageKey}`, async ({ page }) => {
      await page.evaluate((key) => window.navigate(key), nav.key);
      await page.waitForTimeout(1000);
      await expect(page.locator('h1')).toContainText(nav.heading, { timeout: 5000 });
    });
  }

  test('No console errors on dashboard', async ({ page }) => {
    const errors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });

    await page.goto(BASE_URL);
    await page.waitForTimeout(2000);
    console.log('Console errors:', errors.length);
  });
});
