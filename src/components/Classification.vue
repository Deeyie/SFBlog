<template>
  <div class="classification_box">
    <ul class="classification">
      <li :class="{ actived: activeIndex === 0 }" @click="handleClick(0, null)">
        <span>全部</span>
      </li>
      <li
        v-for="(item, index) in categories"
        :key="item.id"
        :class="{ actived: activeIndex === item.id }"
        @click="handleClick(item.id, item.id)">
        <span>{{ item.name }}</span>
      </li>
    </ul>
    <div class="slot"><slot></slot></div>
  </div>
</template>

<script setup lang="ts">
import { PropType, ref } from 'vue'
import { Category } from '@/types'

const props = defineProps({
  /**
   * 分类列表，用于渲染分类标签
   * @type {Category[]}
   * @default []
   */
  categories: {
    type: Array as PropType<Category[]>,
    default: () => []
  },
  /**
   * 当前激活的分类索引，用于初始化时设置激活状态
   * @type {number}
   * @default 0
   */
  active: {
    type: Number,
    default: 0
  }
})

/**
 * @description: 点击分类触发事件
 * @param {*} val 分类的value
 */
const emit = defineEmits(['selected'])

const activeIndex = ref(props.active)

// 分类点击事件
function handleClick(index: number, val: number | null) {
  activeIndex.value = index // 更新激活状态
  emit('selected', val) // 触发事件
}
</script>

<style scoped>
.classification_box {
  width: 100%;
  height: fit-content;
  display: flex;
  justify-content: space-between;
  margin: 10px;
  background-color: var(--bg-main-color);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  user-select: none;
}
.classification {
  display: flex;
  flex: 3;
  justify-content: flex-start;
  width: 100%;
  line-height: 40px;
  margin: 0;
  padding-left: 10px;
}

.classification > li {
  padding: 0 10px;
  margin: 5px 0 5px 5px;
  font-size: 16px;
  border-radius: 10px;
  cursor: pointer;
}

.classification > li:hover {
  background-color: var(--bg-hover-color);
  color: var(--text-color);
}

.actived {
  background-color: var(--bg-active-color);
  color: var(--text-color);
}

.slot {
  flex: 1;
  position: relative;
}
</style>
