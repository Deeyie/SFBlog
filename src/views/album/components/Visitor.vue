<template>
  <div class="visitor-header">
    <span>最近访客</span>
    <span>访客总数: {{ visitsRecords.total | 0 }}</span>
  </div>
  <div class="visitor-list" v-if="visitsRecords.total">
    <div v-for="(visitor, index) in visitsRecords.rows">
      <el-image
        :key="index"
        :src="visitor.avatar"
        alt="访客头像"
        class="visitor-avatar">
        <template #error>
          <img src="/image/noneimg.png" alt="无法加载" class="visitor-avatar" />
        </template>
        <template #placeholder>
          <img
            src="/loading/loading.gif"
            alt="加载头像中"
            class="visitor-avatar" />
        </template>
      </el-image>
      <span>{{ visitor.visitor }}</span>
      <div>{{ formattedTime(visitor.lastVisitTime, 'yyyy-MM') }}</div>
    </div>
  </div>
  <div v-else class="no-visitor">暂无访客</div>
</template>
<script lang="ts" setup>
import { formattedTime } from '@/utils'
import { Page, VisitorRecord } from '@/types'
import { onMounted, ref } from 'vue'
import visitorRecordsService from '@/api/visitorRecords'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  themeId: {
    type: Number,
    required: true
  }
})
const visitsRecords = ref<Page<VisitorRecord>>({
  total: 0,
  rows: []
})
const auth = useAuthStore()

const getVisitsRecords = async () => {
  const res = await visitorRecordsService.getList({
    themeId: props.themeId,
    pageSize: 20
  })
  if (res.code !== 200) {
    ElMessage.error('获取访客记录失败')
  } else {
    visitsRecords.value = res.data
  }
}

const visit = async () => {
  const params = {
    themeId: props.themeId,
    userId: auth.user?.id
  }
  visitorRecordsService.add(params)
}

onMounted(() => {
  if (auth.isOnlined) visit()
  getVisitsRecords()
})
</script>
<style scoped>
.visitor-header {
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  font-size: var(--text-size-sub);
  color: var(--text-main-color);
}

.visitor-header span:first-child {
  font-size: var(--text-size-title);
  margin-right: 10px;
}

.visitor-header span:last-child {
  color: var(--text-sub-color);
}

.visitor-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(75px, 1fr));
  gap: 5px;
  font-size: var(--text-size-sub);
}

.visitor-list div {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 75px;
  height: fit-content;
  position: relative;
}

.visitor-avatar {
  width: 75px !important;
  height: 75px !important;
}

.visitor-avatar + span {
  position: absolute;
  width: 75px;
  text-align: center;
  top: 55px;
  padding-bottom: 2.5px;
  background: linear-gradient(to top, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
  color: var(--text-color);
}

.visitor-avatar + span + div {
  margin-top: 5px;
  color: var(--text-sub-color);
}

.no-visitor {
  text-align: center;
  font-size: var(--text-size-sub);
  color: var(--text-sub-color);
}
</style>
