<template>
  <el-pagination
    class="el-p custom-pagination"
    v-model:current-page="currentPage"
    v-model:page-size="pageSize"
    :disabled="disabled"
    :background="background"
    layout="prev, pager, next"
    :total="total"
    @current-change="handleCurrentChange" />
</template>
<script lang="ts" setup>
import { ref } from 'vue'

const currentPage = ref(1)
const pageSize = ref(4)
const background = ref(false)
const disabled = ref(false)
const total = ref(16)

const handleCurrentChange = (newPage: number) => {
  currentPage.value = newPage
}
</script>
<style scoped>
/* 修改分页器的整体样式 */
.custom-pagination {
  display: flex;
  justify-content: center;
  color: #ffffff;
  padding: 10px;
  border-radius: 5px;
}

/* 修改页码按钮的样式 */
:deep(.custom-pagination .el-pager li) {
  background-color: #4a2c6d;
  color: #ffffff;
  border: 1px solid #7f3d8b;
  border-radius: 3px;
  transition: background-color 0.3s;
}

:deep(.custom-pagination .el-pager li:hover) {
  background-color: #7f3d8b;
}

/* 修改当前页码按钮的样式 */
:deep(.custom-pagination .el-pager li.is-active) {
  background-color: #f7f7b6;
  color: #000000;
}

/* 修改上一页和下一页按钮的样式 */
:deep(.custom-pagination .btn-prev),
:deep(.custom-pagination .btn-next) {
  background-color: #4a2c6d;
  color: #ffffff;
  border: 1px solid #7f3d8b;
  border-radius: 3px;
  transition: background-color 0.3s;
}

:deep(.custom-pagination .btn-prev:hover),
:deep(.custom-pagination .btn-next:hover) {
  background-color: #7f3d8b;
}

/* 修改上一页和下一页按钮禁用状态的样式 */
:deep(.custom-pagination .btn-prev[disabled]),
:deep(.custom-pagination .btn-next[disabled]) {
  background-color: #333;
  border-color: #444;
  color: #666;
  cursor: not-allowed;
}
</style>
