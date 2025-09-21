<template>
  <ul>
    <li class="item">
      <div>
        <div class="blog_main_two_title">
          <p>文章数量</p>
          <p>{{ articleTotalNum }}</p>
        </div>
        <div class="blog_main_two_hr"></div>
      </div>
      <div class="blog_main_two_ico">
        <el-icon size="80"><DocumentCopy /></el-icon>
      </div>
    </li>
    <li class="item">
      <div>
        <div class="blog_main_two_title">
          <p>运行天数</p>
          <p>{{ runningDays }}</p>
        </div>
        <div class="blog_main_two_hr"></div>
      </div>
      <div class="blog_main_two_ico">
        <el-icon size="80"><SwitchButton /></el-icon>
      </div>
    </li>
    <li class="item">
      <div>
        <div class="blog_main_two_title">
          <p>访问数量</p>
          <p>{{ visitorTotalNum }}</p>
        </div>
        <div class="blog_main_two_hr"></div>
      </div>
      <div class="blog_main_two_ico">
        <el-icon size="80"><View /></el-icon>
      </div>
    </li>
  </ul>
</template>
<script setup lang="ts">
import { DocumentCopy, SwitchButton, View } from '@element-plus/icons-vue'
import { onMounted, ref } from 'vue'
import articlesService from '@/api/articles'
import visitorRecordsService from '@/api/visitorRecords'
import { ElMessage } from 'element-plus'
const RUNNING_DATE = import.meta.env.VITE_WEB_RUNNING_DATE
const articleTotalNum = ref(0)
const visitorTotalNum = ref(0)
const runningDays = Math.floor(
  (new Date().getTime() - new Date(RUNNING_DATE).getTime()) / (3600 * 1000 * 24)
)

onMounted(() => {
  articlesService.getTotalNum().then((res) => {
    if (res.code === 200) {
      articleTotalNum.value = res.data
    } else {
      ElMessage.error('获取文章总数失败')
    }
  })

  visitorRecordsService.getTotalNum().then((res) => {
    if (res.code === 200) {
      visitorTotalNum.value = res.data
    } else {
      ElMessage.error('获取访问总数失败')
    }
  })
})
</script>
<style scoped>
div {
  height: 100%;
}

div > ul {
  display: flex;
  justify-content: space-between;
  height: 90px;
  padding: 0;
}

div > ul > li.item {
  background-image: linear-gradient(to right, #358cff, #25a8ff);
  transition: width 0.5s;
  width: 32%;
}

div > ul > li.item:nth-child(2) {
  background-image: linear-gradient(to right, #ff6755, #ff9146);
}

div > ul > li.item:nth-child(3) {
  background-image: linear-gradient(to right, #07f0c5, #1be9cb);
}

div > ul > li.item:hover {
  width: 44.8%;
}

div > ul > li.item:hover ~ li.item {
  width: 28%;
}

div > ul > li {
  font-size: 18px;
  color: #fff;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  overflow: hidden;
  position: relative;
}

.item div {
  /* padding: 25px 0 25px 30px; */
  /* z-index: 1; */
}

.blog_main_two_title {
  padding: 0 10px;
  width: 130px;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.blog_main_two_hr {
  width: 20px;
  border-top: 2px solid #fff;
}

.blog_main_two_ico {
  transition: transform 0.8s;
  transform: rotate(20deg);
  position: absolute;
  right: 5%;
  top: 8%;
  opacity: 0.5;
}

div > ul > li.item:hover .blog_main_two_ico {
  transform: rotate(0);
  transform: scale(0.6);
  animation: icoMove 0.5s infinite alternate;
}

@keyframes icoMove {
  from {
    top: 0px;
  }

  to {
    top: 20px;
  }
}

.blog_main_two_title p:last-child {
  opacity: 0;
  margin: 0;
  font-size: 30px;
}

.item:hover .blog_main_two_title p:last-child {
  opacity: 1;
  animation: num_Move 0.8s forwards;
}

@keyframes num_Move {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.item:hover .blog_main_two_title {
  animation: blog_main_two_div_width_Move 0.8s forwards;
}

@keyframes blog_main_two_div_width_Move {
  from {
    width: 130px;
  }

  to {
    width: 150px;
  }
}

@media (max-width: 1200px) {
  .blog_main_two {
    display: none !important;
  }
}
</style>
