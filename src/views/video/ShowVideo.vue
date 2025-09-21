<template>
  <div class="content">
    <Videos />
  </div>
  <BackTop />
</template>

<script setup lang="ts">
import Videos from './components/Videos.vue'
import BackTop from '@/components/BackTop.vue'
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import visitorRecordsService from '@/api/visitorRecords'

const auth = useAuthStore()

onMounted(() => {
  visitorRecordsService.add({
    themeId: 3,
    userId: auth.user?.id ?? null
  })
})
</script>

<style scoped>
.content {
  width: 80%;
  margin: 10px auto 0 auto;
  min-height: 90vh;
  background-color: var(--bg-main-color);
}
</style>
