'use strict'

const byId = id => document.getElementById(id)
const fields = Object.keys(limits)
const number = value => value.toLocaleString('en-US')
const money = value => 'TSh ' + number(value)
const form = document.querySelector('form')
const language = byId('language')
const labels = document.querySelectorAll('[data-en]')
for (const label of labels) label.dataset.sw = label.textContent

function render() {
  const english = document.documentElement.lang === 'en'
  const input = Object.fromEntries(fields.map(key => [key, byId(key).value]))
  const result = estimate(input)
  for (const key of fields) {
    const invalid = result.errors.includes(key)
    const range = limits[key].map(number).join(' – ')
    const hint = english
      ? `Enter a whole number (${range}). Omit commas.`
      : `Andika namba nzima (${range}) bila koma.`
    byId(key).setAttribute('aria-invalid', String(invalid))
    byId(key + 'Error').textContent = invalid ? hint : ''
  }

  const valid = result.errors.length === 0
  byId('print').disabled = !valid
  byId('items').textContent = valid
    ? `${result.quantity} × ${money(result.price)}`
    : (english ? 'Shirts' : 'Fulana')
  byId('subtotal').textContent = valid ? money(result.subtotal) : '—'
  byId('fee').textContent = valid ? money(result.delivery) : '—'
  byId('total').textContent = valid
    ? money(result.total)
    : (english ? 'Check the marked fields' : 'Sahihisha sehemu zilizoonyeshwa')
}

language.addEventListener('click', () => {
  const lang = language.lang
  language.lang = document.documentElement.lang
  language.textContent = lang === 'en' ? 'Kiswahili' : 'English'
  document.documentElement.lang = lang
  for (const label of labels) label.textContent = label.dataset[lang]
  document.title = document.querySelector('h1').textContent
  render()
})

form.addEventListener('input', render)
form.addEventListener('submit', event => event.preventDefault())
byId('reset').addEventListener('click', () => {
  form.reset()
  render()
  byId('quantity').focus()
})
byId('print').addEventListener('click', () => window.print())
window.addEventListener('pageshow', render)
render()
