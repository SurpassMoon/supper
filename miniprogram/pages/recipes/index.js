const catalog = require('../../utils/catalog')
const actions = require('../../utils/actions')
Page({
  data: { query: '', category: '', categories: [{ key: '', name: '全部' }].concat(Object.keys(catalog.categories).map(key => ({ key, name: catalog.categories[key] }))), results: [], total: 0, more: false },
  onLoad() { this.filter() },
  input(e) { this.setData({ query: e.detail.value }); clearTimeout(this.timer); this.timer = setTimeout(() => this.filter(), 180) },
  onUnload() { clearTimeout(this.timer) },
  category(e) { this.setData({ category: e.currentTarget.dataset.key }); this.filter() },
  filter() { this.matches = catalog.search(this.data.query, this.data.category); this.limit = 24; this.render() },
  render() { this.setData({ results: this.matches.slice(0, this.limit).map(catalog.summary), total: this.matches.length, more: this.limit < this.matches.length }) },
  onReachBottom() { if (this.data.more) { this.limit += 24; this.render() } },
  detail: actions.detail,
  add(e) { actions.add(e.currentTarget.dataset.id) }
})
