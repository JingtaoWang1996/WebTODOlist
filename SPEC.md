# Desktop TODO 桌面应用实现方案

## 一、技术选型对比

### 方案对比

| 维度 | **Tauri** (推荐) | **Electron** | **PyQt6** |
|------|------------------|--------------|-----------|
| 打包体积 | ~10MB | ~150MB | ~80MB |
| 内存占用 | 极低 | 较高 | 中等 |
| 开发语言 | Rust + Vue/JS | Node.js + Vue/JS | Python |
| 启动速度 | <100ms | 2-5s | 1-2s |
| Windows 兼容性 | 优秀 | 优秀 | 优秀 |
| 安装包格式 | NSIS/MSI | NSIS | NSIS/InnoSetup |
| 前端生态 | Vue/React/原生 | Vue/React/原生 | Qt 组件库 |
| 难度 | 中等 | 较低 | 中等 |

### 推荐方案

**推荐使用 Tauri + Vue 3**，理由：
- 打包体积小，用户体验好
- 性能优异，内存占用低
- Vue 3 开发效率高
- 完美支持 Windows exe 生成

**备选 PyQt6**，如果团队更熟悉 Python 可选此方案。

---

## 二、系统架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────┐
│                    Windows 桌面                          │
│  ┌─────────────────────────────────────────────────────┐ │
│  │                  右上角悬浮窗口                      │ │
│  │  ┌─────────────────────────────────────────────┐    │ │
│  │  │  工具栏: [新建] [删除] [编辑] [↑隐藏]        │    │ │
│  │  ├─────────────────────────────────────────────┤    │ │
│  │  │  ┌─────────────────────────────────────┐   │    │ │
│  │  │  │ ☑ 任务1 (红) [周期性]                │   │    │ │
│  │  │  ├─────────────────────────────────────┤   │    │ │
│  │  │  │ ☐ 任务2 (黄) [一次性]                │   │    │ │
│  │  │  ├─────────────────────────────────────┤   │    │ │
│  │  │  │ ☐ 任务3 (蓝) [周期性]                │   │    │ │
│  │  │  └─────────────────────────────────────┘   │    │ │
│  │  └─────────────────────────────────────────────┘    │ │
│  └─────────────────────────────────────────────────────┘ │
│                         ↓ 隐藏到右边/顶部                 │
└─────────────────────────────────────────────────────────┘
         │
         ▼
┌─────────────────────────────────────────────────────────┐
│                   本地存储 (JSON)                        │
│            %APPDATA%/DesktopTODO/data.json              │
└─────────────────────────────────────────────────────────┘
```

### 2.2 模块划分

```
desktop-todo/
├── src/                      # Vue 前端源码
│   ├── components/           # UI 组件
│   │   ├── TodoWindow.vue    # 窗口容器
│   │   ├── TodoToolbar.vue   # 工具栏
│   │   ├── TodoList.vue      # 列表容器
│   │   ├── TodoItem.vue      # 单个任务
│   │   └── TodoDialog.vue    # 新建/编辑对话框
│   ├── composables/          # 组合式函数
│   │   ├── useWindowPosition.js  # 窗口位置管理
│   │   └── useStorage.js         # 存储操作
│   ├── stores/               # Pinia 状态管理
│   │   └── todoStore.js
│   ├── styles/               # 样式
│   │   └── main.scss
│   ├── App.vue
│   └── main.js
├── src-tauri/                # Tauri Rust 后端
│   ├── src/
│   │   └── main.rs           # 主入口
│   ├── Cargo.toml
│   ├── tauri.conf.json       # Tauri 配置
│   └── icons/
├── package.json
└── vite.config.js
```

---

## 三、数据结构设计

### 3.1 任务数据模型

```typescript
// 任务类型枚举
type TaskType = 'once' | 'cycle';        // 一次性 | 周期性
type Priority = 'red' | 'yellow' | 'blue' | 'green';  // 优先级

interface Todo {
  id: string;              // UUID v4
  title: string;           // 任务标题 (必填, 1-100字符)
  description: string;     // 任务描述 (可选, 0-500字符)
  type: TaskType;          // 任务类型
  priority: Priority;      // 优先级颜色
  isCompleted: boolean;    // 是否已完成
  createdAt: string;       // 创建时间 ISO 8601
  updatedAt: string;       // 更新时间 ISO 8601
  completedAt?: string;    // 完成时间 ISO 8601
  order: number;           // 排序顺序

