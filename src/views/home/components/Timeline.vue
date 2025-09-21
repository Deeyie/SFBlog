<template>
  <div>
    <el-timeline style="padding: 20px">
      <el-timeline-item
        type="primary"
        :hollow="true"
        v-for="item in vlogList"
        :key="item.id"
        :timestamp="formattedTime(item.createdTime, 'yyyy-MM-dd')"
        placement="top">
        <el-card>
          <!-- <div class="avatar-area">
            <el-avatar :size="50" :src="item.avatar" fit="fill"
              ><img src="/image/noneimg.png" alt="无法加载" /></el-avatar
            ><span class="username">{{ item.username }}</span>
          </div> -->
          <MdPreview editorId="renew_editorId" :modelValue="item.content" />
        </el-card>
      </el-timeline-item>
    </el-timeline>
  </div>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import vlogsService, { VlogPageRequest } from '@/api/vlogs'
import { Vlog } from '@/types'
import { formattedTime } from '@/utils'
import { ElMessage } from 'element-plus'
import 'md-editor-v3/lib/style.css'
import { MdPreview } from 'md-editor-v3'

const vlogList = ref<Vlog[]>([])

async function getVlogList(params: VlogPageRequest | null = null) {
  const res = await vlogsService.getList(params)
  if (res.code === 200) {
    vlogList.value = res.data.rows
  } else {
    ElMessage.error('获取日志失败')
  }
}
onMounted(() => {
  getVlogList()
})
</script>
<style scoped>
.avatar-area {
  display: flex;
  align-items: center;
}

.username {
  font-size: var(--text-size-author);
  color: var(--text-user-color);
  margin-left: 10px;
  font-weight: bold;
}
</style>
