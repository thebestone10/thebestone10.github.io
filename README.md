# 林一舟 · 极客终端风个人简历主页

一个可以直接部署到 GitHub Pages 的**求职简历个人网站**：深色终端美学、可交互的命令行、三组带界面插画的项目卡片、git log 式履历，以及干净的 A4 打印 / PDF 版式。

- **纯静态**：HTML + CSS + JavaScript，无框架、无构建步骤、无外部 CDN 请求。
- **响应式**：适配手机、平板、笔记本与桌面大屏。
- **可访问**：语义化标签、键盘可操作、弹窗焦点管理、`prefers-reduced-motion` 支持；关闭 JavaScript 时正文仍然可读。
- **可上线**：所有资源使用相对路径，放在仓库根目录即可在 GitHub Pages 的项目站点或用户站点下运行。

![桌面端首页预览](assets/img/preview.jpg)

> ⚠️ **重要：当前是示例简历。** 站点中的姓名「林一舟 / Lin Yizhou」、所有公司、学校、项目、经历、百分比与联系方式全部是虚构的演示内容，仅用于展示版式与交互。公开上线前，请替换成你的真实信息，并删除不实的示例数据声明。

---

## 一、马上看看效果

### 方式 A：直接打开

双击 `index.html` 即可浏览（终端交互、弹窗、打印等均可用；复制到剪贴板在 `file://` 下会自动降级）。

### 方式 B：本地服务器（更接近线上环境）

在本目录（`personal-site`）打开终端：

```powershell
python -m http.server 4173
```

然后访问 <http://127.0.0.1:4173/>。也可以把整个文件夹拖到任何静态服务器上。

---

## 二、怎么改成你自己的内容

所有内容都直接写在文件里，用任意文本编辑器（推荐 VS Code）改完保存，刷新浏览器即可。

| 想改什么 | 在哪里改 |
| --- | --- |
| 浏览器标题、SEO 描述、社交分享文案 | `index.html` 顶部 `<title>`、`<meta name="description">`、`og:*` |
| 顶部 Logo `~/lin-yizhou_` | `index.html` 搜索 `lin-yizhou`（导航栏 Logo 与页脚各一处） |
| 首屏状态、自我介绍、按钮、三个数字 | `index.html` 的 `<!-- HERO -->` 区域 |
| 终端开机欢迎语 | `index.html` 的 `#terminalOutput`（保留 6 行的节奏可沿用打字动画） |
| 关于我、工作原则、JSON 档案卡 | `index.html` 的 `<!-- ABOUT -->` 区域 |
| 技能分类、技能项与百分比 | `index.html` 的 `<!-- SKILLS -->` 区域；改 `style="--level: 92%"` 即可调整进度条 |
| 项目卡片（标题、简介、成果、标签、技术栈） | `index.html` 的 `<!-- PROJECTS -->` 区域三个 `<article class="project-card">` |
| 项目的界面预览插画（纯 CSS / SVG） | 每个卡片里的 `.project-visual`（纯装饰，`aria-hidden`） |
| 项目案例弹窗（背景、贡献、成果数据） | `index.html` 底部的三个 `<dialog class="case-dialog">` |
| 工作 / 实习 / 教育经历 | `index.html` 的 `<!-- EXPERIENCE -->` 区域 `<ol class="git-log">` |
| 联系区文案、邮箱、微信、GitHub | `index.html` 的 `<!-- CONTACT -->` 区域；同步修改 `href="mailto:..."`、`href="https://github.com/..."` 和 `data-copy="..."` |
| 终端里的命令回答（whoami / skills / contact …） | `assets/js/main.js` 中的 `COMMANDS`、`openProjectFromTerminal` 里的文字 |
| 终端输入提示符里的主机名 `lin-yizhou` | `index.html` 中多处 `tp-host`、`win-title`，以及 `main.js` 的 `CMD_PROMPT` |
| 配色、字体、圆角、容器宽度 | `assets/css/style.css` 顶部 `:root` 的 CSS 变量 |
| 示例声明（上线前删除） | `index.html` 页脚 `<p class="footer-demo">` |

### 上线前逐项检查

