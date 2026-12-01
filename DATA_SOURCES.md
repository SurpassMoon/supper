# 菜谱数据来源

- 上游：[Jiayu-zheng1/EveryDay_Food](https://github.com/Jiayu-zheng1/EveryDay_Food)
- 固定版本：`02a54789f23bad9790d5c66b8cc10916e084afa8`
- 原文件：`public/data/meals.json`，1500 道菜谱。
- 本地：`miniprogram/data/meals.js`，仅将 JSON 包装成 CommonJS 导出以供微信小程序 require；保留全部原始字段及营养估算标记。
- 引入日期：2026-12-01。
- 上游 MIT 许可全文保存在 `THIRD_PARTY_LICENSES/EveryDay_Food.txt`。
- 上游 README 将代码与自有菜谱标注为 MIT，HowToCook 导入数据标注为 Unlicense，另有公共领域古籍来源；来源说明以该版本 README 为准。未复制上游页面、赞助二维码或商标素材。

营养数据沿用上游，包括估算值，不代表实测或个性化营养建议。原配方份量未必等于个人一餐实际食量，原型显式按“每人一原配方份”计算。未明确单位的食材保留原文，不做推测换算。
