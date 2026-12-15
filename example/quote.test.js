'use strict'

const test = require('node:test')
const assert = require('node:assert/strict')
const { estimate } = require('./quote.js')

const sample = { quantity: '4', price: '12000', delivery: '2000' }

test('delivery is added once per order', () => {
  assert.deepEqual(estimate(sample), {
    quantity: 4, price: 12000, delivery: 2000,
    subtotal: 48000, total: 50000, errors: []
  })
  assert.equal(estimate({ ...sample, quantity: '5' }).total, 62000)
})

test('one shirt and free delivery are valid', () => {
  assert.equal(estimate({ quantity: '1', price: '1', delivery: '0' }).total, 1)
})

test('the maximum total stays exact', () => {
  const max = { quantity: '999', price: '9999999', delivery: '9999999' }
  assert.equal(estimate(max).total, 9999999000)
})

test('reject empty, malformed or oversized values without a stale total', () => {
  for (const key of Object.keys(sample)) {
    for (const bad of ['', ' ', null, undefined, '1.5', '1e3', '1,000', '-1', 'NaN', '10000000']) {
      assert.deepEqual(estimate({ ...sample, [key]: bad }), { errors: [key] })
    }
  }
  assert.deepEqual(estimate({ ...sample, quantity: '1000' }), { errors: ['quantity'] })
})

test('show all errors and recalculate from corrected inputs', () => {
  const draft = { quantity: '0', price: '0', delivery: '' }
  assert.deepEqual(estimate(draft).errors, ['quantity', 'price', 'delivery'])
  Object.assign(draft, { quantity: '1', price: ' 12000 ', delivery: '0' })
  assert.equal(estimate(draft).total, 12000)
})
