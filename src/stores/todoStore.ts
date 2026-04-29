import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Todo, AppData, Settings } from '@/types';

const STORAGE_KEY = 'web-todo-data';

export const useTodoStore = defineStore('todo', () => {
  const todos = ref<Todo[]>([]);
  const settings = ref<Settings>({
    windowWidth: 350,
    autoHideDelay: 300,
    hidePosition: 'right',
  });
  const isLoading = ref(false);

  const maxDisplayCount = 10;

  // 计算属性
  const visibleTodos = computed(() =>
    todos.value.slice(0, maxDisplayCount).sort((a, b) => a.order - b.order)
  );

  const completedCount = computed(() =>
    todos.value.filter(t => t.isCompleted).length
  );

  const pendingCount = computed(() =>
    todos.value.filter(t => !t.isCompleted).length
  );

  // 加载数据
  function loadData() {
    try {
      isLoading.value = true;
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const data: AppData = JSON.parse(stored);
        todos.value = data.todos || [];
        settings.value = { ...settings.value, ...data.settings };
      }
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      isLoading.value = false;
    }
  }

  // 保存数据
  function saveData() {
    try {
      const data: AppData = {
        version: '1.0.0',
        lastModified: new Date().toISOString(),
        settings: settings.value,
        todos: todos.value,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save data:', error);
    }
  }

  // 生成 UUID
  function generateId(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // 新增任务
  function addTodo(todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'order'>) {
    const maxOrder = todos.value.length > 0
      ? Math.max(...todos.value.map(t => t.order))
      : -1;

    const newTodo: Todo = {
      ...todo,
      id: generateId(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      order: maxOrder + 1,
    };
    todos.value.unshift(newTodo);
    saveData();
  }

  // 更新任务
  function updateTodo(id: string, updates: Partial<Todo>) {
    const index = todos.value.findIndex(t => t.id === id);
    if (index !== -1) {
      todos.value[index] = {
        ...todos.value[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      saveData();
    }
  }

  // 删除任务
  function deleteTodo(id: string) {
    todos.value = todos.value.filter(t => t.id !== id);
    saveData();
  }

  // 切换完成状态
  function toggleComplete(id: string) {
    const todo = todos.value.find(t => t.id === id);
    if (todo) {
      const isCompleted = !todo.isCompleted;
      updateTodo(id, {
        isCompleted,
        completedAt: isCompleted ? new Date().toISOString() : undefined,
      });
    }
  }

  // 重新排序
  function reorderTodos(newOrder: Todo[]) {
    todos.value = newOrder.map((t, index) => ({ ...t, order: index }));
    saveData();
  }

  // 保存窗口宽度
  function saveWindowWidth(width: number) {
    settings.value.windowWidth = width;
    saveData();
  }

  return {
    todos,
    settings,
    isLoading,
    visibleTodos,
    completedCount,
    pendingCount,
    maxDisplayCount,
    loadData,
    saveData,
    addTodo,
    updateTodo,
    deleteTodo,
    toggleComplete,
    reorderTodos,
    saveWindowWidth,
  };
});
