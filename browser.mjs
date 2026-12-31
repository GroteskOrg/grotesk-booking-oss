import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import assert from 'node:assert/strict'

const app = await createServer({server: {host:'127.0.0.1', port:5173, strictPort:true}})
let browser
try {
  await app.listen()
  browser = await chromium.launch()
  const a = await browser.newPage()
  const b = await browser.newPage()
  for (const page of [a,b]) {
    page.setDefaultTimeout(8000)
    await page.goto('http://127.0.0.1:5173')
  }
  const slot = page => page.getByRole('button', {name:/09:30/})
  await Promise.all([a,b].map(page => slot(page).click()))
  await Promise.all([a,b].map(page => page.locator('[data-state="mine"],[data-state="taken"]').filter({hasText:'09:30'}).waitFor()))
  const states = async () => Promise.all([a,b].map(page=>slot(page).getAttribute('data-state')))
  assert.deepEqual((await states()).sort(), ['mine','taken'])
  const [owner,other] = (await states())[0] === 'mine' ? [a,b] : [b,a]
  await owner.reload()
  await owner.locator('[data-state="mine"]').waitFor()
  await other.getByRole('combobox').selectOption('uk')
  assert.match(await slot(other).innerText(), /Зайнято/)
  await slot(owner).click()
  await other.locator('[data-state="free"]').filter({hasText:'09:30'}).waitFor()
  await slot(other).click()
  await other.locator('[data-state="mine"]').waitFor()
  console.log('PASS: separate browser contexts, one owner, persistence, translation, release and rebooking')
} finally {
  await browser?.close()
  await app.close()
}

