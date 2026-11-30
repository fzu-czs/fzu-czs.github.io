# 陈志盛个人学术主页

面向福州大学计算机与大数据学院陈志盛讲师的中英双语学术主页。项目使用 Astro、TypeScript 和静态 CSS，GitHub Actions 构建并发布到 GitHub Pages。首页默认为中文，英文站位于 `/en/`，每个栏目均有对应的语言页面。

## 本地启动与检查

安装 Node.js 24 LTS，在含有 `package.json` 的 `academic-homepage` 目录运行下列命令。终端会显示本地访问地址，默认端口为 4321。

```bash
npm ci
npm run dev
```

提交内容前运行类型检查与静态构建。验证脚本会检查双语路由、内部链接与锚点、BibTeX 文件、SEO 元数据和公开文件。

```bash
npm run check
npm run build
npm run verify
npm run preview
```

如果要在本地检查正式域名和仓库子路径，在构建和验证时使用相同的 `SITE_URL` 和 `BASE_PATH`。以站点 `https://username.github.io/academic-homepage/` 为例，前者填写 `https://username.github.io`，后者填写 `/academic-homepage`。用户站点根路径留空即可。Windows PowerShell 可用 `$env:SITE_URL = "https://username.github.io"` 和 `$env:BASE_PATH = "/academic-homepage"` 设置。正式部署会从 Pages 自动获取这两个值。

## 内容文件

按 UTF-8 编辑 `src/data/` 中的 JSON。双语文本使用 `zh` 和 `en` 两个字段。新增条目会随下次构建进入对应页面。

| 文件 | 可编辑内容 |
| --- | --- |
| `profile.json` | 姓名、职称、单位、简介、照片路径、学术链接和联系文案 |
| `biography.json` | 教育、博士后、工作与学术服务时间轴 |
| `research.json` | 研究方向、主题和简介 |
| `publications.json` | 期刊论文、会议论文、专著章节及引用信息 |
| `projects.json` | 科研项目、来源、执行期和本人角色 |
| `patents.json` | 专利申请、发明人排序与授权记录 |
| `teaching.json` | 课程、教学资源、课程实验和竞赛指导 |
| `students.json` | 研究生、本科科研指导、学生成果与竞赛 |
| `honors.json` | 奖项、类别和已确认的获奖年份 |
| `news.json` | 动态、日期和关联成果 |
| `site.json` | 导航顺序、栏目名称和页面描述 |

### 更新简介与学术链接

编辑 `profile.json` 的 `headline` 和 `bio`。首页和个人简介页均使用 `bio` 的双语段落。工作与教育履历在 `biography.json` 中更新，`from` 和 `to` 使用 `YYYY-MM`。现任职务可省略 `to`。学术服务使用 `category: "service"`，首条记录加入后对应模块才会显示。

