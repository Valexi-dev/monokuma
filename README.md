# 芝士游戏 CheeseGame · 资源站静态复刻

参考 https://www.cheesegame.org/ 首页视觉复刻的纯静态资源站：首页资源列表 + 搜索 + 资源详情页。
无构建步骤、无后端依赖，可直接部署到 GitHub Pages。

## 目录结构

```
index.html             首页（banner、公告条、分类 tab、排序、卡片列表、侧栏、统计、页脚）
search.html            搜索结果页（读取 ?q= 参数，匹配游戏名 / 分类 / 标签）
detail.html            资源详情页（读取 ?id= 参数：封面大图、四网盘下载、游戏介绍、截图）
404.html               未找到页面（GitHub Pages 会自动作为 404 页）
.nojekyll              关闭 GitHub Pages 的 Jekyll 处理
assets/data/resources.json   ★ 资源数据（唯一数据源，加资源只改这里）
assets/css/main.css    全部样式
assets/js/app.js       首页/搜索页：轮播、筛选、排序、搜索、分页、主题切换、卡片渲染
assets/js/detail.js    详情页：按 id 渲染封面/下载/介绍/截图，截图灯箱
assets/img/            游戏封面、截图、头像、logo、banner 等本地化图片
assets/font/           站点自定义字体 CheeseGame.woff2
assets/vendor/         Font Awesome 图标库
```

## 部署到 GitHub Pages

1. 新建仓库（例如 `cheese-game`），把压缩包**解压后的全部内容**（`index.html`、`search.html`、`detail.html`、`404.html`、`assets/`、`.nojekyll`、`README.md`）上传到仓库根目录，不要多套一层文件夹。
2. 仓库 `Settings → Pages`，`Source` 选 `Deploy from a branch`，分支 `main`、目录 `/ (root)`，保存。
3. 等 1~2 分钟，访问 `https://<用户名>.github.io/<仓库名>/`。

命令行方式：

```bash
git init
git add .
git commit -m "feat: cheese game resource site"
git branch -M main
git remote add origin git@github.com:<用户名>/<仓库名>.git
git push -u origin main
```

所有资源都是相对路径，放在仓库子目录、或用自定义域名都能正常打开。

## 搜索说明

- 首页搜索框：输入即时过滤当前列表；回车跳转 `search.html?q=关键词`。
- 搜索页：支持空格分隔的多个关键词（需全部命中），匹配标题、分类、标签；命中词在标题里高亮；无关键词时显示「热门搜索」分类芯片。

## 添加 / 修改资源（只改一个 JSON）

所有资源都写在 `assets/data/resources.json` 里，页面加载时自动渲染成卡片，`index.html`、`search.html` 都不用手工复制。

```json
{
  "resources": [
    {
      "id": "56966",
      "title": "[PC]深海迷航2/异星水域2/Subnautica 2",
      "cover": "assets/img/afc42bb798.webp",
      "categories": ["动作冒险", "建造", "生存"],
      "tags": ["单人", "冒险", "动作"],
      "date": "2026-12-04 04:18:50",
      "views": "1.4W+",
      "likes": 23,
      "comments": 4,
      "avatar": "assets/img/cd8d30179c.webp",
      "free": true,
      "pinned": false,
      "play": true,
      "link": "",
      "badges": { "reviews": "特别好评", "size": "14.04 GB", "year": "2026" },
      "intro": "第一段介绍。
第二段介绍。",
      "screenshots": ["assets/img/shot-1.webp", "assets/img/shot-2.webp"],
      "downloads": {
        "quark": "https://pan.quark.cn/s/xxxx",
        "xunlei": "https://pan.xunlei.com/s/xxxx",
        "uc": "https://drive.uc.cn/s/xxxx",
        "baidu": "https://pan.baidu.com/s/xxxx"
      },
      "info": { "platform": "PC", "version": "v1.0.2", "size": "14.04 GB", "language": "简体中文" }
    }
  ]
}
```

| 字段 | 必填 | 说明 |
| --- | --- | --- |
| `title` / `cover` | 是 | 卡片标题、封面路径（图片放 `assets/img/`） |
| `id` | 建议 | 详情页地址 `detail.html?id=xxx` 用的标识，保持唯一 |
| `categories` | 否 | 分类数组，第一个决定胶囊颜色，也用于分类 tab 过滤 |
| `tags` | 否 | 标签数组（不带 `#`），渲染成 `# 单人` 样式 |
| `date` | 否 | `YYYY-MM-DD HH:MM:SS`，影响「更新」排序与「今日更新」统计 |
| `views` / `likes` / `comments` | 否 | 浏览/点赞/评论数，支持 `1.4W+` 写法 |
| `free` / `pinned` / `play` | 否 | 免费资源胶囊 / 置顶角标 / 播放角标，默认 `true`、`false`、`false` 由你写 |
| `link` | 否 | 填了就点击卡片跳外部地址；留空则进站内详情页 |
| `badges` | 否 | 标题右侧小标签：`reviews` 评价、`size` 体积、`year` 年份 |

