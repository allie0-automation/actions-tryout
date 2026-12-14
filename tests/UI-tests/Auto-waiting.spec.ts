import { test, expect } from '@playwright/test';


test.beforeEach(async ({ page }) => {

    await page.goto('https://playground.bondaracademy.com')
    await page.getByText('Modal & Overlays').click()
    await page.getByText('Dialog').click()
})

// test('Auto-waiting', async ({ page }) => {
//     const dialogWithDelayForm = page.locator('nb-card', { hasText: 'Open Dialog with Delay' })
//     await dialogWithDelayForm.getByRole('button', { name: '3 seconds' }).click()

//     const dialogContainer = page.locator('nb-dialog-container')

//     const dialogHeaderText = await dialogContainer.locator('nb-card-header').allTextContents()

//     await expect(dialogHeaderText).toContain('Friendly reminder')
//     await dialogContainer.getByRole('button', { name: 'Ok' }).click()

// })

test('Alternative waiting', { tag: ['@smoke'] }, async ({ page }) => {
    const dialogWithDelayForm = page.locator('nb-card', { hasText: 'Open Dialog with Delay' })
    await dialogWithDelayForm.getByRole('button', { name: '3 seconds' }).click()
    const dialogContainer = page.locator('nb-dialog-container')

    //wait for the element
    //   await dialogContainer.waitFor()
    //await page.waitForSelector('nb-dialog-container')

    //wait for API response
    //  await page.waitForResponse('**/delay/*')

    //wait for load state (NOT RECOMMENDED)
    /// await page.waitForLoadState('networkidle')

    //hardcoded wait (NEVER EVER USE IT. JUST NEVER)
    //  await page.waitForTimeout(3500)



    //   const dialogHeaderText = await dialogContainer.locator('nb-card-header').allTextContents()
    //    expect(dialogHeaderText).toContain('Friendly reminder')

    await expect(dialogContainer.locator('nb-card-header')).toHaveText('Friendly reminder')

})