  // 周期性任务专用
  cycleRule?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    dayOfWeek?: number;     // 0=周日, 1=周一...6=周六
    dayOfMonth?: number;   // 1-31
    endDate?: string;      // 结束日期 ISO 8601
  };
}
```

### 3.2 优先级颜色定义

| 优先级 | 颜色值 | 含义 |
|--------|--------|------|
| 红色 | `#F56C6C` | 紧急且重要 |
| 黄色 | `#E6A23C` | 紧急不重要 |
| 蓝色 | `#409EFF` | 不紧急重要 |
| 绿色 | `#67C23A` | 不紧急不重要 |

### 3.3 本地存储格式

```json
// %APPDATA%/DesktopTODO/data.json
{
  "version": "1.0.0",
  "lastModified": "2026-04-28T10:00:00.000Z",
  "settings": {
    "windowWidth": 350,
    "autoHideDelay": 300,
    "hidePosition": "right"
  },
  "todos": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "title": "完成项目文档",
      "description": "撰写实现方案文档",
      "type": "once",
      "priority": "red",
      "isCompleted": false,
      "createdAt": "2026-04-28T08:00:00.000Z",
      "updatedAt": "2026-04-28T08:00:00.000Z",
      "order": 0
    },
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "每日早会",
      "description": "站会同步进度",
      "type": "cycle",
      "priority": "green",
      "isCompleted": false,
      "createdAt": "2026-04-28T08:00:00.000Z",
      "updatedAt": "2026-04-28T08:00:00.000Z",
      "order": 1,
      "cycleRule": {
        "frequency": "daily"
      }
    }
  ]
}
```

---

## 四、UI/UX 设计规范

### 4.1 窗口规格

| 属性 | 值 | 说明 |
|------|-----|------|
| 初始宽度 | 350px | |
| 最小宽度 | 280px | |
| 最大宽度 | 500px | |
| 默认高度 | 500px | |
| 最小高度 | 200px | |
| 最大高度 | 800px | |
| 初始位置 | 右上角 | 距右 20px，距上 0 |
| 窗口样式 | 无边框 | 透明背景，圆角 12px |

### 4.2 隐藏行为

| 隐藏位置 | 触发方式 | 展示方式 |
|----------|----------|----------|
| 右边 | 鼠标离开窗口 300ms | 仅显示 4px 边缘条 |
| 顶部 | 点击工具栏隐藏按钮 | 窗口完全滑出屏幕 |

### 4.3 组件样式

**TodoItem 完成状态**:
```scss
.completed {
  .todo-title {
    color: #c0c0c0;
    text-decoration: line-through;
  }
  background-color: #f5f5f5;
  opacity: 0.7;
}
```

**工具栏按钮**:
- 新建: Primary 样式，蓝色
- 删除: Danger 样式，红色（选中时可用）
- 编辑: Default 样式，灰色（选中时可用）
- 隐藏: Icon 按钮，上箭头图标

---

## 五、核心功能实现

### 5.1 窗口隐藏/展开逻辑

```javascript
// composables/useWindowPosition.js
import { ref, onMounted, onUnmounted } from 'vue';

export function useWindowPosition() {
  const isCollapsed = ref(false);
  const isHiddenToTop = ref(false);
  let hideTimer = null;

  const HIDE_DELAY = 300; // ms

  function handleMouseEnter() {
    clearTimeout(hideTimer);
    isCollapsed.value = false;
    if (isHiddenToTop.value) {
      isHiddenToTop.value = false;
    }
  }

  function handleMouseLeave() {
    hideTimer = setTimeout(() => {
      isCollapsed.value = true;
    }, HIDE_DELAY);
  }

  function hideToTop() {
    isHiddenToTop.value = true;
    isCollapsed.value = true;
  }

  function showFromTop() {
    isHiddenToTop.value = false;
    isCollapsed.value = false;
  }

  onUnmounted(() => {
    clearTimeout(hideTimer);
  });

  return {
    isCollapsed,
    isHiddenToTop,
    handleMouseEnter,
    handleMouseLeave,
    hideToTop,
    showFromTop
  };
}
```

### 5.2 拖拽排序实现

使用 `vuedraggable@next` 库:

```vue
<!-- TodoList.vue -->
<template>
  <draggable
    v-model="todoList"
    item-key="id"
    handle=".drag-handle"
    ghost-class="ghost"
    animation="200"
    @end="onDragEnd"
  >
    <template #item="{ element }">
      <TodoItem
        :todo="element"
        @toggle="toggleComplete"
        @edit="openEditDialog"
        @delete="deleteTodo"
      />
    </template>
  </draggable>
</template>

<script setup>
import draggable from 'vuedraggable';

const props = defineProps<{
  todos: Todo[];
}>();

const emit = defineEmits(['reorder']);

function onDragEnd(evt) {
  const newOrder = props.todos.map((t, i) => ({ ...t, order: i }));
  emit('reorder', newOrder);
}
</script>
```

