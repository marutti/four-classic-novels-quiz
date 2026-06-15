# ARCHITECTURE.md — 四大名著答题器 架构设计文档

> 版本：v0.1.0 | 日期：2026-06-15 | 状态：MVP

---

## 目录

1. [总体架构](#一总体架构)
2. [组件树与页面路由](#二组件树与页面路由)
3. [数据流设计](#三数据流设计)
4. [核心模块详解](#四核心模块详解)
5. [题目数据结构](#五题目数据结构)
6. [出题算法](#六出题算法)
7. [样式体系](#七样式体系)
8. [构建与部署](#八构建与部署)

---

## 一、总体架构

本项目为**纯前端单页应用（SPA）**，无后端、无 API、无数据库。所有题目数据打包到前端 JS bundle 中，用户答题数据通过 localStorage 匿名存储在浏览器端。

```
┌─────────────────────────────────────────────────┐
│                   浏览器                          │
│  ┌───────────────────────────────────────────┐  │
│  │           React 18 SPA                     │  │
│  │  ┌─────────┐  ┌─────────┐  ┌──────────┐  │  │
│  │  │  Pages  │  │Components│  │  Utils   │  │  │
│  │  │  (4页)  │  │  (4个)   │  │  (2个)   │  │  │
│  │  └────┬────┘  └────┬────┘  └────┬─────┘  │  │
│  │       └─────────────┼────────────┘        │  │
│  │              ┌──────┴──────┐              │  │
│  │              │   App.jsx   │              │  │
│  │              │ (状态管理)   │              │  │
│  │              └──────┬──────┘              │  │
│  │                     │                     │  │
│  │  ┌──────────────────┴──────────────┐     │  │
│  │  │         Data Layer              │     │  │
│  │  │  ┌──────────┐ ┌──────────────┐ │     │  │
│  │  │  │data/*.js │ │localStorage  │ │     │  │
│  │  │  │ (题库)   │ │  (埋点数据)  │ │     │  │
│  │  │  └──────────┘ └──────────────┘ │     │  │
│  │  └─────────────────────────────────┘     │  │
│  └───────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
```

### 架构特点

| 特性 | 说明 |
|------|------|
| **零服务端依赖** | 纯静态资源，可部署到任何静态托管服务（Vercel / Netlify / GitHub Pages） |
| **状态管理内聚** | 所有全局状态集中在 App.jsx，通过 props 向下传递，无外部状态库 |
| **题库与代码分离** | 题目数据独立存放在 `src/data/` 目录，添加新题库无需修改核心逻辑 |
| **匿名数据埋点** | localStorage 收集使用数据，无用户隐私问题 |
| **移动端优先** | TailwindCSS 响应式设计，以手机竖屏为主要目标 |

---

## 二、组件树与页面路由

本项目不使用 react-router，App.jsx 通过 `page` 状态变量手动控制页面切换。

### 组件树

```
main.jsx
 └── App.jsx  (page 状态: 'home' | 'quiz' | 'result' | 'review')
      ├── Toast                        (全局轻提示)
      │
      ├── [page='home']  HomePage      (首页)
      │
      ├── [page='quiz']  QuizPage      (答题页)
      │    ├── ProgressBar             (进度条)
      │    └── ConfirmDialog           (退出确认弹窗)
      │
      ├── [page='result'] ResultPage   (结果页)
      │    └── ShareCard               (分享卡片弹窗)
      │
      └── [page='review'] ReviewPage   (回顾页)
```

### 页面生命周期（状态流转）

```
  home ──(startQuiz)──> quiz ──(nextQuestion ×10)──> result ──(replay)──> quiz
    ^                      │                            │
    │                      │ (handleExit)                │ (goToReview)
    │                      v                            v
    └──────(goHome)──── home                     review ──(onBack)──> home
```

**关键状态变量（App.jsx）**：

| 变量 | 类型 | 说明 |
|------|------|------|
| `page` | `'home' \| 'quiz' \| 'result' \| 'review'` | 当前页面 |
| `selectedNovel` | `string \| null` | 选中的名著 ID |
| `quizData` | `QuizState \| null` | 答题核心状态（题目列表、当前索引、答案等） |
| `toast` | `{ message, duration } \| null` | 全局 Toast 消息 |

---

## 三、数据流设计

### 3.1 单向数据流

```
用户操作 ──> 事件回调 ──> App.jsx setState ──> props 传递给子组件 ──> 重新渲染
```

所有状态变更由 App.jsx 中的 `useCallback` 函数统一处理：

| 函数 | 触发场景 | 状态变更 |
|------|----------|----------|
| `startQuiz(novel)` | 用户点击可用的名著卡片 | 设置 quizData → 切换到 quiz 页 |
| `answerQuestion(answer)` | 用户点击选项 | 追加 userAnswers，设置 showFeedback=true |
| `nextQuestion()` | 用户点击"下一题" | 推进 currentIndex 或切换到 result 页 |
| `replayQuiz()` | 用户点击"再来一轮" | 重新调用 startQuiz |
| `goHome()` | 用户点击返回主页 | 清空状态，切换到 home 页 |
| `goToReview()` | 用户点击"回顾错题" | 切换到 review 页 |
| `showToast(msg)` | 各组件需要提示时 | 设置 toast 消息 |

### 3.2 QuizState 结构

```typescript
{
  questions: Question[];      // 本轮 10 道题目
  currentIndex: number;       // 当前题目索引 (0-9)
  userAnswers: string[];      // 用户已提交的答案数组
  showFeedback: boolean;      // 是否显示答题反馈（选完答案后为 true）
  startTime: number;          // 本轮开始时间戳 (Date.now())
  selectedNovel: string;      // 所选名著 ID
}
```

### 3.3 Props 传递关系

```
App.jsx
 ├──> HomePage:     { onStartQuiz, onShowToast }
 ├──> QuizPage:     { quizData, onAnswer, onNext, onExit }
 ├──> ResultPage:   { quizData, onReplay, onGoHome, onReview, onShowToast }
 ├──> ReviewPage:   { quizData, onBack }
 └──> Toast:        { message }
```

---

## 四、核心模块详解

### 4.1 入口文件 — [main.jsx](file:///h:/CC_Project/Big4/src/main.jsx)

React 18 `createRoot` API 挂载 App 组件到 `#root` DOM 节点，包裹 `<StrictMode>`。

### 4.2 根组件 — [App.jsx](file:///h:/CC_Project/Big4/src/App.jsx)

**职责**：全局状态管理 + 页面路由 + 出题逻辑协调。

**出题流程（startQuiz）**：
1. 从 `questionData[novel]` 获取对应题库
2. 从 localStorage 获取最近 3 轮题目 ID，调用 `excludeRecentQuestions` 过滤
3. 调用 `selectQuestionsByDifficulty` 按 4:3:3 难度比例抽题
4. 若选出的题目不足 10 道（某难度题库不足），用其余题目补位
5. 初始化 QuizState，调用 `storage.recordRoundStart()`

**答题结束流程（nextQuestion 最后一题时）**：
1. 将本轮题目 ID 存入 localStorage 近期记录
2. 统计正确题数，调用 `storage.recordRoundComplete()`
3. 逐题记录正确/错误到 `storage.recordQuestionAnswer()`
4. 切换到 result 页

### 4.3 页面组件

#### HomePage — [HomePage.jsx](file:///h:/CC_Project/Big4/src/pages/HomePage.jsx)

- 展示 2×2 名著选择卡片网格
- 遍历 `novels` 数组渲染，`available: true` 的卡片可点击，其余触发 Toast 提示
- 按 `themeColor` 设置卡片边框颜色

#### QuizPage — [QuizPage.jsx](file:///h:/CC_Project/Big4/src/pages/QuizPage.jsx)

- **答题核心页**，管理答题交互
- 使用 `useMemo` + `shuffleArray` 在每次题目切换时重新洗牌选项（key 为 `question.id`）
- `getOptionStyle()` 函数根据状态计算选项样式：默认 / 悬浮 / 正确高亮 / 错误高亮 / 置灰
- 选项状态机：`未选 → 已选(showFeedback) → 点击下一题 → 下一题(未选)`
- 「查看详细解析」为可折叠区域
- 退出按钮触发 `ConfirmDialog`

#### ResultPage — [ResultPage.jsx](file:///h:/CC_Project/Big4/src/pages/ResultPage.jsx)

- 计算 `correctCount` 和 `correctRate`
- 调用 `getEncouragementText()` 生成鼓励文案
- 渲染对错圆点列表（绿底白字 = 正确，红底白字 = 错误）
- 点击「分享成绩」开关闭 ShareCard 弹窗

#### ReviewPage — [ReviewPage.jsx](file:///h:/CC_Project/Big4/src/pages/ReviewPage.jsx)

- 使用本地 `currentIndex` 状态管理翻页（0 ~ 9）
- 顶部圆点指示器：当前题目扩宽高亮，已答题显示对错颜色
- 选项区域根据正确答案和用户选择组合高亮（正确选项绿色、错误选择红色）
- 解析区域支持折叠/展开详细解析

### 4.4 通用组件

| 组件 | 文件 | Props | 功能 |
|------|------|-------|------|
| **ProgressBar** | [ProgressBar.jsx](file:///h:/CC_Project/Big4/src/components/ProgressBar.jsx) | `current, total` | 显示"第 X / Y 题"文字 + 百分比进度条，300ms 动画过渡 |
| **ConfirmDialog** | [ConfirmDialog.jsx](file:///h:/CC_Project/Big4/src/components/ConfirmDialog.jsx) | `isOpen, title, message, onConfirm, onCancel` | 模态确认弹窗，半透明蒙层 + 白底卡片 + 取消/确定按钮，`isOpen=false` 时返回 null |
| **Toast** | [Toast.jsx](file:///h:/CC_Project/Big4/src/components/Toast.jsx) | `message` | 固定在页面顶部居中的深色圆角提示框，由 App.jsx 控制显示/隐藏（setTimeout 自动消失） |
| **ShareCard** | [ShareCard.jsx](file:///h:/CC_Project/Big4/src/components/ShareCard.jsx) | `correctCount, totalCount, correctRate, encouragement, novel, onClose` | 全屏半透明遮罩 + 分享卡片，显示成绩信息，支持保存为 PNG（HTML → XMLSerializer → SVG Data URL → Canvas → PNG download） |

### 4.5 工具模块

#### quiz.js — [quiz.js](file:///h:/CC_Project/Big4/src/utils/quiz.js)

| 导出函数 | 参数 | 返回值 | 说明 |
|----------|------|--------|------|
| `shuffleArray(array)` | `any[]` | `any[]` | Fisher-Yates 原地洗牌（实际返回新数组） |
| `selectQuestionsByDifficulty(questions, count, ratio)` | `Question[], number, {junior,middle,senior}` | `Question[]` | 按难度比例抽题，不足时补位，最终洗牌返回 |
| `excludeRecentQuestions(questions, recentIds)` | `Question[], number[]` | `Question[]` | 过滤掉近期已出现的题目 |
| `getEncouragementText(correctRate)` | `number` (0-100) | `string` | 五档鼓励文案 |
| `formatDuration(ms)` | `number` | `string` | 毫秒转"X分Y秒"格式 |

#### storage.js — [storage.js](file:///h:/CC_Project/Big4/src/utils/storage.js)

| 方法 | 说明 | 数据结构 |
|------|------|----------|
| `getRecentQuestions()` | 获取最近 3 轮题目 ID 列表 | `number[][]` |
| `addRecentQuestions(ids)` | 追加一轮题目 ID，超出 3 轮则移除最早记录 | 维护 `MAX_RECENT_ROUNDS=3` 的队列 |
| `getStats()` | 获取或初始化统计数据 | `Stats` 对象 |
| `recordQuestionAnswer(id, isCorrect, timeSpent)` | 记录单题答对/答错和耗时 | 更新 `questionStats[id]` |
| `recordRoundStart()` | 记录新轮次开始 | `totalRounds++` |
| `recordRoundComplete(correctCount, total)` | 记录轮次完成 | `completedRounds++`，累加正确数 |
| `recordReplay()` | 记录重玩次数 | `replayCount++` |
| `recordShare()` | 记录分享次数 | `shareCount++` |

**Stats 数据结构**：
```typescript
{
  totalRounds: number;
  completedRounds: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  questionStats: Record<number, { times: number; correct: number; totalTime: number }>;
  replayCount: number;
  shareCount: number;
}
```

### 4.6 数据层

#### data/index.js — [index.js](file:///h:/CC_Project/Big4/src/data/index.js)

导出三个核心配置：

1. **`questionData`**：题库字典，key 为名著名称，value 为题目数组。当前仅含 `西游记`。
2. **`novels`**：四部名著的配置数组，每项含 `id / name / available / themeColor / description`。
3. **`difficultyColors`**：三级难度颜色映射（初级绿 / 中级橙 / 高级红）。
4. **`categoryColors`**：12 种题目分类颜色映射（用于视觉区分，当前代码未在组件中使用，预留给后续迭代）。

#### data/xiyouji.js — [xiyouji.js](file:///h:/CC_Project/Big4/src/data/xiyouji.js)

西游记 100 道题目，由 JS 数组导出，按类别和难度组织：
- 初级：作品简介（4题）、取经团队（4题）、妖魔鬼怪（4题）、神佛（4题）、经典回目（4题）
- 中级：妖魔鬼怪（3题）、神佛（3题）、法宝法术（3题）、经典回目（3题）、八十一难（3题）
- 高级：取经团队、作品情节、作品地理、家族/势力关系、绰号/外号、文学文化常识 等

#### types/index.js — [index.js](file:///h:/CC_Project/Big4/src/types/index.js)

JSDoc 类型定义，为 IDE 提供智能提示：

| 类型 | 说明 |
|------|------|
| `Novel` | 名著 ID 联合类型 |
| `Category` | 题目分类联合类型 |
| `Difficulty` | 难度联合类型 |
| `Question` | 题目对象结构 |
| `QuizConfig` | 答题配置 |
| `QuizState` | 答题运行时状态 |
| `QuizResult` | 答题结果 |
| `NovelOption` | 名著选项 |

---

## 五、题目数据结构

```typescript
{
  id: number;          // 唯一标识（自增）
  novel: string;       // 所属名著
  category: string;    // 题目分类
  difficulty: string;  // 难度：初级 / 中级 / 高级
  question: string;    // 题目正文
  options: string[];   // 四个选项（展示时随机洗牌）
  answer: string;      // 正确答案文本（与 options 中某一项完全一致）
  brief: string;       // 简短解析（默认显示）
  detail: string;      // 详细解析（可折叠展开）
}
```

**设计要点**：
- 答案用**文本匹配**而非 A/B/C/D 字母，与选项顺序解耦
- 选项为**数组存储**，渲染时 Fisher-Yates 洗牌，避免用户记位置
- 按**名著分文件**存储，便于独立管理和增量更新

---

## 六、出题算法

### 6.1 核心流程

```
始始题库 (100道)
    │
    ├─ Step 1: excludeRecentQuestions()
    │   过滤 localStorage 中最近 3 轮 (≤30道) 已出现题目
    │
    ├─ Step 2: selectQuestionsByDifficulty(4:3:3)
    │   ├── 初级池 shuffle → 取 4 道
    │   ├── 中级池 shuffle → 取 3 道
    │   ├── 高级池 shuffle → 取 3 道
    │   └── 不足时从其他难度补位
    │
    ├─ Step 3: shuffleArray(全部)
    │   将混合后的 10 道题整体洗牌
    │
    └─ 输出: 10 道洗牌后的题目
```

### 6.2 难度补位策略

若某难度可选题不足目标数量：
1. 各难度先尽量取足目标数
2. 若合计数仍不足 10 道，从剩余未选题目中按初级优先补入
3. 最终截取前 10 道

### 6.3 去重策略

- localStorage 中维护一个 `number[][]` 数组（最近 3 轮题目 ID 列表）
- 每轮结束后 `storage.addRecentQuestions(ids)` 追加，超出 3 轮则 shift 移除最早记录
- 抽题前 `excludeRecentQuestions()` 将所有近期 ID 合并到一个 Set，过滤掉匹配题目

---

## 七、样式体系

### 7.1 TailwindCSS 自定义配色

在 [tailwind.config.js](file:///h:/CC_Project/Big4/tailwind.config.js) 中定义了**中国古典风格配色**：

| CSS 变量名 | 色值 | 用途 |
|-----------|------|------|
| `cream` | `#FAF7F2` | 主背景色（米白） |
| `light-cream` | `#F5F0E8` | 次背景色 / 滚动条轨道 |
| `vermilion` | `#C84B31` | 主题色（朱砂红）：主按钮、进度条、选中文字 |
| `deep-cyan` | `#2D6A6A` | 辅助色（深青色）：分享按钮、链接文字 |
| `ink` | `#2C2C2C` | 文字色（墨色深灰） |
| `correct-green` | `#4CAF50` | 答对反馈（草绿色） |
| `wrong-red` | `#E57373` | 答错反馈（暖红色） |

### 7.2 全局样式

[src/index.css](file:///h:/CC_Project/Big4/src/index.css) 中定义：
- TailwindCSS 指令（`@tailwind base/components/utilities`）
- 全局 box-sizing
- body 默认字体（system-ui 回退链）、背景色、文本色
- 自定义滚动条（朱砂红 thumb）
- 文本选中颜色（朱砂红背景 + 米白文字）

### 7.3 响应式策略

- **移动端优先**：所有页面使用 `max-w-md mx-auto` 限制内容最大宽度为 448px，手机竖屏满宽显示
- **桌面端**：内容居中显示，两侧留白
- **粘性定位**：答题页和回顾页的 header/footer 使用 `sticky` 定位，确保在长页面中始终可见

---

## 八、构建与部署

### 8.1 构建配置

**Vite** ([vite.config.js](file:///h:/CC_Project/Big4/vite.config.js))：
```javascript
export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173 },
});
```

**TailwindCSS** ([tailwind.config.js](file:///h:/CC_Project/Big4/tailwind.config.js))：自定义颜色 + 默认 content 路径（`./src/**/*.{js,jsx}`）。

**PostCSS** ([postcss.config.js](file:///h:/CC_Project/Big4/postcss.config.js))：TailwindCSS + Autoprefixer。

### 8.2 部署方式

```bash
npm run build   # 输出到 dist/
```

将 `dist/` 目录部署到任意静态托管平台：

| 平台 | 命令 | 说明 |
|------|------|------|
| Vercel | `vercel --prod` | 自动检测 Vite 项目 |
| Netlify | `netlify deploy --prod --dir=dist` | 需指定输出目录 |
| GitHub Pages | GitHub Actions + `peaceiris/actions-gh-pages` | CI 自动部署 |

### 8.3 注意点

1. **Google Fonts 已移除**：此前 index.html 中引用了 Google Fonts（国内无法访问导致白屏），已改为系统字体
2. **端口可能漂移**：若 5173 端口被占用，Vite 会自动使用下一可用端口（如 5174），注意查看终端输出
3. **题库使用 JS 而非 JSON**：`src/data/xiyouji.js` 为 JS 模块导出（而非 JSON 文件），便于在源码中使用 JSDoc 类型标注
