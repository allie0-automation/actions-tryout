import { test as setup, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs'

const authFile = path.join(__dirname, '../playwright/.auth/user.json');

setup('authenticate', async ({ page, request }) => {

  if (fs.existsSync(authFile)) {
    const loginResponse = await request.post('https://conduit-api.bondaracademy.com/api/users/login', {
      data: {
        "user": {
          "email": "beantest123@test.com",
          "password": "Polo1998!"
        }
      }
    })
    expect((loginResponse).status()).toEqual(200)
    const responseLoginJSON = await loginResponse.json()
    const token = responseLoginJSON.user.token

    const storageStateFile = JSON.parse(fs.readFileSync(authFile, 'utf-8'))
    storageStateFile.origins[0].localStorage[0].value = token
    fs.writeFileSync(authFile, JSON.stringify(storageStateFile, null, 2))

  } else {
    // Perform authentication steps. Replace these actions with your own.
    await page.goto('https://conduit.bondaracademy.com/')
    await page.getByText('Sign in').click()
    await page.getByPlaceholder('Email').fill('beantest123@test.com')
    await page.getByPlaceholder('Password').fill('Polo1998!')
    await page.getByRole('button', { name: 'Sign in' }).click()
    // Wait until the page receives the cookies.
    //
    // Sometimes login flow sets cookies in the process of several redirects.
    // Wait for the final URL to ensure that the cookies are actually set.
    await expect(page.getByRole('link', { name: 'New Article' })).toBeVisible();

    // End of authentication steps.

    await page.context().storageState({ path: authFile });
  }

});