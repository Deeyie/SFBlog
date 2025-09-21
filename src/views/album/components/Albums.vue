<template>
  <div class="album-photo">
    <!-- 相册分类展示 -->
    <el-skeleton
      class="skeleton"
      :loading="loading"
      animated
      :count="3"
      :throttle="300">
      <template #template>
        <div>
          <el-skeleton-item
            variant="h3"
            style="
              font-size: 18px;
              margin-bottom: 10px;
              display: flex;
              align-items: center;
              width: 100px;
              border: 1px solid #ccc;
            " />
          <div
            style="
              display: flex;
              justify-content: space-between;
              width: calc(100% - 20px);
              height: 210px;
              padding: 10px;
            ">
            <div
              v-for="(item, idx) in [0, 1, 2, 3, 4]"
              style="border: 1px solid #ccc">
              <el-skeleton-item
                variant="image"
                style="width: 180px; height: 180px" />
              <el-skeleton-item
                variant="p"
                style="width: 150px; margin-top: 10px" />
            </div>
          </div>
        </div>
      </template>
      <template #default>
        <div class="album-category" v-if="albumsList.length && !loading">
          <div v-for="(albums, index) in albumsList" :key="index">
            <h3>
              {{ albums[0].categoryName }}
              <span class="count">{{ albums.length }}个</span>
            </h3>
            <ul>
              <li class="album-list">
                <AlbumItem
                  v-for="(item, idx) in albums"
                  :key="idx"
                  :album="item"
                  @albumClick="handleAlbumClick" />
              </li>
            </ul>
          </div>
        </div>
        <div class="no-album" v-if="!albumsList.length && !loading">
          暂无相册
        </div>
        <!-- 最近访客 -->
        <div class="visitor-section" v-if="!loading">
          <Visitor :themeId="2" />
        </div>
      </template>
    </el-skeleton>
  </div>

  <el-dialog
    v-model="dialogVisible"
    top="20px"
    width="88%"
    header-class="imgViewer-dialog-header"
    :show-close="false"
    :before-close="handleCancel">
    <ViewAlbumItem v-if="dialogVisible" :albumConfig="albumConfig" />
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import AlbumItem from './AlbumItem.vue'
import Visitor from './Visitor.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Category, Album, VisitorRecord, Page, Photo } from '@/types'
import { useAuthStore } from '@/stores/auth'
import { useAppStore } from '@/stores/app'
import categoriesService, { CategoryPageRequest } from '@/api/categories'
import albumsService, { AlbumPageRequest } from '@/api/albums'
import visitorRecordsService from '@/api/visitorRecords'
import ViewAlbumItem, { AlbumConfig } from './ViewAlbumItem.vue'

const auth = useAuthStore()
const app = useAppStore()
const dialogVisible = ref(false)
const loading = ref(true)
const categories = ref<Category[]>([])
const albumsList = ref<Album[][]>([])
const albumConfig = ref<AlbumConfig>({
  album: {} as Album,
  photos: [] as Photo[]
})
const visitsRecords = ref<Page<VisitorRecord>>()

onMounted(() => {
  createGallery()
})

const createGallery = async () => {
  await getCategories({ userId: 1, themeId: 2 })
  if (categories.value.length > 0) {
    for (const category of categories.value) {
      await getAlbums({ categoryId: category.id, userId: 1 })
    }
  }
  loading.value = false
  await getVisitsRecords()
}

/**
 * 获取分类列表
 */
async function getCategories(params: CategoryPageRequest) {
  const res = await categoriesService.getList(params)
  if (res.code !== 200) {
    ElMessage.error('获取分类失败')
    return
  }
  categories.value = res.data
}

async function getAlbums(params: AlbumPageRequest) {
  const res = await albumsService.getList(params)
  if (res.code !== 200) {
    ElMessage.error('获取相册失败')
  } else if (res.data.rows.length > 0) {
    albumsList.value.push(res.data.rows)
  }
}

const getVisitsRecords = async () => {
  const res = await visitorRecordsService.getList({
    themeId: 1,
    pageSize: 20
  })
  if (res.code !== 200) {
    ElMessage.error('获取访客记录失败')
  } else {
    visitsRecords.value = res.data
  }
}
const handleAlbumClick = async (album: Album) => {
  if (!auth.isOnlined) {
    ElMessage.warning('请先登录')
    app.showLoginForm = true
    return
  }
  if (auth.user.id !== album.ownerId && album.locked) {
    await ElMessageBox.confirm(
      '相册已锁定！您不是该相册的所有者，无法查看该相册！',
      '提示',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
      .then(() => {})
      .catch(() => {})
    return
  }
  albumConfig.value.album = album
  const res = await albumsService.getPhotos(album.id)
  if (res.code !== 200) {
    ElMessage.error('获取相册图片失败')
    return
  }
  albumConfig.value.photos = res.data
  dialogVisible.value = true
  albumsService.addViews(album.id)
}

const handleCancel = () => {
  dialogVisible.value = false
  albumConfig.value = {
    // 重置配置
    album: {} as Album,
    photos: [] as Photo[]
  }
}
</script>

<style scoped>
.album-photo {
  min-height: 85vh;
  background: var(--bg-white2-color);
  color: var(--text-main-color);
  padding: 10px;
}

.album-category {
  min-height: 62vh;
  margin-bottom: 20px;
}

.album-category h3 {
  font-size: 18px;
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.count {
  font-size: var(--text-size-mid);
  color: var(--text-app-color);
  margin-left: 5px;
}

.album-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
}

.no-album {
  text-align: center;
  height: 100%;
  font-size: 24px;
  color: var(--text-app-color);
}

.visitor-section {
  background: var(--bg-sub-color);
  padding: 15px;
}
</style>
