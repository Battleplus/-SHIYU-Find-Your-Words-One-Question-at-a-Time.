# 场景素材目录

本目录只接收权利状态可追溯的最终候选素材。素材使用规则见 [场景内容与版权规则](../docs/12-content-and-copyright.md)。

## 建议结构

```text
assets/
├── asset-register.csv
└── scenes/
    └── {sceneId}/
        ├── source.ext
        ├── app.webp
        ├── thumbnail.webp
        └── license.txt
```

`license.txt` 至少记录：

- 素材说明；
- 原作者或生成者；
- 原始作品名称与年份；
- 下载或生成日期；
- 原始页面 URL；
- 许可名称与许可 URL；
- 是否允许商业使用；
- 是否允许修改、裁切和叠字；
- 必须展示的署名文本；
- 审核人和审核日期。

## 文件命名

- 场景 ID 使用小写英文和连字符，例如 `rainy-bus-stop-01`；
- App 图统一为 `app.webp`；
- 缩略图统一为 `thumbnail.webp`；
- 不使用 `final-final-2` 等不可追踪名称；
- 同一素材发生实质修改时更新版本与文件哈希。

## 入库门槛

- [ ] 已登记在 `asset-register.csv`；
- [ ] 原始来源和授权页面可访问或已留存证据；
- [ ] App 实际使用版本与登记哈希一致；
- [ ] 署名要求已映射到具体页面；
- [ ] 竖屏裁切不破坏主体和许可条件；
- [ ] 内容审核通过；
- [ ] 未通过的素材不得打包进入客户端。

