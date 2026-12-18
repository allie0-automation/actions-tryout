import { expect, test } from 'playwright/test'

test.beforeEach(async ({ page }) => {

    await page.goto('https://playground.bondaracademy.com')
})

test.describe('Form Layouts page', { tag: ['@smoke', '@regression'] }, () => {

    test.beforeEach(async ({ page }) => {

        await page.getByText('Forms').click()
        await page.getByText('Form Layouts').click()
    })

    test('Input Fields', async ({ page }) => {
        const usingGridEmailInput = page.locator('nb-card', { hasText: 'Using the Grid' }).getByRole('textbox', { name: 'Email' })
        await expect(usingGridEmailInput).toBeVisible()
        await usingGridEmailInput.fill('test@test.com')
        await usingGridEmailInput.clear()
        await usingGridEmailInput.pressSequentially('test2@test.com', { delay: 200 })

        //extract the value
        const inputValue = await usingGridEmailInput.inputValue()

        //assertions
        await expect(usingGridEmailInput).toHaveValue('test2@test.com')

    })

    test('Radio Buttons', async ({ page }) => {
        const usingGridForm = page.locator('nb-card', { hasText: 'Using the Grid' })
        await expect(usingGridForm).toBeVisible()
        await usingGridForm.getByLabel('Option 1').check({ force: true }) // be careful using this, only if visually hidden
        await usingGridForm.getByRole('radio', { name: 'Option 2' }).check({ force: true })

        //bad validation check
        const radioStatus = await usingGridForm.getByRole('radio', { name: 'Option 2' }).isChecked()
        expect(radioStatus).toBeTruthy()

        //good validation check
        await expect(usingGridForm.getByRole('radio', { name: 'Option 2' })).toBeChecked()
        await expect(usingGridForm.getByRole('radio', { name: 'Option 1' })).not.toBeChecked()
    })

})

test('Checkboxes', { tag: ['@regression'] }, async ({ page }) => {
    await page.getByText('Modal & Overlays').click()
    await page.getByText('Toastr').click()

    await expect(page.getByRole('checkbox', { name: 'Hide on Click' })).toBeVisible()

    await page.getByRole('checkbox', { name: 'Hide on Click' }).click({ force: true })
    await page.getByRole('checkbox', { name: 'Hide on Click' }).check({ force: true })
    await page.getByRole('checkbox', { name: 'Hide on Click' }).uncheck({ force: true })

    const allBoxes = page.getByRole('checkbox')

    for (const box of await allBoxes.all()) {

        await box.uncheck({ force: true })
        await expect(box).not.toBeChecked()
    }
    for (const box of await allBoxes.all()) {

        await box.check({ force: true })
        await expect(box).toBeChecked()
    }
})

test('Lists and Dropdowns', { tag: ['@regression'] }, async ({ page }) => {
    await page.getByText('Modal & Overlays').click()
    await page.getByText('Toastr').click()

    //standard dropdown
    await expect(page.locator('.form-group', { hasText: 'Toast type: ' })).toBeVisible()
    await page.locator('.form-group', { hasText: 'Toast type: ' }).getByRole('combobox').selectOption('info')
    await expect(page.getByRole('combobox')).toHaveValue('info')


    //custom dropdowns
    await page.locator('.form-group', { hasText: 'Position' }).locator('nb-select').click()

    //option 1
    //await page.getByRole('list').getByText('bottom-end').click()

    //option 2
    await page.locator('nb-option', { hasText: "bottom-end" }).click()   //THEM DOUBLE QUOTES ARE IMPORTANT
    await expect(page.locator('.form-group', { hasText: 'Position' }).locator('nb-select')).toHaveText('bottom-end')

    //looping through the dropdown list

    const positionDropDownField = page.locator('.form-group', { hasText: 'Position' }).locator('nb-select')
    await positionDropDownField.click()
    const allDropdownValues = await page.locator('nb-option').allTextContents()

    for (const listValue of allDropdownValues) {
        await page.locator('nb-option', { hasText: listValue }).click()
        await expect(positionDropDownField).toHaveText(listValue)
        await positionDropDownField.click()
    }
})

test('Tooltips', { tag: ['@regression'] }, async ({ page }) => {
    await page.getByText('Modal & Overlays').click()
    await page.getByText('Tooltip').click()

    await expect(page.getByRole('button', { name: 'Top' })).toBeVisible()
    // to get tooltips press f8 to pause the browser so you have a chance to see them
    await page.getByRole('button', { name: 'Top' }).hover()
    await expect(page.getByRole('tooltip')).toHaveText('This is a tooltip')

})

test('Dialogs', { tag: ['@smoke', '@regression'] }, async ({ page }) => {
    await page.getByText('Tables & Data').click()
    await page.getByText('Smart Table').click()

    page.on('dialog', dialog => {
        expect(dialog.message()).toEqual('Are you sure you want to delete?')
        dialog.accept()
    })
    await page.locator('tr', { hasText: 'mdo@gmail.com' }).locator('.nb-trash').click()
    await expect(page.locator('tr', { hasText: 'mdo@gmail.com' })).not.toBeVisible()
})

