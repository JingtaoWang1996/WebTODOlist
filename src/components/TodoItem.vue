<template>
  <div
    class="todo-item"
    :class="{ completed: todo.isCompleted, selected: selected }"
    @click="$emit('select')"
  >
    <div class="drag-handle">
      <el-icon><Rank /></el-icon>
    </div>

    <el-checkbox
      :model-value="todo.isCompleted"
      @change="$emit('toggle')"
      @click.stop
    />

    <div class="priority-dot" :style="{ backgroundColor: priorityColor }"></div>

    <div class="todo-content">
      <div class="todo-title">{{ todo.title }}</div>
      <div class="todo-meta">
        <span class="type-badge" :style="{ color: typeColor }">
          {{ typeLabel }}
        </span>
      </div>
    </div>

    <div class="todo-actions" @click.stop>
      <el-button
        type="primary"
        link
        size="small"
        @click="$emit('edit')"
        title="编辑"
      >
        <el-icon><Edit /></el-icon>
      </el-button>
      <el-button
        type="danger"
        link
        size="small"
        @click="$emit('delete')"
        title="删除"
      >
        <el-icon><Delete /></el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { Rank, Edit, Delete } from '@element-plus/icons-vue';
import { PRIORITY_CONFIG, TYPE_CONFIG } from '@/types';

const props = defineProps({
  todo: {
    type: Object,
    required: true,
  },
  selected: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['select', 'toggle', 'edit', 'delete']);

const priorityColor = computed(() => PRIORITY_CONFIG[props.todo.priority]?.color || '#c0c0c0');
const typeColor = computed(() => TYPE_CONFIG[props.todo.type]?.color || '#909399');
const typeLabel = computed(() => TYPE_CONFIG[props.todo.type]?.label || '');
</script>

<style scoped lang="scss">
.todo-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  margin-bottom: 6px;
  background: #fff;
  border-radius: 8px;
  border: 1px solid #ebeef5;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: #409eff;
    box-shadow: 0 2px 6px rgba(64, 158, 255, 0.15);

    .todo-actions {
      opacity: 1;
    }
  }

  &.selected {
    border-color: #409eff;
    background: #ecf5ff;
  }

  &.completed {
    .todo-title {
      color: #c0c0c0;
      text-decoration: line-through;
    }

    background: #f5f5f5;
    opacity: 0.7;
  }
}

.drag-handle {
  cursor: grab;
  color: #c0c0c0;
  padding: 2px;

  &:active {
    cursor: grabbing;
  }
}

.priority-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.todo-content {
  flex: 1;
  min-width: 0;
}

.todo-title {
  font-size: 14px;
  color: #303133;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

.todo-meta {
  margin-top: 2px;
}

.type-badge {
  font-size: 11px;
  font-weight: 500;
}

.todo-actions {
  display: flex;
  gap: 2px;
  opacity: 0;
  transition: opacity 0.2s ease;
}
</style>
