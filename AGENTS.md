# AGENTS.md — AI 编码助手指南

> 本文档为在此仓库中工作的 AI 编码助手（如 Claude、Copilot 等）提供项目约定、编码规范和上下文信息。

---

## 一、项目概览

| 属性 | 值 |
|------|-----|
| 项目名称 | four-great-novels-quiz（四大名著青少年常识答题器） |
| 项目类型 | 纯前端 SPA |
| 框架 | React 18 + Vite 6 |
| 样式 | TailwindCSS 3.4.17 |
| 语言 | JavaScript (JSX) |
| 状态管理 | React useState / useCallback（无外部库） |
| 数据库 | 无（题库：本地 JS 文件；数据：localStorage） |
| 运行时依赖 | 仅 `react` + `react-dom` |

---

## 二、代码约定

### 2.1 文件组织

```
src/
├── components/     # 可复用的 UI 组件（无业务逻辑）
├── pages/          # 页面级组件（接收 props，可包含页面级状态）
├── data/           # 题库数据和配置常量
├── utils/          # 纯函数工具（无 React 依赖）
├── types/          # JSDoc 类型定义
├── App.jsx         # 根组件：全局状态管理 + 页面路由
├── index.css       # 全局样式
└── main.jsx        # 入口
```

**规则**：
- `components/` 中的组件不应包含业务逻辑，只负责渲染
- `pages/` 中的组件可包含页面级状态（如 ReviewPage 的翻页状态），但不应跨页面共享状态
- 跨页面共享状态仅存在于 `App.jsx` 中
- `utils/` 中的函数必须是纯函数或无副作用的工具函数

### 2.2 组件模式

所有组件使用**函数组件 + Hooks**，不使用 Class 组件。

```jsx
// ✅ 正确：函数组件 + 命名导出（default export）
export default function MyComponent({ prop1, prop2 }) {
  const [localState, setLocalState] = useState(initialValue);
  return <div>...</div>;
}

// ❌ 错误：不要使用匿名箭头函数作为 default export
export default () => { ... };
```

### 2.3 Props 约定

- Props 通过解构接收，不使用 `props.xxx`
- 事件回调以 `on` 前缀命名：`onClick`, `onClose`, `onConfirm`
- 布尔值 Props 以 `is` 或 `show` 前缀：`isOpen`, `showFeedback`

```jsx
// ✅ 正确
export default function ConfirmDialog({ isOpen, title, message, onConfirm, onCancel }) {
```

### 2.4 状态管理

- **全局状态**（跨页面）：定义在 `App.jsx` 中，通过 props 向下传递
- **页面级状态**：定义在对应 `pages/` 组件中
- **组件级状态**：定义在 `components/` 组件中
- **不使用外部状态库**（Redux / Zustand / etc.）

```jsx
// App.jsx - 全局状态模式
const [page, setPage] = useState('home');
const [quizData, setQuizData] = useState(null);

// 通过 useCallback 封装状态变更逻辑
const startQuiz = useCallback((novel) => { ... }, [dependencies]);
```

### 2.5 样式约定

使用 **TailwindCSS utility classes**，不在组件中使用内联 `style` 属性（除非是动态颜色等确实需要的情况）。

```jsx
// ✅ 正确：使用 Tailwind 类名
<div className="min-h-screen bg-cream flex flex-col">

// ✅ 可接受：动态颜色使用 style
<span style={{ backgroundColor: difficultyColors[currentQuestion.difficulty] }}>

// ❌ 错误：静态样式使用内联
<div style={{ backgroundColor: '#FAF7F2', minHeight: '100vh' }}>
```

**自定义颜色**（已通过 Tailwind 配置注册）：

| 类名 | 色值 | 用途 |
|------|------|------|
| `bg-cream` / `text-cream` | `#FAF7F2` | 主背景 |
| `bg-vermilion` / `text-vermilion` | `#C84B31` | 主题色 |
| `bg-deep-cyan` / `text-deep-cyan` | `#2D6A6A` | 辅助色 |
| `text-ink` / `bg-ink` | `#2C2C2C` | 文字色 |
| `bg-correct-green` / `text-correct-green` | `#4CAF50` | 答对反馈 |
| `bg-wrong-red` / `text-wrong-red` | `#E57373` | 答错反馈 |

### 2.6 命名约定

- 文件名：PascalCase（`HomePage.jsx`, `QuizPage.jsx`）
- 组件名：与文件名一致
- 变量/函数：camelCase（`quizData`, `handleSelectOption`）
- 常量：UPPER_SNAKE_CASE（`QUESTION_COUNT`, `MAX_RECENT_ROUNDS`）
- 事件处理函数：`handle` 前缀（`handleSelectOption`, `handleNext`）
- 回调 Props：`on` 前缀（`onAnswer`, `onNext`, `onExit`）

### 2.7 注释约定

- **不添加多余注释**。代码应自解释。
- 仅在以下情况添加注释：
  - 复杂算法逻辑
  - 非显而易见的业务规则
  - JSDoc 用于工具函数的类型标注

### 2.8 导入顺序

```jsx
// 1. React 相关
import { useState, useCallback, useMemo } from 'react';

// 2. 本地组件
import ProgressBar from '../components/ProgressBar';
import ConfirmDialog from '../components/ConfirmDialog';

// 3. 数据和工具
import { difficultyColors } from '../data';
import { shuffleArray } from '../utils/quiz';
```

### 2.9 不使用分号

当前代码库**不使用分号**（semicolon-free 风格），请保持一致。

---

## 三、项目特有模式

### 3.1 页面路由

