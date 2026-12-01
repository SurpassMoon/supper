const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const root = path.join(__dirname, '../miniprogram')
let bytes = 0, scripts = 0
function walk(dir) {
  fs.readdirSync(dir, { withFileTypes: true }).forEach(item => {
    const file = path.join(dir, item.name)
    if (item.isDirectory()) return walk(file)
    bytes += fs.statSync(file).size
    const content = fs.readFileSync(file, 'utf8')
    if (file.endsWith('.json')) JSON.parse(content)
    if (file.endsWith('.js')) { new vm.Script(content, { filename: file }); scripts++ }
    if (file.endsWith('.wxml')) {
      const allowed = new Set(['view', 'text', 'button', 'input', 'block', 'progress', 'image'])
      const template = content.replace(/{{[\s\S]*?}}/g, 'expression')
      const stack = []
      for (const match of template.matchAll(/<(\/?)([a-z][a-z-]*)\b([^>]*?)>/g)) {
        const [, closing, tag, attrs] = match
        if (!allowed.has(tag)) throw Error('非预期 WXML 组件：' + tag + ' in ' + file)
        if (closing) { if (stack.pop() !== tag) throw Error('WXML 标签未配对：' + file) }
        else if (!attrs.trim().endsWith('/')) stack.push(tag)
      }
      if (stack.length) throw Error('WXML 存在未闭合标签：' + file)
    }
  })
}
walk(root)
const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json')))
app.pages.forEach(page => ['js', 'json', 'wxss', 'wxml'].forEach(ext => {
  if (!fs.existsSync(path.join(root, page + '.' + ext))) throw Error('缺少页面文件：' + page + '.' + ext)
}))
app.tabBar.list.forEach(tab => { if (!app.pages.includes(tab.pagePath)) throw Error('无效 Tab 路由') })
if (bytes > 2 * 1024 * 1024) throw Error('主包源文件超过 2 MiB，需要分包')
console.log(`通过：${scripts} 个 JS 文件语法、JSON、页面及 Tab 路由；源文件 ${(bytes / 1024 / 1024).toFixed(2)} MiB。`)
console.log('此检查不代替微信开发者工具的 WXML/WXSS 编译和真机验证。')
