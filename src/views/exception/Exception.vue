<template>
  <el-result title="404" sub-title="错误，页面不存在">
    <template #icon>
      <el-image src="/other/2.gif" />
    </template>
    <template #extra>
      <el-button type="primary" @click="goBack">回到主页</el-button>
    </template>
  </el-result>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goBack = () => {
  router.push('/home')
}
</script>
