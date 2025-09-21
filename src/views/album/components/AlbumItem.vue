<template>
  <div class="album-card">
    <el-image
      class="album-cover"
      :src="album?.cover"
      fit="cover"
      alt="相册封面"
      @click="handleAlbumClick(album)">
      <template #placeholder>
        <img
          src="/loading/loading.gif"
          alt="loading"
          style="width: 100%; height: 100%" />
      </template>
      <template #error>
        <img
          src="/image/error_image.webp"
          alt="相册封面"
          style="width: 100%; height: 100%" />
      </template>
    </el-image>

    <div class="album-info">
      <div class="album-name" @click="handleAlbumClick(album)">
        {{ album.name }}
      </div>
      <svg class="icon" aria-hidden="true" v-if="album.locked">
        <use xlink:href="#icon-suo-guan"></use>
      </svg>
    </div>
    <div class="photo-count">
      <div>{{ album.photoCount }}</div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { PropType } from 'vue'
import { Album } from '@/types'
defineProps({
  album: {
    type: Object as PropType<Album>,
    default: () => []
  }
})
const emit = defineEmits(['albumClick'])

function handleAlbumClick(val: Album) {
  emit('albumClick', val)
}
</script>

<style scoped>
.album-card {
  width: 180px;
  height: 210px;
  padding: 10px;
  background-color: var(--bg-main-color);
  border: 1px solid #ccc;
  position: relative;
  color: var(--text-main-color);
}

.album-cover {
  width: 180px;
  height: 180px;
  cursor: pointer;
}

.album-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 5px;
}

.album-info > svg {
  width: 20px;
  height: 20px;
  cursor: pointer;
}

.album-name {
  font-size: var(--text-size-main);
  cursor: pointer;
}

.album-name:hover {
  text-decoration: underline;
}

.photo-count {
  position: absolute;
  display: flex;
  justify-content: flex-end;
  width: 180px;
  top: 158px;
  overflow: hidden;
}

.photo-count > div {
  font-size: 24px;
  color: var(--text-color);
  mix-blend-mode: hard-light;
}
</style>
