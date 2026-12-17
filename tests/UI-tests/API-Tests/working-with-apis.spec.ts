import { test, expect } from '@playwright/test';
import tags from './test-data/tags.json';


test('api article creation, manual Delete article', async ({ page, request }) => {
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

  const newArticleResponse = await request.post('https://conduit-api.bondaracademy.com/api/articles/', {
    data: {
      "article": {

        "title": "Another test",
        "description": "test",
        "body": "etsetstse",
        "tagList": [
          "yes"
        ],

      }
    },
    headers: {
      Authorization: `Token ${token}`
    }
  })
  expect(newArticleResponse.status()).toEqual(201)

  await page.goto('https://conduit.bondaracademy.com/')

  await expect(page.locator('.preview-link h1').first()).toContainText('Another test')
  await page.getByText('Another test').click()
  await page.locator('.banner').getByRole('button', { name: 'Delete Article' }).click()
  await page.waitForResponse('https://conduit-api.bondaracademy.com/api/articles?limit=10&offset=0')
  await expect(page.locator('.preview-link h1').first()).not.toContainText('Another test')
})

test('api creation and deletion of articles', async ({ page, request }) => {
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

  const newArticleCreation = await request.post('https://conduit-api.bondaracademy.com/api/articles/', {
    data: {
      "article": {

        "title": "Fully API TESTED",
        "description": "API CREATED",
        "body": "yes it is",
        "tagList": [
          "API"
        ],

      }
    },
    headers: {
      Authorization: `Token ${token}`
    }
  })
  expect(newArticleCreation.status()).toEqual(201)
  const newArticleResponse = await newArticleCreation.json()
  const newArticleSlugID = await newArticleResponse.article.slug

  const articleDeletionResponse = await request.delete(`https://conduit-api.bondaracademy.com/api/articles/${newArticleSlugID}`, {
    headers: {
      Authorization: `Token ${token}`
    }
  })
  expect(articleDeletionResponse.status()).toEqual(204)
})


test('has title', async ({ page }) => {
  await page.route('*/**/api/tags', async route => {
    await route.fulfill({
      json: tags
    })

  })

  await page.route('*/**/api/articles*', async route => {
    const response = await route.fetch({
      headers: { 'accept-encoding': 'identity' },
    });
    const responseJSON = await response.json();

    responseJSON.articles[0].title = 'FAKE INTERCEPTED TITLE';
    responseJSON.articles[0].description = 'FAKE INTERCEPTED DESCRIPTION';

    await route.fulfill({ response, json: responseJSON });
  });
  await page.goto('https://conduit.bondaracademy.com/')

  // Expect a title "to contain" a substring.
  await expect(page.locator('.navbar-brand')).toHaveText(/conduit/);
  await expect(page.locator('.sidebar .tag-pill')).toContainText(['Automation', 'Playwright'])
  await expect(page.locator('.preview-link h1').first()).toContainText('FAKE INTERCEPTED TITLE')
  await expect(page.locator('.preview-link p').first()).toContainText('FAKE INTERCEPTED DESCRIPTION')
});