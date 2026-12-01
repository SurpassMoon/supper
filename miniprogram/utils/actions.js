const store = require('./store')
const { slots } = require('./planner')
function detail(e) { wx.navigateTo({ url: '/pages/detail/index?id=' + encodeURIComponent(e.currentTarget.dataset.id) }) }
function add(id, done) {
  wx.showActionSheet({ itemList: slots.map(s => '加入' + s.name), success(res) {
    const state = store.read(), slot = slots[res.tapIndex].key
    if (state.entries.some(e => e.id === id && e.slot === slot)) { wx.showToast({ title: '这餐已经有这道菜了', icon: 'none' }); return }
    state.entries.push({ id, slot })
    if (store.write(state)) { wx.showToast({ title: '已加入菜单', icon: 'success' }); if (done) done() }
  } })
}
module.exports = { detail, add }
