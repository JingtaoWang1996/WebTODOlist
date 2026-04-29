<template>
  <div class="toolbar">
    <div class="toolbar-title">
      <span>TODO</span>
      <span class="todo-count">{{ totalCount }}/{{ maxCount }}</span>
    </div>

    <div class="toolbar-actions">
      <el-button type="primary" size="small" @click="$emit('add')" title="新建任务">
        <el-icon><Plus /></el-icon>
      </el-button>

      <el-button
        size="small"
        :disabled="!hasSelection"
        @click="$emit('edit')"
        title="编辑任务"
      >
        <el-icon><Edit /></el-icon>
      </el-button>

      <el-button
        type="danger"
        size="small"
        :disabled="!hasSelection"
        @click="$emit('delete')"
        title="删除任务"
      >
        <el-icon><Delete /></el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useTodoStore } from '@/stores/todoStore';
import { Plus, Edit, Delete } from '@element-plus/icons-vue';

const props = defineProps({
  hasSelection: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['add', 'edit', 'delete']);

const todoStore = useTodoStore();

const totalCount = computed(() => todoStore.todos.length);
const maxCount = computed(() => todoStore.maxDisplayCount);
</script>

<style scoped lang="scss">
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #409EFF;
  border-bottom: 1px solid #ebeef5;
}

.toolbar-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 16px;
  color: #fff;

  .todo-count {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.8);
    font-weight: normal;
  }
}

.toolbar-actions {
  display: flex;
  gap: 4px;

  .el-button {
    padding: 6px 8px;
  }
}
</style>
