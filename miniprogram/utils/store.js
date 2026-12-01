const planner = require('./planner')
const KEY = 'supper:state:v1'
function read() {
  try { return planner.normalize(wx.getStorageSync(KEY)) }
  catch (e) { wx.showToast({ title: '本地数据读取失败', icon: 'none' }); return planner.empty() }
}
function write(state) {
  try {
    const next = planner.normalize(state)
    const active = new Set(planner.shopping(next).map(item => item.checkKey))
    Object.keys(next.checked).forEach(key => { if (!active.has(key) || !next.checked[key]) delete next.checked[key] })
    wx.setStorageSync(KEY, next)
    return true
  } catch (e) { wx.showToast({ title: '保存失败，请重试', icon: 'none' }); return false }
}
module.exports = { read, write }
