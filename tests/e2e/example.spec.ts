import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
    await page.goto('/login');

    // improved check for title
    // Expect a title "to contain" a substring.
    await expect(page).toHaveTitle(/PerEx|Login|Sign In/i);
});

test('redirects to login if not authenticated', async ({ page }) => {
    await page.goto('/');
    // Should redirect to /login
    await expect(page).toHaveURL(/\/login/);
    // Expect to see some login form elements
    // Assuming there is an input field for email
    await expect(page.locator('input[type="email"]')).toBeVisible();
});
