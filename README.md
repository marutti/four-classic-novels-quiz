# 四大名著青少年常识答题器

面向青少年的四大名著常识答题纯前端网页应用。通过轻量、流畅的逐题答题体验，帮助青少年在游戏化的互动中积累四大名著相关的文学、历史与文化知识。

---

## 产品截图

> MVP 阶段界面简洁干净，无配图。四选一单选题，即时反馈，手动翻页。

- **首页**：名著选择（2×2 卡片布局，仅西游记可用，其余标记「即将开放」）
- **答题页**：顶部进度条 + 分类/难度标签 + 题目 + 四选项（随机排列）+ 即时对错反馈 + 简短/详细解析
- **结果页**：正确率 + 对错圆点速览 + 鼓励文案 + 回顾错题 / 再来一轮 / 分享成绩
- **回顾页**：逐题查看题目、选项、正确答案、用户选择和解析

---

## 快速开始

### 环境要求

- **Node.js** >= 18
- **npm** >= 9

### 安装与运行

```bash
# 1. 克隆仓库
git clone <repo-url> && cd Big4

# 2. 安装依赖
npm install

# 3. 启动开发服务器
npm run dev

# 4. 浏览器访问
# http://localhost:5173
```

### 构建生产版本

```bash
npm run build    # 构建产物位于 dist/
npm run preview  # 本地预览生产构建
```

---

## 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 前端框架 | React | 18.3.1 |
| 构建工具 | Vite | 6.0.7 |
| 样式方案 | TailwindCSS | 3.4.17 |
| 题库存储 | 本地 JS 文件 | - |
| 数据埋点 | localStorage | - |
| 运行时依赖 | react, react-dom | - |

---

## 项目结构

```
Big4/
├── public/
│   └── favicon.svg                # 网站图标
├── src/
│   ├── components/                # 可复用组件
│   │   ├── ConfirmDialog.jsx      # 确认对话框
│   │   ├── ProgressBar.jsx        # 进度条
│   │   ├── ShareCard.jsx          # 分享卡片
│   │   └── Toast.jsx              # 轻提示
│   ├── data/                      # 题库数据
│   │   ├── index.js               # 题库入口 & 配置
│   │   └── xiyouji.js             # 西游记 100 题
│   ├── pages/                     # 页面组件
│   │   ├── HomePage.jsx           # 首页（名著选择）
│   │   ├── QuizPage.jsx           # 答题页（核心流程）
│   │   ├── ResultPage.jsx         # 结果页（成绩总结）
│   │   └── ReviewPage.jsx         # 回顾页（逐题复盘）
│   ├── types/                     # 类型定义
│   │   └── index.js               # JSDoc 类型
│   ├── utils/                     # 工具函数
│   │   ├── quiz.js                # 答题逻辑
│   │   └── storage.js             # localStorage 封装
│   ├── App.jsx                    # 根组件（状态管理 + 路由）
│   ├── index.css                  # 全局样式
│   └── main.jsx                   # 入口文件
├── test/                          # 待入库题库（旧格式）
├── docs/                          # 项目文档
├── devlog/                        # 开发日志
├── index.html                     # HTML 入口
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

---

## 核心特性

### 答题流程

- **高内聚出题逻辑**：按 4:3:3 难度比例（初级 4 题 / 中级 3 题 / 高级 3 题）抽题，不足时自动补位
- **去重机制**：localStorage 记录最近 3 轮题目 ID，避免短期重复出题
- **选项随机化**：每次展示时 Fisher-Yates 洗牌算法打乱选项顺序
- **不可回退**：顺序作答，不可跳题，手动翻页
- **即时反馈**：选中后立即高亮对错，显示简短解析，详细解析可点击展开
- **中途退出确认**：弹出确认对话框，防止误操作丢失进度

### 结果与分享

- 五档鼓励语（100% / ≥80% / ≥60% / ≥40% / <40%）
- 对错圆点速览列表
- 逐题回顾功能，支持前后翻页
- 成绩分享卡片（HTML → Canvas → PNG 保存）

### 数据埋点

匿名 localStorage 统计：总轮数、完成率、每题正确率、停留时长、重玩次数、分享次数。

---

## 文档索引

| 文档 | 说明 |
|------|------|
| [README.md](./README.md) | 项目总览（本文档） |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | 架构设计文档 |
| [PRD.md](./PRD.md) | 产品需求文档 |
| [ROADMAP.md](./ROADMAP.md) | 开发路线图 |
| [AGENTS.md](./AGENTS.md) | AI 编码助手指南 |

---

## License

MIT
