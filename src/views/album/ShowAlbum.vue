<template>
  <div class="content">
    <Albums />
  </div>
  <BackTop />
</template>

<script setup lang="ts">
import Albums from './components/Albums.vue'
import BackTop from '@/components/BackTop.vue'
</script>

<style scoped>
.content {
  width: 80%;
  margin: 10px auto 0 auto;
  height: 100%;
}
</style>
