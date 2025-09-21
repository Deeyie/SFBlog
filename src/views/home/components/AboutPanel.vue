<template>
  <div class="blog_main_one_item">
    <h1 class="blog_main_one_title">关于</h1>
    <div class="tags-group-all">
      <div class="tags-group-container">
        <div class="tags-group-wrapper" v-for="index in 2" :key="index">
          <div class="a_c">
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/Vue.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/java.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
          </div>
          <div class="a_c">
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/maven.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/mysql.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
          </div>
          <div class="a_c">
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/redis.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/Vue.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
          </div>
          <div class="a_c">
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/mysql.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
            <div class="blog_main_one_item_icon">
              <el-image
                src="/toolIco/spring.png"
                style="width: 75px; height: 75px"
                lazy>
                <template #placeholder>
                  <div class="imgLoading"></div>
                </template>
              </el-image>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div class="mask" @click="router.push('/more/about')">
      <h1 style="margin-left: 10%">去看看</h1>
      <el-icon size="80" color="#fff" style="margin-left: 10%; bottom: 20%">
        <Right />
      </el-icon>
    </div>
  </div>
</template>
<script setup>
import { useRouter } from 'vue-router'
import { Right } from '@element-plus/icons-vue'
const router = useRouter()
</script>
<style scoped>
.blog_main_one_item {
  height: 100%;
  width: 49%;
  position: relative;
  overflow: hidden;
  background-color: #fff;
  cursor: pointer;
  /* border-radius: var(--border-radius); */
}

/* 关于和留言start */
.mask {
  background-color: var(--bg-blue-transparent-color);
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  color: #fff;
  backdrop-filter: blur(5px);
  flex-direction: column;
  transform: none;
  animation: slideOutToBottom 0.5s ease-in-out forwards;
}

.blog_main_one_item:hover .mask {
  animation: slideFromLeft 0.3s ease-in-out forwards;
}

@keyframes slideFromLeft {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(0);
  }
}

@keyframes slideOutToBottom {
  from {
    opacity: 1;
    transform: translateX(0);
  }
  to {
    opacity: 0;
    transform: translateX(100%);
  }
}

.mask h1 {
  font-size: 65px;
  letter-spacing: 3px;
  font-weight: 300;
}

.blog_main_one_item div {
  display: flex;
}

.blog_main_one_title {
  font-size: 40px;
  margin: 30px;
}

.blog_main_one_item_icon {
  background-color: #fff;
  width: 110px;
  height: 110px;
  box-shadow: 0 2px 16px -3px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 10px;
  border-radius: 20px;
}

.blog_main_one_item_icon img {
  width: 75px;
  height: 75px;
}

.a_c {
  display: flex;
  flex-direction: column;
}

@keyframes rowup {
  from {
    transform: translateX(0%);
  }

  to {
    transform: translateX(-50%);
  }
}

.tags-group-all {
  transform: rotate(-30deg);
}

.tags-group-wrapper {
  margin-top: -20px;
  display: flex;
  flex-wrap: nowrap;
  animation: rowup 10s linear infinite;
}

/* 关于和留言end */
</style>
