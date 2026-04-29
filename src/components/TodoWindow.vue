<template>
  <div class="todo-container">
    <TodoToolbar
      @add="openAddDialog"
      @delete="deleteSelected"
      @edit="openEditDialog"
      :hasSelection="selectedId !== null"
    />

    <div class="todo-list-container">
      <TodoList
        :todos="todoStore.visibleTodos"
        :selectedId="selectedId"
        @select="selectTodo"
        @toggle="toggleComplete"
        @edit="openEditDialog"
        @delete="deleteTodo"
        @reorder="reorderTodos"
      />
    </div>

    <TodoDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :todo="editingTodo"
      @save="handleSave"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Todo } from '@/types';
import { useTodoStore } from '@/stores/todoStore';
import TodoToolbar from './TodoToolbar.vue';
import TodoList from './TodoList.vue';
import TodoDialog from './TodoDialog.vue';

const todoStore = useTodoStore();

// 选中状态
const selectedId = ref<string | null>(null);

// 对话框状态
const dialogVisible = ref(false);
const dialogMode = ref<'add' | 'edit'>('add');
const editingTodo = ref<Todo | null>(null);

// 选择任务
function selectTodo(id: string) {
  selectedId.value = selectedId.value === id ? null : id;
}

// 打开新建对话框
function openAddDialog() {
  dialogMode.value = 'add';
  editingTodo.value = null;
  dialogVisible.value = true;
}

// 打开编辑对话框
function openEditDialog() {
  if (!selectedId.value) return;
  const todo = todoStore.todos.find(t => t.id === selectedId.value);
  if (todo) {
    dialogMode.value = 'edit';
    editingTodo.value = { ...todo };
    dialogVisible.value = true;
  }
}

// 删除选中任务
function deleteSelected() {
  if (selectedId.value) {
    deleteTodo(selectedId.value);
    selectedId.value = null;
  }
}

// 删除任务
function deleteTodo(id: string) {
  todoStore.deleteTodo(id);
  if (selectedId.value === id) {
    selectedId.value = null;
  }
}

// 切换完成状态
function toggleComplete(id: string) {
  todoStore.toggleComplete(id);
}

// 重新排序
function reorderTodos(newOrder: Todo[]) {
  todoStore.reorderTodos(newOrder);
}

// 保存任务
function handleSave(todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'order'>) {
  if (dialogMode.value === 'add') {
    todoStore.addTodo(todo);
  } else if (editingTodo.value) {
    todoStore.updateTodo(editingTodo.value.id, todo);
  }
}
</script>

<style scoped lang="scss">
.todo-container {
  width: 100%;
  max-width: 500px;
  min-width: 280px;
  margin: 0 auto;
  background: #fff;
  border-radius: var(--border-radius);
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.todo-list-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  max-height: calc(100vh - 120px);
  padding: 12px;
}
</style>
