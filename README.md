# 山河之间 · City Atlas

从可旋转的 3D 地球进入中国地图，探索省份和城市。城市卡片把文化封面、旅游景点和区域经济数据放在同一条浏览路径上。

## 核心功能

### 地球入口与地图浏览

首页可旋转、缩放地球。点击地球上的中国，或使用右下角的「进入中国地图」。进入后可在 **3D 地图、2D 地图、2D + 3D** 之间切换。普通省份下钻到市级，直辖市可直接打开城市卡片。

![山河之间首页，居中显示可旋转的地球，底部是城市搜索和地图入口](docs/screenshots/01-globe.jpg)

### 城市搜索与省内 GDP 榜

搜索框支持城市名、省份名和区划代码。点击搜索结果，地图会跳到对应地区并打开城市卡片。进入省份时，GDP 榜从搜索面板右侧带扫光展开，点击榜单条目也能打开城市卡片。

![江苏省地图界面，底部并排显示城市搜索、江苏市级 GDP 榜和地图操作](docs/screenshots/02-province-ranking.jpg)

### 城市文化卡片

点选地图上的城市，打开带文化封面的浮层。卡片支持光效入场，封面满宽展示并以弧形磨砂过渡到正文。旅游与经济指标保留地区和年份，来源可展开查看。没有专属海报的城市使用地名排版封面。

![苏州市城市卡片，顶部为苏州文化封面，下方展示省级参考数据和查看旅游景点按钮](docs/screenshots/03-city-card.jpg)

### 景点列表与右侧详情

点击「查看旅游景点」，首批八张景点缩略卡在城市卡片内依次出现。点选景点，右侧详情带扫光滑入，可查看评级、位置标注及数据和图片出处。桌面端可并排浏览城市卡片与景点详情。按 **Esc** 先关闭景点详情，再关闭城市卡片。

![苏州景点缩略卡和右侧苏州园林详情并排显示](docs/screenshots/04-attraction-detail.jpg)

## 本地运行

需要 Node.js **20.19+（20.x）** 或 **22.12+**。从项目根目录运行：

```bash
cd app
npm ci
npm run dev
```

默认打开 [http://127.0.0.1:5173/](http://127.0.0.1:5173/)。开发服务使用本机地址。生产构建与预览：

```bash
npm run build
npm run preview
```

主要界面使用 React、TypeScript 和 Vite，地图使用 Three.js 与 MapLibre，玻璃组件使用 Tactile Glass UI。在线底图、部分行政边界和景点缩略图需要网络。

## 数据覆盖与来源

| 内容 | 当前覆盖与口径 |
| --- | --- |
| 城市目录 | 370 个城市及地级地区等入口，包含自治州和直辖市。 |
| 城市封面 | 35 张专属封面，包括 20 张上游示例和 15 张 AI 文化海报。其余城市使用地名排版封面。[海报项目](https://github.com/dacnay816y62-hub/regional-culture-poster) · [项目封面规范](app/POSTER-STYLE.md) |
| 景点 | 5,315 条景点记录匹配至 354 个城市入口。部分位置标注为城市或区县级，详情保留源数据口径。缺图时显示占位。[China Travel Map 数据](https://github.com/marksui/China-Travel-Map/tree/2bf1c9a46f7aaa30e531aefd7d768ca3b23dc7dc/data) |
| 城市 GDP 排行 | 已收录 2024 年江苏 13 市与浙江 11 市。其他省份显示暂未收录。[江苏来源](https://static.sse.com.cn/disclosure/bond/announcement/company/c/new/2025-06-27/138515_20250627_CA66.pdf#page=7) · [浙江来源](https://www.sfecr.com/upload/file/2025-05/col68/1748398165804.pdf#page=7) |
| 城市卡片参考指标 | 国际旅游外汇收入、GDP 按所属省份和原始年份展示。[旅游与 GDP 数据项目](https://github.com/long-yj/china-tourism-gdp-analysis) |

地图基于宋夏天 Dazzle 的 [Three Scope Map](https://github.com/songsummer920-dazzle/three-scope-map-skill)，玻璃组件来自 [Tactile Glass UI](https://github.com/uixninja/tactile-glass-ui)。地图及其资源声明见 [LICENSE](app/LICENSE)、[NOTICE](app/NOTICE) 和 [第三方声明](app/THIRD_PARTY_NOTICES.md)。上游示例海报的权利状态未确认，景点图片出处可在详情中查看。


仓库根目录保留 [Apache-2.0 许可证](LICENSE)。上游地图代码及第三方素材沿用各自的许可与署名。