学术平台入口由 `profile.json` 的 `links` 生成。取得并核对 Google Scholar、GitHub 或 ResearchGate 的个人主页后，可加入包含 `label` 和 `url` 的记录。当前学院英文名称采用福州大学英文官网的两院合署名称。[福州大学英文院系目录](https://en.fzu.edu.cn/School.htm)

### 增加学术成果

在 `publications.json` 复制一条结构相近的记录，使用唯一的 `id`。下例对应站点中的 DATE 2027 录用论文。

```json
{
  "id": "pan-2027-sdfls",
  "title": "SDFLS: Scalable Dual-Flow-Layer Architecture Synthesis for Continuous-Flow Microfluidic Biochips",
  "language": "en",
  "authors": [
    {"name": "Feng Pan", "coFirst": true},
    {"name": "Zhisheng Chen", "coFirst": true},
    {"name": "Genggeng Liu", "corresponding": true},
    {"name": "Zhe Lin"}
  ],
  "year": 2027,
  "venue": "DATE",
  "venueName": "Proceedings of the Design, Automation and Test in Europe Conference",
  "kind": "conference",
  "status": "accepted",
  "ccf": "B",
  "featured": true
}
```

- 按原顺序填写 `authors`。如有对应标记，填写 `coFirst` 或 `corresponding`。
- `kind` 取 `journal`、`conference` 或 `chapter`。期刊用 `volume`、`issue`、`pages` 或 `articleNumber`。书章用 `venueName` 填书名，用 `publisher` 填出版社。
- `status` 取 `accepted` 或 `published`。已录用的会议条目可用会议年份，待出版确认后更新状态和卷期或页码。当前两篇录用记录按简历状态展示。
- `ccf` 支持 `A`、`B`、`C`、`T1`、`T2`。分类沿用简历记录。若没有对应级别，可省略字段。
- 在线发表年份与正式卷期年份不同时，`year` 用于列表排序，`issueYear` 用于 BibTeX 的正式卷期引用。可用双语 `yearNote` 说明两个年份。
- `doi` 填写不带网址前缀的 DOI。已经核对的论文页、代码或会议议程分别放到 `paper`、`code`、`program`。空字段会隐藏，BibTeX 由记录自动生成。
- `featured: true` 将成果纳入首页。筛选选项会随数据自动更新，在中英文之间切换时会保留当前筛选条件。

### 增加科研项目与专利

在 `projects.json` 增加一条记录。以下示例为已收录的博士后科学基金项目。

```json
{
  "id": "2024M751778",
  "title": {"zh": "面向FPVA生物芯片的智能清洗优化研究", "en": "Intelligent Wash Optimization for FPVA Biochips"},
  "sponsor": {"zh": "中国博士后科学基金", "en": "China Postdoctoral Science Foundation"},
  "type": {"zh": "面上项目", "en": "General Program"},
  "from": "2024-08",
  "to": "2026-07",
  "role": "lead"
}
```

`id` 填写项目编号，`role` 使用 `lead` 表示主持，`key` 表示项目骨干，`participant` 表示参与。

更新 `patents.json` 时，填写申请号与本人 `inventorRank`，核对后的发明人完整顺序填入 `inventors`。状态支持 `filed`、`unverified` 和 `granted`。使用 `granted` 时同时填写已核实的 `grantNumber` 和 `recordUrl`。

### 更新学术动态与荣誉

在 `news.json` 增加唯一 `id`、双语 `title` 和可选 `description`。类型 `category` 可用 `acceptance`、`publication`、`project`、`conference`、`exchange`、`student-research` 或 `competition`。

- `date` 可填写已证实的 `YYYY`、`YYYY-MM` 或 `YYYY-MM-DD`。仅知道会议年份时，可用 `context` 写会议名称和年份。录用消息可省略日期，时间轴按已知日期倒序展示。
- `publicationId` 或 `projectId` 使用对应数据文件中的 `id`，页面会生成栏目内链接。外部来源可写入 `link`。
- `featured: true` 让该动态进入首页。同批首页动态按 `news.json` 的排列顺序显示。

获奖记录写入 `honors.json`，类别为 `research`、`scholarship` 或 `campus`。只有年份得到确认时才填写 `year`。

### 替换照片

将经过公开确认的照片放到 `public/images/`。推荐使用约 300 至 600 像素宽的竖版 WebP，导出时移除 EXIF 等元数据。在 `profile.json` 的 `portrait` 更新图片相对路径和实际像素尺寸。当前照片由简历内嵌照片提取，页面分享图片也由这个字段生成。

### 添加课程和学生

`teaching.json` 提供 `undergraduate`、`graduate`、`resources`、`labs`、`competitions`。对应模块数组为空时，页面隐藏该模块。

`students.json` 提供 `current`、`alumni`、`undergraduate`、`research`、`competitions`。在对应数组添加学生或成果记录，其中 `title` 为公开姓名或成果标题，`description` 可写研究方向、指导情况或成果摘要。可选的 `image` 包含相对于 `public/` 的 `path`、双语 `alt` 及真实尺寸 `width`、`height`。可选的 `links` 每项包含双语 `label` 和 `url`。在公开仓库提交前，请核对学生本人同意公开的内容。

公开讲义可放入 `public/documents/`，资源的链接填写形如 `/documents/lecture-01.pdf` 的站内路径。学生和教学的空模块可在获得资料后独立补充。

### 修改配色与导航

在 `src/styles/global.css` 顶部修改 CSS 变量。每个 `light-dark()` 的第一项为浅色值，第二项为深色值。`--primary` 控制主按钮和品牌色，`--accent` 控制链接与标记，`--canvas` 控制首页浅底区域。修改后用两种主题检查文字可读性。

编辑 `site.json` 的 `navigation` 可调整顶部栏目顺序，也可从数组移除某个入口。原有页面地址仍可访问。栏目标题和摘要可在 `pages` 修改。创建全新的一级页面时，需要添加路由及页面模板。

## 发布到 GitHub Pages

仓库与 Pages 发布由具备 GitHub 仓库管理权限的账号完成。新建公开仓库时，把名称设为实际用户名加 `.github.io`，访问地址即 `https://<用户名>.github.io/`。如果该用户站点已用于其他项目，可创建名为 `academic-homepage` 的公开仓库，使用 `https://<用户名>.github.io/academic-homepage/`。工作流会自动适配两种地址。[Astro 的 GitHub Pages 部署说明](https://docs.astro.build/en/guides/deploy/github/)

1. 将压缩包解压，进入含 `package.json` 的目录。确保仓库根目录同时包含 `src/`、`public/`、`package-lock.json` 和 `.github/workflows/deploy.yml`。
2. 在 GitHub 创建空的公开仓库。以下命令适用于新仓库，把示例远程地址替换成自己的实际仓库。

```bash
git init -b main
git add .
git diff --cached --name-only
git commit -m "Create bilingual academic homepage"
git remote add origin https://github.com/USERNAME/USERNAME.github.io.git
git push -u origin main
```

3. 打开仓库的 **Settings → Pages → Build and deployment → Source**，选 **GitHub Actions**。如果首次推送触发的任务早于设置，在 **Actions → Deploy academic homepage → Run workflow** 手动触发一次。以后推送到 `main` 就会构建和部署。[GitHub Pages 发布源设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. 工作流成功后，从 **Settings → Pages** 复制公开地址。使用未登录 GitHub 的浏览器无痕窗口打开首页、英文页与成果页，确认可以直接浏览。还可访问 `sitemap.xml` 和 `robots.txt` 检查正式域名。

更新内容时，也可以直接在 GitHub 网页编辑对应的 JSON 文件并提交到 `main`。本地更新可执行下列命令。

```bash
git add src/data
git commit -m "Update academic homepage content"
git push
```

原始简历应存放在项目目录之外。提交前检查暂存文件列表，仅发布经过筛选的内容和处理后的公开照片。

## 绑定自定义域名

1. 在 GitHub 账号的 **Settings → Pages** 中验证已持有的域名，根据页面给出的值在 DNS 中添加 TXT 记录。
2. 在仓库 **Settings → Pages → Custom domain** 填写要使用的域名。如果使用 `academic.example.com`，在域名服务商处为 `academic` 创建 CNAME，目标填写 `<用户名>.github.io`。如果使用根域名，按 GitHub 文档配置 A、ALIAS 或 ANAME 记录。
3. DNS 校验通过后勾选 **Enforce HTTPS**。再次运行部署工作流，让 canonical、站点地图和 Open Graph 数据使用新域名。
4. 在无痕窗口检查新域名中英文页面，再把新的站点地图地址提交给 Google Search Console 或 Bing Webmaster Tools。GitHub Actions 发布的站点通过 Pages 设置管理域名。[GitHub Pages 自定义域名文档](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)