- [ ] 把 **林一舟 / Lin Yizhou / lin-yizhou** 全部换成你的姓名、英文名、拼音或昵称（`index.html`、`assets/js/main.js`、`<title>`、`<meta name="author">`、`og:title`）。
- [ ] 替换邮箱 `hello@example.com`、微信 `lin-yizhou-dev`、GitHub `github.com/yourname`（终端输出、联系区链接、`data-copy`、标题栏路径里的 `~/lin-yizhou` 等）。
- [ ] 把示例公司、职位、学校、项目名、时间、业绩数字、技能百分比换成真实内容；**没有做过的项目和数字不要保留**。
- [ ] 修改 `assets/js/main.js` 中与示例经历对应的命令输出（`whoami`、`skills`、`projects`、`experience`、`contact`、`hire`），避免终端回答与页面正文不一致。
- [ ] 删除页脚 `footer-demo` 那段「示例简历」提示，并把 `© 2026 林一舟` 改成你的署名。
- [ ] 检查 `assets/favicon.svg` 是否想保留绿色终端图标（可直接替换成自己的图标）。
- [ ] 想公开显示手机号、微信号、常住地之前，先考虑隐私：公开网页会被搜索引擎和任何人看到。

> 不想自己逐处改？把真实姓名、求职方向、简介、技能、项目、经历、联系方式按你的方式发给我，我可以直接帮你整体替换并重新自检。

---

## 三、部署到 GitHub Pages（人人可访问）

GitHub Pages 对公开仓库免费，部署后网址形如：

- 仓库名 `<你的用户名>.github.io` → `https://<你的用户名>.github.io/`
- 其他仓库名（如 `resume`）→ `https://<你的用户名>.github.io/resume/`

本项目全部使用相对路径，**两种仓库名都能用**。推荐个人主页使用 `<你的用户名>.github.io`，网址更短。

### 方式一：网页上传（不敲命令，最省事）

