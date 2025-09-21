<template>
  <el-empty v-if="loading" description="加载中...">
    <template #image>
      <RunningSquirrel />
    </template>
  </el-empty>

  <el-empty
    v-else-if="!hasResults"
    class="empty-container"
    description="没有找到相关内容">
  </el-empty>

  <div v-else>
    <ViewAlbumItem
      :albumConfig="albumConfig"
      style="height: calc(100vh - 70px)" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import ViewAlbumItem, { AlbumConfig } from '../components/ViewAlbumItem.vue'
import { Album, Photo } from '@/types'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import { ElMessage } from 'element-plus'
import albumsService from '@/api/albums'

const albumConfig = ref<AlbumConfig>({
  album: {} as Album,
  photos: [] as Photo[]
})
const route = useRoute()
const app = useAppStore()
const auth = useAuthStore()
const loading = ref(true)
const hasResults = ref(true)

const getAlbum = async () => {
  const id = Number(route.query.id)
  if (!id) {
    ElMessage.error('参数错误')
    return
  }
  const res = await albumsService.getDetail(id)
  if (res.code === 200) {
    albumConfig.value.album = res.data
    const photosRes = await albumsService.getPhotos(id)
    if (photosRes.code === 200) {
      albumConfig.value.photos = photosRes.data
      loading.value = false
    }
    return
  }
  hasResults.value = false
}

onMounted(async () => {
  if (!auth.isOnlined) {
    ElMessage.warning('请先登录')
    app.showLoginForm = true
    return
  }
  await getAlbum()
})
</script>

<style scoped>
.empty-container {
  height: calc(100vh - 70px);
  background-color: #fff;
}
</style>
