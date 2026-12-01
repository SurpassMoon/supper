const store = require('../../utils/store')
const { shopping } = require('../../utils/planner')
Page({
  data: { items: [], completed: 0, percent: 0, people: 2 },
  onShow() { this.refresh() },
  refresh() {
    const state = store.read(), items = shopping(state), completed = items.filter(i => i.checked).length
    this.setData({ items, completed, percent: items.length ? Math.round(completed / items.length * 100) : 0, people: state.people })
  },
  toggle(e) {
    const item = this.data.items[Number(e.currentTarget.dataset.index)]
    if (!item) return
    const state = store.read()
    state.checked[item.checkKey] = !state.checked[item.checkKey]
    if (store.write(state)) this.refresh()
  },
  copy() {
    const lines = this.data.items.map(item => (item.checked ? '☑ ' : '☐ ') + item.name + ' · ' + item.quantity)
    wx.setClipboardData({ data: '好好吃饭 · ' + this.data.people + '人买菜清单\n\n' + lines.join('\n') + '\n\n份量按原配方估算；适量、半根等请按实际需要准备。', fail() { wx.showToast({ title: '复制失败，请重试', icon: 'none' }) } })
  },
  reset() {
    wx.showModal({ title: '重置采购进度？', content: '菜单和清单不变，所有食材恢复为未购买。', success: res => { if (res.confirm) { const state = store.read(); state.checked = {}; if (store.write(state)) this.refresh() } } })
  },
  plan() { wx.switchTab({ url: '/pages/plan/index' }) }
})
