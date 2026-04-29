<template>
  <div class="app-container">
    <TodoWindow />
  </div>
</template>

<script setup>
import { onMounted } from 'vue';
import { useTodoStore } from '@/stores/todoStore';
import TodoWindow from '@/components/TodoWindow.vue';

const todoStore = useTodoStore();

onMounted(async () => {
  await todoStore.loadData();
});
</script>

<style scoped lang="scss">
.app-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}
</style>
