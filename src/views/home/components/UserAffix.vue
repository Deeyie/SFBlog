<template>
  <div class="userInfo">
    <div class="header">
      <el-image
        :src="userInfo ? userInfo.avatar : '/image/avatar.jpg'"
        fit="cover" />
    </div>

    <div class="user_details">
      <div class="user_details_left">
        <span>{{ userInfo ? userInfo.username : 'Deeyie' }}</span>
        <span>{{
          userInfo ? userInfo.biography : '记录生活，分享经历。'
        }}</span>
      </div>
      <div class="user_details_ico">
        <svg class="icon" aria-hidden="true" @click="router.push('about')">
          <use xlink:href="#icon-a-shapeinfopressedfalse" />
        </svg>
      </div>
    </div>
  </div>
</template>
<script setup lang="ts">
import { useRouter } from 'vue-router'
import { ref, onMounted } from 'vue'
import { User } from '@/types'
import usersService from '@/api/users'
import { ElMessage } from 'element-plus'
const userInfo = ref<User>()

const router = useRouter()

onMounted(() => {
  // usersService.getUserDetail(1).then((res) => {
  //   if (res.code === 200) userInfo.value = res.data
  //   else {
  //     ElMessage.error('获取作者信息失败')
  //   }
  // })
})
</script>
<style scoped>
/* userInfo start*/
.userInfo {
  user-select: none;
  height: 260px;
  width: 100%;
  background-color: #358cff;
  border-radius: 10px;
  align-items: center;
  color: #fff;
  position: relative;
}

.header {
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.header div {
  margin: 10px 0;
  width: 80%;
  height: 80%;
  border-radius: 50%;
  border: 2px solid #fff;
}

.user_details {
  display: flex;
  width: 100%;
  height: fit-content;
}

.user_details_left {
  width: 80%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 20px;
}

.user_details_left span:nth-child(1) {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 1px;
}

.user_details_left span:nth-child(2) {
  font-size: 13px;
  opacity: 0.6;
}

.user_details_ico {
  width: 45%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user_details_ico svg {
  width: 30px;
  height: 30px;
  fill: #fff;
  cursor: pointer;
}

.user_details_ico svg:hover {
  fill: var(--text-hover-color);
}
</style>
