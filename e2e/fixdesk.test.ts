import { test, expect, type Page } from '@playwright/test'
import { randomUUID } from 'node:crypto'

async function login(page: Page, role = 'employee') {
  await page.goto('/')
  await page.getByLabel('E-poštni naslov').fill(role + '@fixdesk.local')
  await page.getByLabel('Geslo').fill(process.env.SEED_USER_PASSWORD!)
  await page.getByRole('button', { name: 'Prijava' }).click()
  await expect(page.getByText('Dobrodošli,', { exact: false })).toBeVisible()
}

async function logout(page: Page) {
  await page.getByRole('button', { name: 'Odjava' }).click()
  await expect(page.getByLabel('Geslo')).toBeVisible()
}

async function submitTicket(page: Page) {
  const title = 'Izpad omrežja ' + randomUUID()
  await page.getByLabel('Naslov težave').fill(title)
  await page.getByLabel('Opis težave').fill('Povezava v pisarni ne deluje.')
  await page.getByLabel('Kategorija').selectOption({ label: 'IT' })
  await page.getByLabel('Vpliv težave').selectOption('HIGH')
  await page.getByLabel('Nujnost').selectOption('HIGH')
  await page.getByRole('button', { name: 'Oddaj zahtevek' }).click()
  const row = page.getByRole('row').filter({ hasText: title })
  await expect(row).toBeVisible()
  return { title, row }
}

test('Po odjavi osvežitev ne obnovi uporabniške seje', async ({ page }) => {
  await login(page)
  await page.reload()
  await expect(page.getByText('Dobrodošli, Test Employee!')).toBeVisible()
  await logout(page)
  await page.reload()
  await expect(page.getByLabel('Geslo')).toBeVisible()
  await expect(page.getByLabel('Naslov težave')).toHaveCount(0)
})

test('Oddan zahtevek ohrani kritično prioriteto in opis', async ({ page }) => {
  await login(page)
  const { row } = await submitTicket(page)
  await page.reload()
  await expect(row).toContainText('Kritična')
  await row.getByText('Poglej').click()
  await expect(page.getByText('Povezava v pisarni ne deluje.')).toBeVisible()
})

test('Iskanje omeji seznam in ponastavitev vrne oba zahtevka', async ({ page }) => {
  await login(page)
  const first = await submitTicket(page)
  const second = await submitTicket(page)
  await logout(page)
  await login(page, 'admin')
  await expect(second.row).toBeVisible()
  await page.getByLabel('Iskanje zahtevkov').fill(first.title)
  await page.getByRole('button', { name: 'Išči' }).click()
  await expect(second.row).toHaveCount(0)
  await expect(first.row).toBeVisible()
  await page.getByText('Ponastavi filtre').click()
  await expect(second.row).toBeVisible()
  await expect(first.row).toBeVisible()
})

test('Zaposleni po ponovni prijavi vidi svoj komentar', async ({ page }) => {
  await login(page)
  const { row } = await submitTicket(page)
  await row.getByText('Poglej').click()
  const message = 'Preverite še usmerjevalnik.'
  await page.getByPlaceholder('Napišite sporočilo...').fill(message)
  await page.getByText('Pošlji komentar').click()
  await expect(page.getByText(message, { exact: true })).toBeVisible()
  await logout(page)
  await login(page)
  await row.getByText('Poglej').click()
  await expect(page.getByText(message, { exact: true })).toBeVisible()
})

test('Administrator dodeli zahtevek in tehnik ga reši', async ({ page }) => {
  await login(page)
  const { row } = await submitTicket(page)
  await logout(page)
  await login(page, 'admin')
  await row.getByText('Poglej').click()
  await page.locator('#technician-select').selectOption({ label: 'Test Technician' })
  await page.getByText('Dodeli tehnika', { exact: true }).click()
  await expect(row).toContainText('Test Technician')
  await logout(page)
  await login(page, 'technician')
  await row.getByText('Poglej').click()
  await page.getByText('Začni obravnavo').click()
  await expect(row).toContainText('V obravnavi')
  await page.getByPlaceholder('Opišite, kako ste odpravili težavo...').fill('Zamenjan kabel.')
  await page.getByText('Označi kot rešeno').click()
  await expect(row).toContainText('Rešen')
  await page.reload()
  await row.getByText('Poglej').click()
  await expect(page.getByText('Zamenjan kabel.')).toBeVisible()
})
