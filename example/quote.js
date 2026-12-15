'use strict'

// The same rules run in the browser and in the Node tests.
// Even the largest order fits within JavaScript's safe integer range.
const limits = {
  quantity: [1, 999],
  price: [1, 9999999],
  delivery: [0, 9999999]
}

function estimate(input) {
  const errors = []
  const order = {}
  for (const [key, [min, max]] of Object.entries(limits)) {
    const value = String(input[key] ?? '').trim()
    const amount = Number(value)
    if (!/^[0-9]+$/.test(value) || amount < min || amount > max) {
      errors.push(key)
    } else {
      order[key] = amount
    }
  }
  if (errors.length) return { errors }
  const subtotal = order.quantity * order.price
  return { ...order, subtotal, total: subtotal + order.delivery, errors }
}

if (typeof module !== 'undefined') module.exports = { estimate, limits }