1. 登录 [GitHub](https://github.com/)，右上角 **+ → New repository**，Visibility 选择 **Public**，填写仓库名，**不要勾选** Add a README / .gitignore / license（保持空仓库），点击 **Create repository**。
2. 在新建的仓库页面点击 **uploading an existing file**（或 **Add file → Upload files**）。
3. 把本项目 `personal-site` 文件夹**里面的内容**（`index.html`、`assets/`、`README.md` 等）拖进上传区域，而不是把 `personal-site` 文件夹本身拖进去。确认 `index.html` 位于仓库根目录。
4. 填写提交说明，点击 **Commit changes**。
5. 进入仓库 **Settings → Pages**：**Build and deployment → Source** 选 **Deploy from a branch**，**Branch** 选 **main**，目录选 **/ (root)**，点击 **Save**。
   - 如果仓库名是 `<你的用户名>.github.io`，有时推送后会自动发布，仍建议到 Pages 页面确认来源为 `main / (root)`。
6. 等待 1–5 分钟（首次部署可能稍久），刷新 **Settings → Pages** 顶部出现的网址。默认 HTTPS 证书会自动签发。

> 网页上传会忽略以点开头的文件（如 `.nojekyll`），不影响本站正常显示。用 Git 推送则会一并提交。

### 方式二：用 Git 推送（本目录已经是 Git 仓库）

我已在 `personal-site` 中初始化好 `main` 分支并完成首次提交。你只需要在 GitHub 新建一个**空仓库**（不要勾选初始化 README），然后把地址告诉我，或者在本目录执行：

```powershell
cd personal-site
git remote add origin https://github.com/<你的用户名>/<仓库名>.git
git push -u origin main
```

- 首次推送若弹出登录窗口，按提示用浏览器登录 GitHub 授权即可（Git Credential Manager）；也可以在 GitHub Desktop 里添加本地仓库后点击 Publish。
- 推送完成后，到仓库 **Settings → Pages** 选择 **Deploy from a branch → main → / (root)**。
- 如果创建仓库时误勾选了 README，需要先合并远端历史：`git pull --rebase origin main --allow-unrelated-histories`，解决冲突后再 `git push -u origin main`。
- 以后每次更新内容，只需 `git add -A`、`git commit -m "update resume"`、`git push`，Pages 会自动重新部署。

### 上线后建议补充

1. 打开 `index.html`，把顶部注释里的 `canonical` 与 `og:url` 替换为正式网址并取消注释；如果想在微信 / 社交平台分享时显示封面，可以再添加：

   ```html
   <meta property="og:image" content="https://<你的用户名>.github.io/assets/img/preview.jpg">
   ```

   （`assets/img/preview.jpg` 目前是示例首页截图，建议换成你自己的首页截图或压缩成 1200×630 的封面。）
2. 用手机流量实际打开一次，确认终端按钮、弹窗、复制、存为 PDF 都正常。
3. 搜索引擎收录需要时间，可主动提交你的网址；GitHub Pages 不提供国内 CDN，如主要面向中国大陆访客，后续可以考虑绑定自定义域名或迁移到国内云静态托管 / EdgeOne 等。

---

## 四、已经实现的功能清单

- **首屏**：状态标签、超大姓名渐变、打字光标、终端开机动画、悬停小贴纸。
- **可交互终端**：点击快捷指令或自己输入命令。支持：
  - `help`、`whoami`、`skills`、`projects`、`experience`、`contact`、`ls`、`date`、`clear`
  - `open pulseboard` / `open inkflow` / `open triploom` 直接从终端打开对应案例弹窗
  - `↑ / ↓` 翻阅历史命令、`Tab` 补全命令、`Ctrl + L` 清屏
  - 彩蛋：`sudo`、`rm -rf /`、`cd`、`hello`、`hire-me`、`exit`、`echo`、`cat about.md`
  - 未知命令会像真实 shell 一样提示 `command not found`，输入内容以纯文本输出（不会执行 HTML）。
- **项目案例弹窗**：原生 `<dialog>`，支持点击遮罩、Esc、关闭按钮与底部按钮关闭；关闭后焦点回到触发按钮；内容超出时内部滚动。
- **技能进度条**：滚动进入视口时从 0 动画增长，数字与长度由 `--level` 控制。
- **联系区**：一键复制邮箱 / 微信号并弹出终端风 Toast；`mailto:` 一键唤起邮件客户端；终端风候选人匹配度演示。
- **导航**：吸顶毛玻璃、滚动进度条、当前版块高亮；移动端汉堡菜单支持点击外部与 Esc 关闭。
- **存为 PDF / 打印**：点击右上角「存为 PDF」调用浏览器打印。打印样式会自动隐藏终端、插画、按钮与深色背景，切换为干净的浅色 A4 简历。已在 Chrome 中验证：A4 共 **2 页**，项目卡片不会从中间被切断。
- **动效降级**：系统开启「减少动态效果」时，关闭打字动画、进度条动画、路线流动与滚动入场，内容直接可见。
- **无 JS 降级**：所有正文、技能条、项目描述与联系方式在禁用 JavaScript 时依然可见。

---

## 五、目录结构

```text
personal-site/
├── index.html                 # 页面语义结构、全部文案与三个案例弹窗
├── README.md                  # 本说明
├── .nojekyll                  # 告诉 GitHub Pages 不要用 Jekyll 处理
├── .gitignore
└── assets/
    ├── favicon.svg            # 终端提示符 favicon（内联手绘 SVG）
    ├── css/
    │   └── style.css          # 全部样式：设计变量、动效、响应式、打印
    ├── js/
    │   └── main.js            # 原生 JS：终端、弹窗、复制、导航、滚动动效
    ├── fonts/
    │   ├── jetbrains-mono-latin-400/700-normal.woff2   # 终端等宽字体
    │   ├── space-grotesk-latin-400/500/700-normal.woff2 # 西文与数字展示字体
    │   └── *-LICENSE.txt      # 字体各自的 SIL Open Font License
    └── img/
        └── preview.jpg        # README / 社交分享用预览图（不参与页面渲染）
```

**字体说明**：JetBrains Mono 与 Space Grotesk 均以 SIL OFL 授权自托管（仅拉丁字符子集，体积小），中文自动使用系统字体（PingFang SC / 微软雅黑 / Noto Sans SC 等），不请求任何第三方字体或统计服务。如果你要换字体，修改 `assets/css/style.css` 顶部的 `@font-face` 与 `--font-*` 变量即可。

## 六、常见问题

**Q：为什么部署后打开是 404？**
A：等 1–5 分钟；确认 Settings → Pages 已保存，分支是 `main`、目录是 `/ (root)`；确认 `index.html` 在仓库根目录而不是在子文件夹。刚推送后 Pages 首次构建需要时间。

**Q：改完内容页面没变化？**
A：浏览器强刷（`Ctrl + F5`）或等待 GitHub Pages 重新构建完成；也可以在仓库 **Actions** 里查看 `pages build and deployment` 状态。

**Q：打印 PDF 时中文或颜色异常？**
A：推荐用 Chrome 或 Edge，打印目标选「另存为 PDF」，纸张 A4，边距默认，勾选「背景图形」。深色背景与终端等装饰会在打印版中自动隐藏，属于预期行为。

**Q：想加博客、下载 PDF 简历文件、访问统计或自定义域名？**
A：可以在此结构上扩展，或使用自定义域名（仓库 Settings → Pages → Custom domain），或接入 Cloudflare 等统计。需要时告诉我即可。
