import { test } from '@playwright/test';
import { PageManager } from '../../page-objects/page-manager';


test.beforeEach(async ({ page }) => {

    await page.goto('https://playground.bondaracademy.com/')

})

test('Navigate to form layouts page', { tag: ['@smoke','@regression'] }, async ({ page }) => {

    const pom = new PageManager(page)
    await pom.navigateTo.datePickerPage()
    await pom.navigateTo.smartTablePage()
    await pom.navigateTo.tooltipPage()
    await pom.navigateTo.ToasterPage()
    await pom.navigateTo.formLayoutsPage()

})

test('Submit form with paremetized methods', { tag: ['@smoke','@regression'] }, async ({ page }) => {

    const pom = new PageManager(page)

    await pom.navigateTo.formLayoutsPage()
    await pom.formPage.submitUsingTheGridForm('bean@bean.com', 'hello', 'Option 1')
    await pom.formPage.submitInLineForm('Bean Juice', 'bean@bean.com', false)
    await pom.navigateTo.datePickerPage()
    await pom.datepickerPage.selectCommonDatepickerDateFromToday(5)
    await pom.datepickerPage.selectDatePickerWithRangeFromToday(10, 120)

})        