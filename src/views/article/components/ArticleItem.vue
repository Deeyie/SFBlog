<template>
  <div class="article-container" v-if="article != null">
    <!-- 右上角置顶横幅 -->
    <div v-if="article.pinned" class="ribbon-wrapper">
      <div class="ribbon">置顶</div>
    </div>
    <el-container>
      <el-header class="article-header">
        <el-avatar
          class="avatar"
          :size="40"
          :src="article.avatar"
          fit="fill"
          @error="errorHandler"
          alt="头像">
          <img src="/image/noneimg.png" alt="无法加载" />
        </el-avatar>
        <span class="author">{{ article.author }}</span>
      </el-header>
      <el-main class="article-main" @click="handleClick">
        <div class="article-title">
          <h2>{{ article.title }}</h2>
        </div>
        <p>{{ article.description }}</p>
      </el-main>
      <el-footer class="article-footer">
        <div>
          <el-tag type="primary" color="var(--bg-sub-color)">
            <SvgIcon icon="icon-biaoqian" style="fill: #00aeec" />
            {{ article.categoryName }}
          </el-tag>
        </div>
        <div>
          <el-icon :size="18" color="var(--text-sub-color)"><View /></el-icon>
          <span>阅读 {{ article.views }}</span>
        </div>

        <div>
          <el-icon :size="18" color="var(--text-sub-color)"><Clock /></el-icon>
          <span>发布时间 {{ formattedTime(article.createdTime) }}</span>
        </div>
      </el-footer>
    </el-container>
    <div class="article-image">
      <el-image
        class="image"
        :src="article.cover"
        fit="cover"
        alt="文章图片"
        @click="handleClick">
        <template #error>
          <img
            src="/image/error_image.webp"
            alt="无法加载"
            style="width: 100%; height: 100%" />
        </template>
      </el-image>
    </div>
  </div>
</template>

<script setup lang="ts">
import { PropType } from 'vue'
import { View, Clock } from '@element-plus/icons-vue'
import { Article } from '@/types'
import { formattedTime } from '@/utils'
import SvgIcon from '@/components/SvgIcon.vue'

const props = defineProps({
  article: {
    type: Object as PropType<Article>,
    required: true
  }
})
const errorHandler = () => true

const emits = defineEmits<(e: 'viewClick', value: Article) => void>()

const handleClick = () => {
  emits('viewClick', props.article)
}
</script>

<style scoped>
.article-container {
  display: flex;
  position: relative;
  height: fit-content;
  margin: 20px 0;
  padding: 20px;
  border: 1px solid var(--border-color);
  background-color: var(--bg-sub-color);
  border-radius: var(--border-radius);
  overflow: hidden; /* 确保横幅不会溢出容器 */
  transition: all 0.3s ease; /* 添加过渡效果 */
}

/* 鼠标悬停效果 */
.article-container:hover {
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
  z-index: 1;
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

.article-header {
  height: fit-content;
  padding: 0;
  display: flex;
  align-items: center;
}

.avatar {
  width: 50px;
  height: 50px;
  margin: 0 !important;
  user-select: none;
}

.author {
  font-size: var(--text-size-author);
  color: var(--text-user-color);
  margin-left: 10px;
  font-weight: bold;
}

.article-main {
  height: fit-content;
  min-height: 95px;
  margin: 0;
  padding: 0;
  cursor: pointer;
}

.article-title {
  display: flex;
  align-items: center;
  margin: 10px 0;
}

.article-title h2 {
  font-size: var(--text-size-title);
  margin: 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 1; /* 一行文本 */
  line-clamp: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.article-main > p {
  font-size: var(--text-size-main);
  color: var(--text-sub-color);
  margin-top: 0;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
}

.article-main > h2:hover,
.article-title h2:hover,
.article-main > p:hover {
  color: var(--text-hover-color);
}

.article-footer {
  display: flex;
  justify-content: flex-start;
  height: fit-content;
  padding: 0;
  user-select: none;
}

.article-footer > div {
  width: fit-content;
  padding-right: 30px;
  display: flex;
  align-items: center;
}

.article-footer > div svg {
  width: 18px;
  height: 18px;
  margin-right: 2px;
}

.article-footer > div > span {
  font-size: var(--text-size-sub);
  color: var(--text-sub-color);
  margin-left: 5px;
}

.article-image {
  width: 200px;
  height: 150px;
  margin-left: 10px;
  border-radius: 10px;
  overflow: hidden;
  user-select: none;
}

.article-image .image {
  width: 200px;
  height: 150px;
  cursor: pointer;
}

.article-image .image:hover {
  transform: scale(1.05);
  transition: all 0.3s ease-in-out;
}
</style>
