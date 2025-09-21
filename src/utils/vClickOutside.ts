// 创建一个映射对象，用于存储事件处理器
const eventHandlers: Map<HTMLElement, (event: MouseEvent) => void> = new Map();

export default {
  beforeMount: (
    el: HTMLElement,
    binding: { value: (event: MouseEvent) => void }
  ) => {
    const handler = (event: MouseEvent) => {
      if (!(el === event.target || el.contains(event.target as Node))) {
        binding.value(event);
      }
    };

    // 将事件处理器存储到映射对象中
    eventHandlers.set(el, handler);

    // 添加全局点击事件监听器
    document.addEventListener('click', handler);
  },
  unmounted: (el: HTMLElement) => {
    // 从映射对象中获取事件处理器并移除
    const handler = eventHandlers.get(el);
    if (handler) {
      document.removeEventListener('click', handler);
      eventHandlers.delete(el); // 清理映射
    }
  }
};