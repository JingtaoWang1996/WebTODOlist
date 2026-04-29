import { ref } from 'vue';

export function useWindowPosition() {
  const windowWidth = ref(350);

  // 更新窗口宽度
  function setWidth(width: number) {
    windowWidth.value = width;
  }

  return {
    windowWidth,
    setWidth,
  };
}
