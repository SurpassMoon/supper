const meals = require('../data/meals')
const categories = { home: '家常菜', 'fat-loss': '减脂餐', 'muscle-gain': '增肌餐', maintain: '均衡餐', nutrition: '营养餐', therapy: '食疗食补', bakery: '烘焙', snack: '小吃' }
const byId = Object.create(null)
meals.forEach(meal => { byId[meal.id] = meal })
function summary(meal) {
  return { id: meal.id, name: meal.name, emoji: meal.emoji, kcal: meal.kcal, categoryName: categories[meal.category] || '菜谱', desc: meal.desc }
}
function search(query, category) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return meals.filter(m => (!category || m.category === category) && words.every(word => [m.name, m.desc].concat(m.ingredients).join(' ').toLowerCase().includes(word)))
}
module.exports = { meals, byId, categories, summary, search }