不使用 `react-router`。App.jsx 通过条件渲染切换页面：

```jsx
{page === 'home' && <HomePage onStartQuiz={startQuiz} onShowToast={showToast} />}
{page === 'quiz' && quizData && <QuizPage quizData={quizData} onAnswer={answerQuestion} onNext={nextQuestion} onExit={goHome} />}
{page === 'result' && quizData && <ResultPage quizData={quizData} onReplay={replayQuiz} onGoHome={goHome} onReview={goToReview} onShowToast={showToast} />}
{page === 'review' && quizData && <ReviewPage quizData={quizData} onBack={goHome} />}
```

当添加新页面时：
1. 在 `App.jsx` 中添加新的 `page` 状态值
2. 按相同模式添加条件渲染
3. 确保传递必要的 props

### 3.2 题库添加模式

添加新名著题库的步骤：

1. **创建题库文件** `src/data/{novel_id}.js`，导出一个 `Question[]` 数组：
   ```js
   const sanguoyanyiQuestions = [
     { id: 101, novel: "三国演义", category: "人物", difficulty: "初级", ... },
     // ...
   ];
   export default sanguoyanyiQuestions;
   ```

2. **注册题库**：在 `src/data/index.js` 中添加：
   ```js
   import sanguoyanyiQuestions from './sanguoyanyi.js';
   export const questionData = {
     '西游记': xiyoujiQuestions,
     '三国演义': sanguoyanyiQuestions,  // 新增
   };
   ```

3. **开启可用**：将 `novels` 数组中对应项的 `available` 设为 `true`

### 3.3 localStorage 操作

所有 localStorage 操作必须通过 `src/utils/storage.js` 中的 `storage` 对象，**不要直接调用** `localStorage.setItem/getItem`：

```js
// ✅ 正确
import { storage } from '../utils/storage';
storage.recordRoundStart();

// ❌ 错误
localStorage.setItem('quiz_xxx', JSON.stringify(data));
```

### 3.4 出题逻辑

见 [ARCHITECTURE.md](./ARCHITECTURE.md) 第六节。核心 API：

```js
import { selectQuestionsByDifficulty, excludeRecentQuestions, shuffleArray } from '../utils/quiz';
import { storage } from '../utils/storage';
```

### 3.5 Toast 通知

使用 App.jsx 的 `showToast(message, duration)` 回调：

```jsx
// 在页面组件中
onShowToast('该名著题库正在建设中，敬请期待！');

// 默认 2000ms 后自动消失
```

---

## 四、常见任务指南

### 4.1 添加新的通用组件

1. 在 `src/components/` 创建文件
2. 使用 default export 的函数组件
3. Props 通过解构接收
4. 仅包含渲染逻辑，不包含业务逻辑
5. 如有组件级状态，使用 `useState`

### 4.2 添加新的工具函数

1. 在 `src/utils/` 创建或追加到现有文件
2. 使用 named export
3. 为函数添加 JSDoc 类型注释
4. 确保是纯函数（对于给定的输入，总是返回相同的输出，无副作用）
5. 如果新函数需要操作 localStorage，添加到 `storage.js`

### 4.3 修改题目数据结构

如果修改 `Question` 类型：
1. 更新 `src/types/index.js` 中的 JSDoc 定义
2. 更新题库文件（`src/data/xiyouji.js` 等）
3. 更新所有使用题目字段的组件：
   - `QuizPage.jsx` — 题目展示
   - `ResultPage.jsx` — 结果统计
   - `ReviewPage.jsx` — 题目回顾

### 4.4 修改配色方案

1. 在 `tailwind.config.js` 中修改颜色值
2. 在 `src/index.css` 中更新对应的硬编码颜色值
3. 更新 `src/data/index.js` 中的 `difficultyColors` 和 `novels.themeColor`

---

## 五、测试与验证

### 5.1 开发环境

```bash
npm run dev     # 启动开发服务器，默认 http://localhost:5173
```

如果 5173 端口被占用，Vite 会自动使用下一个可用端口。**注意查看终端输出**。

### 5.2 构建验证

```bash
npm run build   # 生产构建，输出到 dist/
npm run preview # 预览生产构建
```

### 5.3 必检项目（提交前）

- [ ] `npm run build` 无错误
- [ ] 开发服务器正常启动
- [ ] 首页 → 选择西游记 → 完成 10 题 → 查看结果 → 回顾错题 → 返回主页（完整流程）
- [ ] 中途退出确认对话框正常弹出
- [ ] 分享卡片可正常显示和关闭
- [ ] 移动端视口（375px 宽度）下布局正常
- [ ] 未开放名著点击显示 Toast

---

## 六、已知问题与注意事项

### 6.1 题库格式差异

`test/` 目录下的旧格式题库（`hongloumeng.json`, `sanguoyanyi.json`, `shuihu.json`）使用旧格式：
```json
{
  "option_a": "...",
  "option_b": "...",
  "option_c": "...",
  "option_d": "...",
  "correct_option": "A"
}
```

需迁移为 `options: [...]` + `answer: "..."` 格式后才能使用。

### 6.2 中文标点

题目文本和解析中使用中文引号（`「」`、`""`），注意避免混入英文引号导致 JS 解析错误。

### 6.3 字体

已移除 Google Fonts 引用，使用系统字体（`system-ui` 回退链）。`index.html` 中不应重新添加 Google Fonts 链接。

### 6.4 题库数量

当前 `excludeRecentQuestions` 最多排除 30 道题（3轮×10题）。若题库总量不足（如仅 30-40 题），连续答题会导致可选题目枯竭。
