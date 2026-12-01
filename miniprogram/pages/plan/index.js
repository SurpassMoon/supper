const store = require('../../utils/store')
const planner = require('../../utils/planner')
const catalog = require('../../utils/catalog')
const actions = require('../../utils/actions')
Page({
  data: { people: 2, sections: [], count: 0, kcal: 0 },
  onShow() { this.refresh() },
  refresh() {
    const state = store.read()
    this.setData({ people: state.people, count: state.entries.length,
      kcal: state.entries.reduce((sum, e) => sum + catalog.byId[e.id].kcal, 0) * state.people,
      sections: planner.slots.map(slot => Object.assign({}, slot, { meals: state.entries.filter(e => e.slot === slot.key).map(e => catalog.summary(catalog.byId[e.id])) })) })
  },
  people(e) { const state = store.read(); state.people = Math.max(1, Math.min(6, state.people + Number(e.currentTarget.dataset.delta))); if (store.write(state)) this.refresh() },
  generate() {
    const run = () => { const state = store.read(); state.entries = planner.generate(); state.checked = {}; if (store.write(state)) this.refresh() }
    if (!this.data.count) return run()
    wx.showModal({ title: '重新搭配今天的菜单？', content: '将替换当前菜品，并重置买菜勾选记录。', success: res => { if (res.confirm) run() } })
  },
  replace(e) {
    const state = store.read(), { id, slot } = e.currentTarget.dataset
    const entry = state.entries.find(entry => entry.id === id && entry.slot === slot)
    if (!entry) return
    const next = planner.pick(slot, state.entries.map(entry => entry.id), Math.random)
    if (!next) { wx.showToast({ title: '暂时没有其他菜品', icon: 'none' }); return }
    entry.id = next
    if (store.write(state)) this.refresh()
  },
  remove(e) { const state = store.read(), { id, slot } = e.currentTarget.dataset; state.entries = state.entries.filter(entry => !(entry.id === id && entry.slot === slot)); if (store.write(state)) this.refresh() },
  clear() { wx.showModal({ title: '清空当前菜单？', content: '菜品和买菜勾选记录将一起清空。', success: res => { if (res.confirm) { const state = store.read(); state.entries = []; state.checked = {}; if (store.write(state)) this.refresh() } } }) },
  browse() { wx.switchTab({ url: '/pages/recipes/index' }) },
  shopping() { wx.switchTab({ url: '/pages/shopping/index' }) },
  detail: actions.detail
})
