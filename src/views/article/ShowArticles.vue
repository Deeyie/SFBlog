<template>
  <div class="content">
    <div class="left">
      <Articles />
    </div>
    <div class="right">
      <div class="right_item">
        <el-tabs stretch>
          <el-tab-pane label="🌎️ 访客地图">
            <div>
              <UserMap :width="100" :themeId="1" />
            </div>
          </el-tab-pane>
          <el-tab-pane label="✉︎ 热门评论" lazy :style="{ height }">
            <CommentTree
              :theme-id="1"
              :needScroll="true"
              :height="height - 300" />
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
  <BackTop />
</template>

<script setup lang="ts">
import { ref, defineAsyncComponent, onMounted } from 'vue'
import BackTop from '@/components/BackTop.vue'
import Articles from './components/Articles.vue'
import visitorRecordsService from '@/api/visitorRecords'
import { useAuthStore } from '@/stores/auth'
const auth = useAuthStore()

const CommentTree = defineAsyncComponent(
  () => import('@/components/comments/CommentTree.vue')
)
const UserMap = defineAsyncComponent(() => import('./components/UserMap.vue'))

// const affixKey = ref(0)
const height = ref(850)

// 记录访客信息
const recordVisitor = async (themeId: number) => {
  try {
    // 获取用户ID，如果未登录则为0或其他默认值
    const userId = auth.user?.id

    if (userId === undefined || userId === null || userId === 0) {
      return
    }
    // 构建访客记录请求参数
    const visitorRecordParams = {
      themeId,
      userId
    }

    // 调用添加访客记录API
    await visitorRecordsService.add(visitorRecordParams)
  } catch (error) {
    console.error('记录访客信息失败:', error)
  }
}

onMounted(() => {
  recordVisitor(1)
})
</script>

<style scoped>
.content {
  width: 80%;
  margin: 10px auto 0 auto;
  min-height: 100vh;
  display: flex;
}

.left {
  flex: 3;
  padding: 0 10px;
  background-color: #fff;
  box-shadow: 0 8px 16px -4px #2c2d300c;
  border-bottom-left-radius: 10px;
  border-bottom-right-radius: 10px;
}

.no-more {
  text-align: center;
  margin-bottom: 10px;
  color: var(--text-sub-color);
  font-size: 14px;
}

.right {
  flex: 2;
  padding: 0 10px;
}

.right_item {
  height: fit-content;
  background-color: #f5f5f5;
  border-radius: 10px;
  padding: 10px;
}
@media (max-width: 1000px) {
  .content {
    width: 100%;
  }

  .right {
    display: none;
  }
}
</style>
