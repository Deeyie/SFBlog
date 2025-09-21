<template>
  <div
    class="text-marquee-container"
    :style="containerStyle"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave">
    <div
      class="text-marquee-content"
      :style="contentStyle"
      @animationiteration="handleAnimationIteration"
      ref="contentRef">
      <span ref="textRef">{{ text }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const emit = defineEmits(['scrollComplete'])

const props = defineProps({
  // 要滚动的文本内容
  text: {
    type: String,
    required: true,
    default: ''
  },
  // 滚动速度，单位为像素/秒
  speed: {
    type: Number,
    default: 50
  },
  // 容器宽度
  width: {
    type: [String, Number],
    default: '100%'
  },
  // 容器高度
  height: {
    type: [String, Number],
    default: '40px'
  },
  // 文本颜色
  color: {
    type: String,
    default: 'inherit'
  },
  // 文本大小
  fontSize: {
    type: [String, Number],
    default: '14px'
  },
  // 是否在鼠标悬停时暂停滚动
  pauseOnHover: {
    type: Boolean,
    default: true
  },
  // 滚动方向：'left'（从右向左）或 'right'（从左向右）
  direction: {
    type: String,
    default: 'left',
    validator: (value: string) => ['left', 'right'].includes(value)
  },
  // 滚动延迟时间（毫秒）
  delay: {
    type: Number,
    default: 500
  }
})

// 文本元素引用
const textRef = ref<HTMLSpanElement>(null)
// 内容容器引用
const contentRef = ref<HTMLDivElement>(null)
// 是否暂停滚动
const isPaused = ref(false)
// 动画持续时间（秒）
const animationDuration = ref(0)

// 容器样式
const containerStyle = computed(() => {
  return {
    width: typeof props.width === 'number' ? `${props.width}px` : props.width,
    height:
      typeof props.height === 'number' ? `${props.height}px` : props.height
  }
})

// 内容样式
const contentStyle = computed(() => {
  return {
    minWidth: '100%',
    color: props.color,
    fontSize:
      typeof props.fontSize === 'number'
        ? `${props.fontSize}px`
        : props.fontSize
  }
})
const marqueeAnimation = ref<Animation>(null)

const createAnimation = () => {
  if (!textRef.value || !contentRef.value) return

  const textWidth = textRef.value.offsetWidth
  const containerWidth = contentRef.value.parentElement.offsetWidth

  const distance = textWidth + containerWidth
  animationDuration.value = distance / props.speed

  const start = props.direction === 'left' ? containerWidth : -textWidth
  const end = props.direction === 'left' ? -textWidth : containerWidth

  // 先清除旧动画
  if (marqueeAnimation.value) {
    marqueeAnimation.value.cancel()
    marqueeAnimation.value = null
  }

  // 创建新动画
  marqueeAnimation.value = contentRef.value.animate(
    [
      { transform: `translateX(${start}px)` },
      { transform: `translateX(${end}px)` }
    ],
    {
      duration: animationDuration.value * 1000,
      iterations: 1,
      easing: 'linear',
      fill: 'backwards'
    }
  )

  marqueeAnimation.value.onfinish = () => {
    handleAnimationIteration()
    setTimeout(() => {
      createAnimation()
    }, props.delay)
  }
}
const handleMouseEnter = () => {
  if (props.pauseOnHover) {
    isPaused.value = true
    if (marqueeAnimation) {
      marqueeAnimation.value.pause()
    }
  }
}

const handleMouseLeave = () => {
  isPaused.value = false
  if (marqueeAnimation) {
    marqueeAnimation.value.play()
  }
}

// 处理动画迭代事件（每完成一次循环触发）
const handleAnimationIteration = () => {
  emit('scrollComplete')
}


let id: any;

// 组件挂载后计算动画持续时间
onMounted(() => {
  setTimeout(createAnimation, props.delay);
});

onBeforeUnmount(() => {
  if (id) {
    clearTimeout(id);
  }
});
</script>

<style scoped>
.text-marquee-container {
  overflow: hidden;
  position: relative;
  white-space: nowrap;
}

.text-marquee-content {
  display: inline-block;
  white-space: nowrap;
  transform: translateX(100%);
}
</style>
