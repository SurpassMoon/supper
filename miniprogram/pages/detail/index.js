const { byId, categories } = require('../../utils/catalog')
const actions = require('../../utils/actions')
Page({
  data: { meal: null, categoryName: '', source: '' },
  onLoad(options) {
    const meal = byId[options.id]
    if (meal) {
      this.setData({ meal, categoryName: categories[meal.category] || '菜谱' })
      wx.setNavigationBarTitle({ title: meal.name })
    }
  },
  add() { if (this.data.meal) actions.add(this.data.meal.id) },
  browse() { wx.switchTab({ url: '/pages/recipes/index' }) }
})
