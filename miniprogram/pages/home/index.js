const { meals, summary } = require('../../utils/catalog')
const store = require('../../utils/store')
const actions = require('../../utils/actions')
Page({
  data: { total: meals.length, featured: [], count: 0, date: '' },
  onLoad() {
    const now = new Date(), seed = now.getFullYear() * 372 + now.getMonth() * 31 + now.getDate()
    this.setData({ date: (now.getMonth() + 1) + ' 月 ' + now.getDate() + ' 日', featured: [0, 1, 2].map(i => summary(meals[(seed + i * 97) % meals.length])) })
  },
  onShow() { this.setData({ count: store.read().entries.length }) },
  browse() { wx.switchTab({ url: '/pages/recipes/index' }) },
  plan() { wx.switchTab({ url: '/pages/plan/index' }) },
  detail: actions.detail,
  add(e) { actions.add(e.currentTarget.dataset.id, () => this.onShow()) }
})
