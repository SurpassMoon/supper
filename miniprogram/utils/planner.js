const { byId, meals } = require('./catalog')
const slots = [{ key: 'breakfast', name: '早餐' }, { key: 'lunch', name: '午餐' }, { key: 'dinner', name: '晚餐' }]
function empty() { return { version: 1, people: 2, entries: [], checked: {} } }
function normalize(raw) {
  const state = empty()
  if (!raw || raw.version !== 1) return state
  state.people = Number.isInteger(raw.people) ? Math.max(1, Math.min(6, raw.people)) : 2
  const seen = new Set()
  state.entries = (Array.isArray(raw.entries) ? raw.entries : []).filter(e => {
    if (!e || !byId[e.id] || !slots.some(s => s.key === e.slot)) return false
    const key = e.slot + ':' + e.id
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }).map(e => ({ id: e.id, slot: e.slot }))
  if (raw.checked && typeof raw.checked === 'object' && !Array.isArray(raw.checked)) state.checked = raw.checked
  return state
}
function pick(slot, excluded, random) {
  const pool = meals.filter(m => m.mealType.includes(slot) && !excluded.includes(m.id))
  return pool.length ? pool[Math.floor(random() * pool.length)].id : null
}
function generate(random = Math.random) {
  const entries = []
  slots.forEach(slot => {
    const count = slot.key === 'breakfast' ? 1 : 2
    for (let i = 0; i < count; i++) {
      const id = pick(slot.key, entries.map(e => e.id), random)
      if (id) entries.push({ id, slot: slot.key })
    }
  })
  return entries
}
function round(n) { return Math.round(n * 100) / 100 }
function shopping(state) {
  const map = new Map()
  state.entries.forEach(entry => {
    byId[entry.id].ingredients.forEach(raw => {
      const text = raw.trim()
      // 只合并确定的同名、同单位数量。不猜测“一根”或“一勺”的重量。
      const match = text.match(/^(.+?)\s+(\d+(?:\.\d+)?)\s*(千克|公斤|kg|克|g|毫升|ml|升|L|个|颗|根|片|勺|瓣|块|只|枚|把|条|张|袋|盒|杯)$/)
      let name = text, amount = null, unit = ''
      if (match) {
        name = match[1].trim(); amount = Number(match[2]); unit = match[3]
        if (['千克', '公斤', 'kg'].includes(unit)) { amount *= 1000; unit = '克' }
        if (unit === 'g') unit = '克'
        if (['升', 'L'].includes(unit)) { amount *= 1000; unit = '毫升' }
        if (unit === 'ml') unit = '毫升'
      }
      const key = JSON.stringify([name, unit, amount === null])
      if (!map.has(key)) map.set(key, { key, name, amount: 0, unit, uncertain: amount === null, sources: [] })
      const item = map.get(key)
      item.amount += (amount === null ? 1 : amount) * state.people
      if (!item.sources.includes(byId[entry.id].name)) item.sources.push(byId[entry.id].name)
    })
  })
  return Array.from(map.values()).map(item => {
    const amount = round(item.amount)
    const checkKey = JSON.stringify([item.key, amount])
    return Object.assign({}, item, { amount, checkKey, checked: !!state.checked[checkKey], quantity: item.uncertain ? '原配方 × ' + amount : amount + ' ' + item.unit, sourceText: item.sources.join('、') })
  })
}
module.exports = { slots, empty, normalize, pick, generate, shopping }