### 5.3 新建/编辑对话框

```vue
<!-- TodoDialog.vue -->
<template>
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑任务' : '新建任务'"
    width="400px"
  >
    <el-form :model="form" :rules="rules" ref="formRef">
      <!-- 标题 -->
      <el-form-item prop="title">
        <el-input v-model="form.title" placeholder="任务标题" maxlength="100" />
      </el-form-item>

      <!-- 描述 -->
      <el-form-item>
        <el-input
          v-model="form.description"
          type="textarea"
          placeholder="任务描述（可选）"
          maxlength="500"
          :rows="3"
        />
      </el-form-item>

      <!-- 任务类型 -->
      <el-form-item label="类型">
        <el-radio-group v-model="form.type">
          <el-radio value="once">一次性</el-radio>
          <el-radio value="cycle">周期性</el-radio>
        </el-radio-group>
      </el-form-item>

      <!-- 优先级 -->
      <el-form-item label="优先级">
        <el-select v-model="form.priority">
          <el-option value="red" label="红色-紧急重要">
            <span style="color:#F56C6C">●</span> 红色
          </el-option>
          <el-option value="yellow" label="黄色-紧急不重要">
            <span style="color:#E6A23C">●</span> 黄色
          </el-option>
          <el-option value="blue" label="蓝色-不紧急重要">
            <span style="color:#409EFF">●</span> 蓝色
          </el-option>
          <el-option value="green" label="绿色-不紧急不重要">
            <span style="color:#67C23A">●</span> 绿色
          </el-option>
        </el-select>
      </el-form-item>

      <!-- 周期规则（仅周期性任务显示） -->
      <el-form-item v-if="form.type === 'cycle'" label="周期">
        <el-select v-model="form.cycleRule.frequency">
          <el-option value="daily" label="每日" />
          <el-option value="weekly" label="每周" />
          <el-option value="monthly" label="每月" />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>
```

### 5.4 Tauri Rust 端存储命令

```rust
// src-tauri/src/main.rs
use tauri::Manager;
use std::fs;
use std::path::PathBuf;

#[tauri::command]
fn load_data(app: tauri::AppHandle) -> Result<Data, String> {
    let path = get_data_path(&app);
    let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
    serde_json::from_str(&content).map_err(|e| e.to_string())
}

#[tauri::command]
fn save_data(app: tauri::AppHandle, data: Data) -> Result<(), String> {
    let path = get_data_path(&app);
    let content = serde_json::to_string_pretty(&data).map_err(|e| e.to_string())?;
    fs::write(&path, content).map_err(|e| e.to_string())?;
    Ok(())
}

fn get_data_path(app: &tauri::AppHandle) -> PathBuf {
    app.path()
        .app_data_dir()
        .unwrap_or_else(|_| PathBuf::from("."))
        .join("data.json")
}
```

---

## 六、实现步骤计划

### 第一阶段：项目搭建 (第1天)

| 步骤 | 内容 | 产出 |
|------|------|------|
| 1.1 | 创建 Tauri + Vue 项目 | `npm create tauri-app` |
| 1.2 | 安装依赖 (Pinia, Element Plus, vuedraggable) | package.json |
| 1.3 | 配置 Vite 开发服务器 | vite.config.js |
| 1.4 | 配置 Tauri 窗口参数 | tauri.conf.json |
| 1.5 | 验证项目可运行 | Dev Server 启动成功 |

**tauri.conf.json 关键配置**:
```json
{
  "build": {
    "devtools": true
  },
  "app": {
    "windows": [
      {
        "title": "Desktop TODO",
        "width": 350,
        "height": 500,
        "minWidth": 280,
        "maxWidth": 500,
        "resizable": true,
        "decorations": false,
        "transparent": false,
        "alwaysOnTop": true,
        "skipTaskbar": false,
        "visible": false
      }
    ],
    "security": {
      "csp": null
    }
  }
}
```

### 第二阶段：数据层 (第2天)

| 步骤 | 内容 | 产出 |
|------|------|------|
| 2.1 | 定义 TypeScript 类型 | src/types/index.ts |
| 2.2 | 实现 Tauri 存储命令 | src-tauri/src/main.rs |
| 2.3 | 实现 useStorage composable | src/composables/useStorage.js |
| 2.4 | 实现 todoStore (Pinia) | src/stores/todoStore.js |
| 2.5 | 测试数据读写 | 功能验证 |

### 第三阶段：UI组件 (第3-5天)

