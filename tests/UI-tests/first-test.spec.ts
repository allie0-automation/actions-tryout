import { expect, test } from 'playwright/test'

test.beforeEach(async ({ page }) => {
    await page.goto('https://playground.bondaracademy.com/')
    await page.getByText('Forms').click()
    await page.getByText('Form Layouts').click()
})


test('second-test', async ({ page }) => {

    await page.getByText('Datepicker').click()

})

test('Locator Syntax Rules', async({page}) => {
//find by tag
    page.locator('input')

//find by id
    page.locator('#inputEmail1')

//find by classvalue
    page.locator('.shape-rectangle')

//find by any attribute
    page.locator('[placeholder="Email"]')

//find by full class value
    page.locator('[class= long ass copy paste]')

//find by several selector
    page.locator('input[placeholder="Email"][nbinput]')

//find by Xpath (NOT RECOMMENDED)
    page.locator('//*[@id="inputEmail1"')

//find by partial text match
    page.locator(':text("Using")')

//find by exact text match
    page.locator(':text-is("Using the Grid")')
})

test('User Visible Locators', async ({page}) =>{

    await page.getByRole('button', {name: 'Sign in'}).first().click()
    await page.getByRole('textbox', {name: 'email'}).first().fill('lmao')

    await page.getByLabel('Email').first().fill('lmao')
    await page.getByPlaceholder('Jane Doe').fill('Hello!')
    await page.getByText('Inline Form')
    await page.getByTestId('inputEmail1').fill('test@test.com')
    await page.getByTitle('IoT Dashboard').click()
})

test('Locating child elements', async({page}) =>{
    await page.locator('nb-card').locator('nb-radio-group').locator(':text-is("Option1")')
    await page.locator('nb-card nb-radio-group :text-is("Option2")')
    await page.locator('nb-card').getByRole('button', {name: 'Sign in'}).first().click()
    await page.locator('nb-card').nth(3).getByRole('button').click()  //not recommended
})

test ('Using Parent Elements', async ({page}) =>{
    await page.locator('nb-card', {hasText: 'Using the Grid'}).getByRole('button').click()
    await page.locator('nb-card', {has: page.locator('#inputEmail1')}).getByRole('button').click()

    await page.locator('nb-card').filter({hasText: 'Using the Grid'}).getByRole('button').click()

    await page.locator('nb-card')
        .filter({has: page.locator('nb-checkbox')})
        .filter({hasText: 'Sign In'})
        .getByLabel('Email')
        .fill('EmailFRFR')

})

test ('Reusing locators', async ({page}) =>{

    //bad
    await page.locator('nb-card', {hasText: 'Basic Form'}).getByLabel('Email').fill('email@email.com')
    await page.locator('nb-card', {hasText: 'Basic Form'}).getByLabel('Password').fill('Something')
    await page.locator('nb-card', {hasText: 'Basic Form'}).locator('nb-checkbox').click()
    await page.locator('nb-card', {hasText: 'Basic Form'}).getByRole('button').click()

    //good
    const horizontalFormSection = page.locator('nb-card', {hasText: 'Horizontal Form'})

    await horizontalFormSection.getByLabel('Email').fill('email@email.com')
    await horizontalFormSection.getByLabel('Password').fill('Something')
    await horizontalFormSection.locator('nb-checkbox').click()
    await horizontalFormSection.getByRole('button').click()

})

test ('Extracting Values', async ({page})=>{
    //extracting text
    const basicFormSection = page.locator('nb-card', {hasText: 'Basic Form'})
    const submitButtonText = await basicFormSection.getByRole('button').textContent()

    console.log(submitButtonText)
    expect(submitButtonText).toEqual('Submit')

    //extract multiple text values
    const allRadioButton = await page.locator('nb-radio').allTextContents()
    console.log(allRadioButton)
    expect (allRadioButton).toContain('Option 1')

    //extract input field values
    const emailField = basicFormSection.getByRole('textbox', {name: 'Email'})
    await emailField.fill('Email@email.com')
    const emailFieldValue = await emailField.inputValue()
    console.log(emailFieldValue)

    //extract attribute value
    const emailPlaceholder = await emailField.getAttribute('placeholder')
    console.log(emailPlaceholder)
})

test ('Assertions', async ({page}) =>{

    //generic assertions
    const value = 5

    expect(value).toEqual(5)

    const basicFormSectionButton = page.locator('nb-card', {hasText: 'Basic Form'}).getByRole('button')
    const submitButtonText = await basicFormSectionButton.textContent()
    expect(submitButtonText).toEqual("Submit")

    //Locator assertions
    await expect(basicFormSectionButton).toHaveText("Submit")

    //Soft assertion - continues test steps even if one fails
    await expect.soft(basicFormSectionButton).toHaveText("Submit")
})

test('Generated test', async ({page})=>{


})