test('web tables', { tag: ['@smoke', '@regression'] }, async ({ page }) => {
    await page.getByText('Tables & Data').click()
    await page.getByText('Smart Table').click()

    //1 how to select row by visible unique text
    await expect(page.locator('nb-card-body table')).toBeVisible()
    const tableRowByEmail = page.getByRole('row', { name: 'twitter@outlook.com' })
    
    await tableRowByEmail.locator('.nb-edit').click()
    await tableRowByEmail.getByPlaceholder('Age').fill('123')
    await tableRowByEmail.locator('.nb-checkmark').click()
    expect(tableRowByEmail.locator('td').last()).toHaveText('123')

    //2 how to select row by specific column value
    const tableRowByID = page.getByRole('row').filter({ has: page.getByRole('cell').nth(1).getByText('10') })
    await tableRowByID.locator('.nb-edit').click()
    await page.locator('tbody').getByPlaceholder('E-mail').fill('test@test.com')
    await page.locator('tbody').locator('.nb-checkmark').click()
    await expect(tableRowByID.locator('td').nth(5)).toHaveText('test@test.com')

    //3 looping through rows

    const ages = ["20", "30", "40", "200"]

    for (let age of ages) {
        await page.getByPlaceholder('Age').fill(age)

        if (age == "200") {
            await expect(page.locator('tbody')).toContainText('No data found')
        } else {
            await expect(page.locator('tbody tr').first().locator('td').last()).toHaveText(age)
            const allTableRows = await page.locator('tbody tr').all()
            for (let row of allTableRows) {
                await expect(row.locator('td').last()).toHaveText(age)
            }
        }
    }


})

test('Datepicker for hardcoded dates', async ({ page }) => {

    //hardcoding dates not realistic but gets the point across
    await page.getByText('Forms').click()
    await page.getByText('Datepicker').click()

    await expect(page.getByPlaceholder('Form Picker')).toBeVisible()

    const calendarInputField = page.getByPlaceholder('Form Picker')
    await calendarInputField.click()
    await page.locator('.day-cell:not(.bounding-month)').getByText('15').click()
    await calendarInputField.click()
    await page.locator('.day-cell:not(.bounding-month)').getByText('2', { exact: true }).click()
    //await expect(calendarInputField).toHaveValue('Nov 2, 2026')
})

test('Datepicker for dynamic dates', { tag: ['@smoke'] }, async ({ page }) => {

    //dynamically getting date
    await page.getByText('Forms').click()
    await page.getByText('Datepicker').click()

    await expect(page.getByPlaceholder('Form Picker')).toBeVisible()

    const calendarInputField = page.getByPlaceholder('Form Picker')
    await calendarInputField.click()

    const date = new Date()
    date.setDate(date.getDate())

    const expectedDay = date.getDate().toString()
    const expectedMonth = date.toLocaleString('En-US', { month: 'short' })
    const expectedYear = date.getFullYear()
    const expectedDate = `${expectedMonth} ${expectedDay}, ${expectedYear}`
    await page.locator('.day-cell:not(.bounding-month)').getByText(expectedDay).click()
    await expect(calendarInputField).toHaveValue(expectedDate)


})

test('Datepicker for future months', { tag: ['@regression'] }, async ({ page }) => {

    await page.getByText('Forms').click()
    await page.getByText('Datepicker').click()

    await expect(page.getByPlaceholder('Form Picker')).toBeVisible()

    const calendarInputField = page.getByPlaceholder('Form Picker')
    await calendarInputField.click()

    //picking dates in not current month
    const date = new Date()
    date.setDate(date.getDate() + 300)

    await calendarInputField.click()

    const expectedDay = date.getDate().toString()
    const expectedMonth = date.toLocaleString('En-US', { month: 'short' })
    const expectedMonthLong = date.toLocaleString('En-US', { month: 'long' })
    const expectedYear = date.getFullYear()
    const expectedDate = `${expectedMonth} ${expectedDay}, ${expectedYear}`

    let currentMonthAndYear = await page.locator('nb-calendar-view-mode').textContent()
    const expectedMonthandYear = `${expectedMonthLong} ${expectedYear}`

    while (!currentMonthAndYear?.includes(expectedMonthandYear)) {
        await page.locator('.next-month').click()
        currentMonthAndYear = await page.locator('nb-calendar-view-mode').textContent()
    }
    await page.locator('.day-cell:not(.bounding-month)').getByText(expectedDay, { exact: true }).click()
    await expect(calendarInputField).toHaveValue(expectedDate)
})

test('Sliders', { tag: ['@regression'] }, async ({ page }) => {

    //1 setting the attribute values

    const tempGuage = page.locator('[tabtitle="Temperature"] ngx-temperature-dragger circle')
    await tempGuage.evaluate(element => {
        element.setAttribute('cx', '232.630')
        element.setAttribute('cy', '232.630')
    })
    await tempGuage.click()


    //using mouse movement

    const tempBox = page.locator('[tabtitle="Temperature"] ngx-temperature-dragger')
    await expect(tempBox).toBeVisible()
    await tempBox.scrollIntoViewIfNeeded()

    const box = await tempBox.boundingBox()
    const x = box?.x + box?.width / 2
    const y = box?.y + box?.height / 2

    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(x + 100, y)
    await page.mouse.move(x + 100, y + 100)
    await page.mouse.up()
    await expect(tempBox).toContainText('30')
})

test('iframes', { tag: ['@smoke'] }, async ({ page }) => {

    await page.getByText('Modal & Overlays').click()
    await page.getByText('Dialog').click()

    const frame = page.frameLocator('[data-cy="esc-close-iframe"]')

    await frame.getByRole('button', { name: 'Open Dialog with esc close' }).click()

})

test('dragndrop', { tag: ['@smoke'] }, async ({ page }) => {

    await page.getByText('Extra Components').click()
    await page.getByText('Drag & Drop').click()

    //option 1
    await expect(page.getByText('Clean my room')).toBeVisible()
    await page.getByText('Clean my room').dragTo(page.locator('#drop-list'))


    //option 2

    await page.getByText('Get groceries').hover()
    await page.mouse.down()
    await page.locator('#drop-list').hover()
    await page.mouse.up()

    await expect(page.locator('#drop-list')).toContainText('Clean my room')
    await expect(page.locator('#drop-list')).toContainText('Get groceries')
})