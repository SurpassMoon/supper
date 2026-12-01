const test = require('node:test')
const assert = require('node:assert/strict')
const catalog = require('../miniprogram/utils/catalog')
const planner = require('../miniprogram/utils/planner')

test('1500 道菜谱的引用、步骤、营养及餐次字段完整', () => {
  assert.equal(catalog.meals.length, 1500)
  assert.equal(new Set(catalog.meals.map(m => m.id)).size, 1500)
  catalog.meals.forEach(m => {
    assert.ok(m.name && m.ingredients.length && m.steps.length)
    assert.ok(m.ingredients.every(s => typeof s === 'string'))
    assert.ok(m.mealType.length && m.mealType.every(s => planner.slots.some(slot => slot.key === s)))
    assert.ok(Number.isFinite(m.kcal) && m.kcal >= 0)
    assert.ok(m.servingSize.amount > 0)
  })
})
test('搜索同时匹配多个食材并支持分类约束', () => {
  const results = catalog.search('鸡胸肉 黄瓜', 'fat-loss')
  assert.ok(results.length > 0)
  assert.ok(results.every(m => m.category === 'fat-loss' && m.ingredients.join(' ').includes('鸡胸肉') && m.ingredients.join(' ').includes('黄瓜')))
  assert.deepEqual(catalog.search('完全不存在的菜名xyz', ''), [])
})
test('连续生成菜单：餐次匹配、数量正确、不重复', () => {
  for (let n = 0; n < 100; n++) {
    const plan = planner.generate()
    assert.equal(plan.length, 5)
    assert.equal(new Set(plan.map(e => e.id)).size, 5)
    assert.equal(plan.filter(e => e.slot === 'breakfast').length, 1)
    plan.forEach(e => assert.ok(catalog.byId[e.id].mealType.includes(e.slot)))
    const replacement = planner.pick('lunch', plan.map(e => e.id), Math.random)
    assert.ok(!plan.some(e => e.id === replacement))
    assert.ok(catalog.byId[replacement].mealType.includes('lunch'))
  }
})
test('无效存储安全恢复：过滤不存在菜谱、错误餐次、重复记录', () => {
  const id = catalog.meals[0].id
  const state = planner.normalize({ version: 1, people: 99, entries: [null, { id: 'missing', slot: 'lunch' }, { id, slot: 'bad' }, { id, slot: 'lunch' }, { id, slot: 'lunch' }] })
  assert.equal(state.people, 6)
  assert.deepEqual(state.entries, [{ id, slot: 'lunch' }])
  assert.deepEqual(planner.normalize({ version: 0 }), planner.empty())
})
test('多餐同菜按人数累加；不把半根或适量猜成克数', () => {
  const state = planner.empty(), id = 'grilled-chicken-salad'
  state.entries = [{ id, slot: 'lunch' }, { id, slot: 'dinner' }]
  const items = planner.shopping(state)
  assert.equal(items.find(i => i.name === '鸡胸肉').quantity, '600 克')
  assert.equal(items.find(i => i.name === '黄瓜 半根').quantity, '原配方 × 4')
  assert.equal(items.find(i => i.name === '黑胡椒、海盐 适量').uncertain, true)
  const chicken = items.find(i => i.name === '鸡胸肉')
  state.checked[chicken.checkKey] = true
  assert.equal(planner.shopping(state).find(i => i.name === '鸡胸肉').checked, true)
  state.people = 3
  assert.equal(planner.shopping(state).find(i => i.name === '鸡胸肉').checked, false)
})
test('清单去掉已经删除的菜，空菜单无残余食材', () => {
  const state = planner.empty()
  state.entries = planner.generate()
  assert.ok(planner.shopping(state).length)
  state.entries = []
  assert.deepEqual(planner.shopping(state), [])
})
test('持久化跨页面读取，保存失败不覆盖旧数据', () => {
  let saved, fail = false, toast = ''
  global.wx = {
    getStorageSync: () => saved,
    setStorageSync: (key, value) => { if (fail) throw Error('full'); saved = JSON.parse(JSON.stringify(value)) },
    showToast: value => { toast = value.title }
  }
  const store = require('../miniprogram/utils/store')
  const state = planner.empty(); state.entries = planner.generate()
  assert.equal(store.write(state), true)
  assert.deepEqual(store.read().entries, state.entries)
  const old = JSON.stringify(saved)
  fail = true; state.entries = []
  assert.equal(store.write(state), false)
  assert.equal(JSON.stringify(saved), old)
  assert.equal(toast, '保存失败，请重试')
  delete global.wx
})
