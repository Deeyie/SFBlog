<template>
  <div class="item-box">
    <div
      class="item-column"
      v-for="(item, index) in contentList"
      :key="item.id">
      <!-- 右上角置顶横幅 -->
      <div v-if="item.pinned" class="ribbon-wrapper">
        <div class="ribbon">置顶</div>
      </div>
      <div class="item">
        <el-image
          class="item-image"
          :src="item.cover ? item.cover : ''"
          @click="handleClick(item)"
          fit="fill">
          <template #placeholder>
            <img src="/loading/loading4.gif" alt="" class="none-img" />
          </template>
          <template #error>
            <img src="/loading/loading4.gif" alt="" class="none-img" />
          </template>
        </el-image>
      </div>
      <div class="words-content">
        <div>{{ item.title }}</div>
        <div>{{ item.description }}</div>
        <svg class="icon" aria-hidden="true" v-if="item.locked">
          <use xlink:href="#icon-suo-guan"></use>
        </svg>
      </div>
      <div class="footer">
        <div>
          <SvgIcon icon="icon-biaoqian" />
          {{ item.categoryName }}
        </div>
        <div>
          <SvgIcon icon="icon-a-shapeeyesopenpressedfalse" />
          {{ item.views }}
        </div>
        <div>
          <SvgIcon icon="icon-shizhong" />
          {{ formattedTime(item.createdTime, 'yyyy-MM-dd') }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, PropType } from 'vue'
import { formattedTime } from '@/utils'
import { Video } from '@/types'
import SvgIcon from '@/components/SvgIcon.vue'

defineProps({
  contentList: {
    type: Array as PropType<Video[]>,
    default: () => []
  }
})

const emit = defineEmits(['columnClicked'])

function handleClick(item: Video) {
  emit('columnClicked', item)
}

onMounted(() => {})
</script>

<style scoped>
.item-box {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 360px));
  justify-content: space-between;
  gap: 20px;
}

.item-column {
  width: 100%;
  height: 320px;
  border-radius: var(--border-radius);
  border: solid 1px var(--border-color);
  background-color: var(--bg-white2-color);
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease; /* 添加过渡效果 */
}

/* 鼠标悬停效果 */
.item-column:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

/* 横幅容器样式 */
.ribbon-wrapper {
  position: absolute;
  top: 0;
  right: 0;
  width: 150px;
  height: 150px;
  overflow: hidden;
  pointer-events: none; /* 确保不会影响点击事件 */
  z-index: 2;
}

/* 横幅样式 */
.ribbon {
  position: absolute;
  top: 30px;
  right: -40px;
  width: 170px;
  padding: 5px 0;
  background-color: #fb7299;
  color: white;
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  transform: rotate(45deg);
  box-shadow: 0 3px 5px rgba(0, 0, 0, 0.2);
}

.item {
  width: 360px;
  height: 202.5px;
  cursor: pointer;
  border-top-left-radius: var(--border-radius);
  border-top-right-radius: var(--border-radius);
  overflow: hidden;
}

.item-image {
  width: 100%;
  height: 100%;
}

.item-image:hover {
  transform: scale(1.5);
  transition: transform 0.5s;
}

.none-img {
  width: 100%;
  height: 100%;
  object-fit: fill;
}

/* .item-column:not(a)::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 200%;
  background: linear-gradient(to right, transparent, white, transparent);
  transform: translateX(-200%);
  transition: transform 0.5s linear;
  z-index: 1;
}

.item-column:not(a):hover::before {
  transform: translateX(100%) skewX(-60deg);
} */

.words-content {
  display: flex;
  flex-direction: column;
  margin: 5px 10px 0 10px;
  line-height: 21px;
  width: calc(100% - 20px);
  color: var(--text-main-color);
  transition: color 0.3s;
  position: relative;
}

.words-content > div:nth-child(1) {
  font-size: var(--text-size-title);
  font-weight: 700;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1;
  line-clamp: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  z-index: 1;
}

.words-content > div:nth-child(2) {
  color: var(--text-sub-color);
  font-size: var(--text-size-sub);
  height: 72px;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
  z-index: 1;
}

.words-content svg {
  position: absolute;
  right: 5%;
  width: 100px;
  height: 100px;
  opacity: 0.3;
}

.footer {
  display: flex;
  justify-content: flex-start;
  user-select: none;
  margin: -5px 0 0 10px;
}

.footer div {
  align-items: center;
  padding: 0 0 0 10px;
  color: var(--text-sub-color);
  font-size: var(--text-size-sub);
  display: flex;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.footer div svg {
  width: 20px;
  height: 20px;
  fill: var(--text-highlight-color);
}

.footer div:nth-child(1) {
  padding: 0;
  max-width: 80px;
}

.footer div:nth-child(2) {
  max-width: 100px;
}

.footer div:nth-child(3) {
  max-width: 150px;
}

@media (max-width: 1200px) {
  .item-column {
    width: 100%;
    height: 260px;
  }

  .footer {
    display: none !important;
  }

  .title {
    height: 30% !important;
  }
}
</style>
