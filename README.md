# Web TODO 应用

一个简洁的网页版待办事项管理应用。

## 功能特性

- 新建/编辑/删除待办任务
- 任务分类：一次性任务、周期性任务
- 优先级标记：红色(紧急重要)、黄色(紧急不重要)、蓝色(不紧急重要)、绿色(不紧急不重要)
- 拖拽排序
- checkbox 一键完成任务
- 本地 localStorage 持久化存储
- 最多显示 10 个任务

## 环境要求

- Node.js 16+ 或 18+
- npm 或 yarn

## 项目启动

### 1. 安装依赖

```bash
npm install
```

### 2. 开发模式启动

```bash
npm run dev
```

启动后访问 http://localhost:5173

### 3. 生产构建

```bash
npm run build
```

构建产物在 `dist/` 目录

### 4. 预览构建结果

```bash
npm run preview
```

## VSCode 启动步骤

1. **打开项目**
   ```
   文件 → 打开文件夹 → 选择 e:\vue\todolist
   ```

2. **安装推荐插件** (首次打开时会提示)
   - Vue - Official (Volar)
   - ESLint
   - Prettier

3. **启动开发服务器**
   - 打开终端: `Ctrl + `` ` ``
   - 运行: `npm run dev`
   - 访问终端输出的地址 (通常是 http://localhost:5173)

4. **热重载**
   - 代码修改保存后，浏览器会自动刷新

## 使用说明

### 新建任务
1. 点击工具栏的 **+** 按钮
2. 填写任务标题（必填）
3. 选择任务类型：一次性 / 周期性
4. 选择优先级颜色
5. 点击确定

### 编辑任务
1. 点击任务项选中
2. 点击工具栏的 **编辑** 按钮
3. 修改后点击确定

### 删除任务
1. 点击任务项选中
2. 点击工具栏的 **删除** 按钮

### 完成任务
- 点击任务左侧的 **checkbox** 即可标记完成
- 完成任务会显示灰色删除线

### 拖拽排序
- 鼠标按住任务左侧的 **拖拽手柄**
- 上下拖动可以调整任务顺序

## 文件结构

```
e:\vue\todolist\
├── src/
│   ├── components/           # Vue 组件
│   │   ├── TodoWindow.vue    # 窗口容器
│   │   ├── TodoToolbar.vue   # 工具栏
│   │   ├── TodoList.vue      # 列表容器
│   │   ├── TodoItem.vue      # 单个任务
│   │   └── TodoDialog.vue    # 新建/编辑对话框
│   ├── composables/          # 组合式函数
│   │   └── useWindowPosition.ts
│   ├── stores/               # Pinia 状态管理
│   │   └── todoStore.ts
│   ├── types/                # TypeScript 类型
│   │   └── index.ts
│   ├── styles/               # 样式
│   │   └── main.scss
│   ├── App.vue               # 根组件
│   └── main.js               # 入口文件
├── dist/                     # 构建产物
├── index.html
├── package.json
├── vite.config.js
├── tsconfig.json
└── SPEC.md                   # 实现方案文档
```

## 数据存储

应用数据存储在浏览器 localStorage 中：
- Key: `web-todo-data`
- 包含：任务列表、应用设置

清除浏览器缓存会导致数据丢失。

## 常见问题

**Q: 页面空白**
- 按 `Ctrl+Shift+R` 强制刷新
- 或清除浏览器缓存后重试

**Q: 样式异常**
- 确保使用的是最新版本的 Chrome/Firefox/Edge

**Q: 数据丢失**
- 检查浏览器 localStorage 是否被禁用
- 第三方插件(如隐私广告拦截)可能影响存储
