<template>
  <draggable
    v-model="localTodos"
    item-key="id"
    handle=".drag-handle"
    ghost-class="ghost"
    :animation="200"
    @end="onDragEnd"
  >
    <template #item="{ element }">
      <TodoItem
        :todo="element"
        :selected="element.id === selectedId"
        @select="$emit('select', element.id)"
        @toggle="$emit('toggle', element.id)"
        @edit="$emit('edit', element.id)"
        @delete="$emit('delete', element.id)"
      />
    </template>
  </draggable>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import draggable from 'vuedraggable';
import TodoItem from './TodoItem.vue';
import type { Todo } from '@/types';

const props = defineProps({
  todos: {
    type: Array,
    required: true,
  },
  selectedId: {
    type: String,
    default: null,
  },
});

const emit = defineEmits(['select', 'toggle', 'edit', 'delete', 'reorder']);

const localTodos = ref([...props.todos]);

watch(
  () => props.todos,
  (newTodos) => {
    localTodos.value = [...newTodos];
  },
  { deep: true }
);

function onDragEnd() {
  emit('reorder', localTodos.value);
}
</script>

<style scoped lang="scss">
.ghost {
  opacity: 0.5;
  background: #c8ebfb;
}
</style>