最小写法：

```json
{ "id": "1001", "title": "[PC]新游戏/New Game", "cover": "assets/img/new-game.webp", "categories": ["角色扮演"], "tags": ["单人"], "date": "2026-12-05 10:00:00" }
```

## 详情页字段

点开卡片进入 `detail.html?id=<id>`，页面包含：面包屑、标题与元信息、**封面大图**（用卡片封面，不嵌视频）、**四网盘下载区**、**游戏介绍**、**游戏截图**（2 列，点击出灯箱，支持 ←/→ 切换、Esc 关闭）、资源信息、上一篇/下一篇。

| 字段 | 说明 |
| --- | --- |
| `intro` | 游戏介绍，`\n` 分段（写成 JSON 里的 `\n`）；留空时页面显示“还没有填写游戏介绍”的提示 |
| `screenshots` | 截图路径数组，建议 16:9、宽 1280px，放在 `assets/img/shots/`；留空显示提示 |
| `downloads` | 四个网盘对象：`quark` 夸克 / `xunlei` 迅雷 / `uc` UC / `baidu` 百度。**四个按钮始终显示**；没填链接的按钮半透明，点击会提示去 JSON 里补 |
| `code` | 可选，网盘提取码。填了就在「百度网盘」右侧显示 `提取码：xxxx` 的小标签 |
| `link` | 可选，正版购买外链。填了会在下载区最前面多出一个黄色「正版购买」按钮 |
| `info` | “资源信息”小卡片：`platform` 平台 / `release` 发售 / `size` 大小 / `language` 语言，写几项显示几项 |
| `steam` | 可选，记录该资源对应的 Steam 商店信息（`appid`、`name`、`developer`），便于日后核对来源，页面不直接展示 |

下载区的形态照原站做：黄色虚线框 + 左上角「资源下载」标签 + 两列小号胶囊按钮，按钮配色取自原站（正版购买 `#efd021`、迅雷云盘 `#2997f7`、夸克/百度 `#1578f8`、UC网盘 `#121517`），按钮 130×30、圆角 4px、文字 14px。

四个图标是原站页面内 SVG 符号表（sprite）里的原始图形，直接取 `#icon-quark`、`#icon-xunlei`、`#icon-ucpan`、`#icon-pan_baidu` 四个 `<symbol>` 的路径，另存为 `assets/img/pan-quark.svg`、`pan-xunlei.svg`、`pan-uc.svg`、`pan-baidu.svg`（`viewBox="0 0 1024 1024"`，单条 `<path>`，白色填充，无位图）。换图标只改这四个文件，想换颜色改文件里的 `fill="#fff"`。

### 已有内容的来源

- 27 条里有 21 条已经填好 `intro`（官方商店简介，中文优先）和 4 张 `screenshots`，内容来自 Steam 商店的公开接口，不是编造文案。
- 6 条暂为占位提示：3 条是站内教程/公告类文章（DLL 文件修复、模拟器玩 Switch、拯救游戏荒），3 条游戏（惊魂逃生 Shock、毒液突击队、T.S.K 战线指挥官）在商店里没搜到对应条目，留空待你补。
- **下载链接全部留空**：网盘地址需要换成你自己上传的那份，填进 `downloads` 的四个键即可，不必改 HTML。

## 数据范围与分页

- 内置 27 条资源取自原站第一页；原站对当前地区返回「地区访问受限」，未再扩充。标题、分类、标签、封面、日期、浏览/点赞数与原站一致，未编造条目。
- 分页是真实分页：`assets/js/app.js` 顶部 `PAGE_SIZE`（默认 27）条一页，超过一页才会出现分页条；想 9 条一页就改成 9。
- 统计区「运行天数」从 `<div class="stats-box" data-start="2026-12-05">` 起算，上线时把 `index.html` 与 `search.html` 里的 `data-start` 改成你的上线日期。

## 本地预览

页面用 `fetch` 读取 `resources.json`，浏览器在 `file://` 下会拦截这类请求，所以**直接双击 index.html 会看不到卡片**（会显示一段提示）。本地预览请起静态服务器：

```bash
# 在含 index.html 的目录执行
python -m http.server 8000
# 浏览器打开 http://localhost:8000/
```

部署到 GitHub Pages 后无需任何配置，会自动正常加载。

## 版权提示

页面布局、游戏封面、头像、字体等素材版权归 cheesegame.org 及原作者所有，本仓库仅作学习与前端复刻演示。公开发布或商用前请替换为自有素材与内容。
