# 陈志盛个人学术主页

面向福州大学计算机与大数据学院陈志盛讲师的中英双语学术主页。项目使用 Astro、TypeScript 和静态 CSS，GitHub Actions 构建并发布到 GitHub Pages。首页默认为中文，英文站位于 `/en/`，每个栏目均有对应的语言页面。

## 在原仓库应用本次改版

本次改版基于 `fzu-czs/fzu-czs.github.io` 的 `4875f52b9e3355b2937a3e13b9aa9253456aaf41`。保留原 GitHub Actions 工作流、依赖、页面地址和学术记录。请在原仓库的新分支上应用改动。若仓库已有更新，先核对差异，尤其是 `src/data/profile.json` 中的个人资料。本次更新调整了双语简介和研究方向，在研究方向页增加了文献链接。

首页的芯片主视觉和三幅论文缩略图用于装饰，不代表实物、论文原图或实验结果。主视觉位于 `public/images/microfluidic-chip.webp`。论文缩略图按成果 ID 在 `src/components/PublicationRow.astro` 中关联，未配置插图的成果可直接用文字展示。

## 本地启动与检查

安装 Node.js 24 LTS，在含有 `package.json` 的仓库根目录运行下列命令。终端会显示本地访问地址，默认端口为 4321。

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
| `biography.json` | 原履历数据归档，网站不展示 |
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

首页使用 `profile.json` 中的 `homeIntro` 双语短简介。个人简介页面使用 `bio` 的双语段落。简介中的 `{patents}` 在构建时统计已授权且发明人名单中含本人姓名的专利。首页和个人简介页保留当前单位及职称，不展示教育和工作履历。

`research.json` 的 `architectures` 分别介绍连续流和全可编程阀阵列生物芯片。`papers` 引用 `publications.json` 中的成果 ID。方向页自动显示发表载体、年份及录用状态。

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
- `status` 取 `accepted` 或 `published`。已录用的会议条目可用会议年份，待出版确认后更新状态和卷期或页码。录用状态以内容文件中的记录为准。
- `ccf` 支持 `A`、`B`、`C`、`T1`、`T2`。分类沿用简历记录。若没有对应级别，可省略字段。
- 在线发表年份与正式卷期年份不同时，`year` 用于列表排序，`issueYear` 用于 BibTeX 的正式卷期引用。可用双语 `yearNote` 说明两个年份。
- `doi` 填写不带网址前缀的 DOI。已经核对的论文页、代码或会议议程分别放到 `paper`、`code`、`program`。空字段会隐藏，BibTeX 由记录自动生成。
- `featured: true` 将成果纳入首页，默认显示前三项，其余可展开查看。筛选选项会随数据自动更新，在中英文之间切换时会保留当前筛选条件。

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
- 首页先显示 `featured: true` 的未注明日期的消息，再按日期列出近期动态。桌面端最多展示五条，手机端最多展示三条。动态页支持使用 `?topic=patent` 等参数分享分类。

获奖记录写入 `honors.json`，类别为 `research`、`scholarship` 或 `campus`。只有年份得到确认时才填写 `year`。

### 替换照片

将经过公开确认的照片放到 `public/images/`。推荐使用约 300 至 600 像素宽的竖版 WebP，导出时移除 EXIF 等元数据。在 `profile.json` 的 `portrait` 更新图片相对路径和实际像素尺寸。当前照片由简历内嵌照片提取，页面分享图片也由这个字段生成。

### 添加课程和学生

`teaching.json` 提供 `undergraduate`、`graduate`、`resources`、`labs`、`competitions`。对应模块数组为空时，页面隐藏该模块。

`students.json` 提供 `current`、`alumni`、`undergraduate`、`research`、`competitions`。在对应数组添加学生或成果记录，其中 `title` 为公开姓名或成果标题，`description` 可写研究方向、指导情况或成果摘要。可选的 `image` 包含相对于 `public/` 的 `path`、双语 `alt` 及真实尺寸 `width`、`height`。可选的 `links` 每项包含双语 `label` 和 `url`。在公开仓库提交前，请核对学生本人同意公开的内容。

公开讲义可放入 `public/documents/`，资源的链接填写形如 `/documents/lecture-01.pdf` 的站内路径。学生和教学的空模块可在获得资料后独立补充。

### 修改配色与导航

在 `src/styles/global.css` 顶部修改 CSS 变量。每个 `light-dark()` 的第一项为浅色值，第二项为深色值。`--primary` 控制主按钮和品牌色，`--accent` 控制链接与标记，首页背景和响应式布局在 `src/styles/home.css` 中，导航样式在 `src/styles/header.css` 中。修改后用两种主题检查文字可读性。

编辑 `site.json` 的 `navigation` 可调整栏目顺序。桌面端的科学研究、教学与培养两组子菜单在 `src/components/Header.astro` 的 `groups` 中配置。手机菜单按原始顺序展示所有栏目。栏目标题和摘要可在 `pages` 修改。创建全新的一级页面时，需要添加路由及页面模板。

## 发布到原 GitHub Pages 站点

先在工作分支检查改动。仓库的现有工作流会在合并到 `main` 后构建并发布正式站点。检查 `.github/workflows/deploy.yml` 时请保留原有配置和权限。可以在本地用以下命令预览网页并验证正式域名元数据。

```bash
npm ci
npm run check
SITE_URL=https://fzu-czs.github.io npm run build
SITE_URL=https://fzu-czs.github.io npm run verify
npm run preview
```

切换中英文时检查成果筛选项、动态分类和锚点是否保留。可用 `/publications/?status=accepted`、`/news/?topic=patent` 及 `/en/research/#microfluidics` 做抽查。确认内容无误后再合并工作分支。若需回退，可在原仓库撤销本次合并。
