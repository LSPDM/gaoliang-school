# 师宗县高良民族中学

[访问校园网站](https://lspdm.github.io/gaoliang-school/) · [校园影像](https://lspdm.github.io/gaoliang-school/#gallery) · [师生画展](https://lspdm.github.io/gaoliang-school/#art)

静态站点，GitHub Pages 从 main 分支根目录发布。直接打开 index.html 可离线浏览。校徽、校园照片和师生作品来自校方提供的素材。

## 维护相册

1. 为新照片分配未使用的数字编号，导出同名 WebP 大图和缩略图，分别放入 assets/full 和 assets/thumb。
2. 在 collection.js 的 dimensions 和 captions 中登记尺寸与简短说明，按展示顺序将照片编号加入相册的 ids 列表。首张照片作为相册封面。书画作品在 works 中单独登记。
3. 在浏览器里检查首页、手机布局、相册翻页、画展和搜索。公开前检查照片中是否含有不宜公开的个人信息或定位信息。

书法字使用 Ma Shan Zheng 子集，许可见 [SIL Open Font License](assets/brush-LICENSE.txt)。修改书法标题时需检查新增汉字是否包含在字体子集中。