| 步骤 | 组件 | 说明 |
|------|------|------|
| 3.1 | TodoWindow.vue | 窗口容器，事件监听 |
| 3.2 | TodoToolbar.vue | 工具栏按钮 |
| 3.3 | TodoItem.vue | 单个任务项，checkbox |
| 3.4 | TodoList.vue | 列表容器，拖拽集成 |
| 3.5 | TodoDialog.vue | 新建/编辑弹窗 |

### 第四阶段：交互优化 (第6天)

| 步骤 | 功能 | 说明 |
|------|------|------|
| 4.1 | 窗口位置管理 | 吸附右上角 |
| 4.2 | 隐藏/展开动画 | 右边和顶部隐藏 |
| 4.3 | 窗口大小拖拽 | 右侧边缘拖拽 |
| 4.4 | 本地配置保存 | 窗口大小等设置 |

### 第五阶段：打包发布 (第7天)

| 步骤 | 内容 | 产出 |
|------|------|------|
| 5.1 | 配置 electron-builder/Tauri bundler | 构建配置 |
| 5.2 | 生成 Windows exe 安装包 | .exe 文件 |
| 5.3 | 测试安装/卸载 | 验证完整性 |
| 5.4 | 编写用户手册 | README 更新 |

---

## 七、关键文件清单

```
desktop-todo/
│
├── src/                          # Vue 前端
│   ├── main.js                   # Vue 入口
│   ├── App.vue                   # 根组件
│   ├── types/
│   │   └── index.ts              # [新建] 类型定义
│   ├── components/
│   │   ├── TodoWindow.vue        # [新建] 窗口容器
│   │   ├── TodoToolbar.vue       # [新建] 工具栏
│   │   ├── TodoList.vue          # [新建] 列表+拖拽
│   │   ├── TodoItem.vue          # [新建] 任务项
│   │   └── TodoDialog.vue        # [新建] 新建/编辑弹窗
│   ├── composables/
│   │   ├── useWindowPosition.js  # [新建] 窗口位置
│   │   └── useStorage.js        # [新建] 存储操作
│   ├── stores/
│   │   └── todoStore.js          # [新建] 状态管理
│   └── styles/
│       └── main.scss             # [新建] 全局样式
│
├── src-tauri/                    # Tauri Rust 后端
│   ├── src/
│   │   └── main.rs              # [新建] Rust 主入口
│   ├── Cargo.toml               # [新建] 依赖配置
│   ├── tauri.conf.json          # [新建] Tauri 配置
│   └── icons/                   # 应用图标
│
├── package.json                  # [新建/更新]
├── vite.config.js               # [新建/更新]
├── tsconfig.json                # [新建] TypeScript 配置
└── SPEC.md                      # 本文档
```

---

## 八、验收标准

### 功能验收

| 功能点 | 验收条件 |
|--------|----------|
| 右上角显示 | 启动后窗口出现在桌面右上角 |
| 鼠标悬停展开 | 鼠标进入窗口区域显示完整内容 |
| 隐藏到右边 | 鼠标离开 300ms 后收起仅留边缘 |
| 隐藏到顶部 | 点击按钮后窗口完全滑出 |
| 新建任务 | 弹出对话框，可输入标题/类型/优先级 |
| 删除任务 | 选中任务后点击删除按钮移除 |
| 编辑任务 | 选中任务后点击编辑按钮修改 |
| 拖拽排序 | 拖动任务项可改变顺序 |
| 窗口大小 | 拖拽右侧边缘可调整宽度 |
| 最多10个 | 列表最多显示 10 个任务 |
| checkbox 完成 | 勾选后文字变灰+删除线 |
| 本地存储 | 重启后数据保留 |

### 视觉验收

| 元素 | 样式要求 |
|------|----------|
| 窗口背景 | 白色/浅灰，圆角 12px，阴影 |
| 优先级圆点 | 红色/黄/蓝/绿，8px 直径 |
| 工具栏 | 固定在顶部，高度 50px |
| 任务项 | 卡片样式，hover 高亮 |
| 完成态 | 灰色文字，删除线 |

---

## 九、附录：PyQt6 备选方案简述

如果选择 Python + PyQt6，核心区别如下：

| 模块 | PyQt6 实现 |
|------|-----------|
| 窗口 | `QWidget` 无边框 + `Qt.WindowStaysOnTopHint` |
| 拖拽 | `QListWidget` + `setDragDropMode` |
| 存储 | `QSettings` 或 JSON 文件 |
| 打包 | `PyInstaller` + InnoSetup |
| UI | `QSS` 样式表 |

**优点**: Python 逻辑简洁，适合快速原型
**缺点**: 打包体积较大，样式定制相对繁琐
