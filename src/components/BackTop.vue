<template>
  <el-backtop
    :right="30"
    :bottom="40"
    style="background-color: transparent; width: 95px; height: 150px">
    <div
      class="backTop"
      @mouseenter="backTopEnter"
      @mouseout="backTopout"
      @click="backClick"
      :style="imgSty"></div>
  </el-backtop>
</template>
<script setup>
import { ref } from 'vue'

// 返回顶部
const imgSty = ref('background-position: 0px -20px')
const backTopEnter = () => {
  imgSty.value = 'background-position: 0px -185px'
}
const backTopout = () => {
  imgSty.value = 'background-position: 0px -20px'
}
const backClick = () => {
  imgSty.value = 'background-position: 0px -385px'
}
</script>
<style scoped>
.backTop {
  width: 100%;
  height: 100%;
  background: url(/other/backtotop.png) no-repeat;
}

@media (max-width: 800px) {
  .backTop {
    display: none;
  }
}
</style>
