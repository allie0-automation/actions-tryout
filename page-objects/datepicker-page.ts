import { Page, expect } from '@playwright/test'

export class DatePickerPage {

    private readonly page: Page

    constructor(page: Page) {
        this.page = page
    }

    async selectCommonDatepickerDateFromToday(daysFromToday: number){

            const calendarInputField = this.page.getByPlaceholder('Form Picker')
            await calendarInputField.click()
        
            //picking dates in not current month
            
            const expectedDate = await this.selectDateFromCalendar(10)

            await expect(calendarInputField).toHaveValue(expectedDate)
    }

    async selectDatePickerWithRangeFromToday(DaysFromTodayStart: number, DaysFromTodayEnd: number){
        const calendarInputField = this.page.getByPlaceholder('Range Picker')
        await calendarInputField.click()
        const expectedDateStart = await this.selectDateFromCalendar(DaysFromTodayStart)
        await calendarInputField.click()
        const expectedDateEnd = await this.selectDateFromCalendar(DaysFromTodayEnd)
        const expectedRangeDate = `${expectedDateStart} - ${expectedDateEnd}`

        await expect(calendarInputField).toHaveValue(expectedRangeDate)
    }

    private async selectDateFromCalendar(daysFromToday: number){
        const date = new Date()
            date.setDate(date.getDate() + daysFromToday)
        
            const expectedDay = date.getDate().toString()
            const expectedMonth = date.toLocaleString('En-US', {month: 'short'})
            const expectedMonthLong = date.toLocaleString('En-US', {month: 'long'})
            const expectedYear = date.getFullYear()
            const expectedDate = `${expectedMonth} ${expectedDay}, ${expectedYear}`
        
            let currentMonthAndYear = await this.page.locator('nb-calendar-view-mode').textContent()
            const expectedMonthandYear = `${expectedMonthLong} ${expectedYear}`
        
            while(!currentMonthAndYear?.includes(expectedMonthandYear)){
                await this.page.locator('.next-month').click()
                currentMonthAndYear = await this.page.locator('nb-calendar-view-mode').textContent()
            }
            await this.page.locator('.day-cell:not(.bounding-month)').getByText(expectedDay, {exact: true}).click()
            return expectedDate
    }
}
