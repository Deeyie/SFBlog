<template>
  <div class="feedback-center">
    <!-- 顶部鼓励区 -->
    <header class="header-section">
      <div class="header-content">
        <h1 class="header-title">您的反馈对本站非常重要！</h1>
        <p class="header-subtitle">
          您的每一个建议都将帮助本站不断改进，为您提供更好的服务。请畅所欲言，分享您的想法和感受吧！
        </p>
        <div class="header-action">
          <a @click="scrollToForm" class="action-button">
            立即反馈
            <SvgIcon class="down-arrow" icon="icon-xiajiantou" size="20" />
          </a>
        </div>
      </div>
      <div class="stars-bg"></div>
    </header>

    <!-- 反馈显示区 -->
    <section class="feedback-display-section">
      <div class="section-header">
        <h2 class="section-title">当前需要处理的问题</h2>
        <p class="section-subtitle">作者正在马不停蹄地解决问题</p>
      </div>

      <div class="feedback-cards" v-if="unprocessedFeedbackList.length > 0">
        <!-- 反馈卡片 -->
        <div
          class="feedback-card"
          v-for="(feedback, index) in unprocessedFeedbackList"
          :key="feedback.feedbackId">
          <div class="card-header">
            <h3 class="card-title">{{ feedback.title }}</h3>
            <span
              :class="{
                statusTag: true,
                statusProcessed: feedback.status === 2,
                statusProcessing: feedback.status === 1,
                statusReady: feedback.status === 0,
                statusReject: feedback.status === 3
              }">
              {{ formatStatus(feedback.status) }}
            </span>
          </div>
          <p class="card-content">{{ feedback.content }}</p>
          <div class="card-user-info">
            <span>{{ formatFeedbackType(feedback.feedbackType) }}</span>
            <span>{{ formattedTime(feedback.createdTime, 'yyyy-MM-dd') }}</span>
          </div>
          <div class="card-response">
            <p
              class="response-content"
              :style="
                feedback.status === 0 ? 'color:  #065f8c;' : 'color: #b45309;'
              ">
              <i class="el-icon" v-if="feedback.status === 1">
                <el-icon class="is-loading"><loading /></el-icon
              ></i>
              <SvgIcon
                icon="icon-shizhong"
                size="15"
                style="fill: currentColor"
                v-if="feedback.status === 0" />
              {{ feedback.response ?? '反馈等待处理' }}
            </p>
          </div>
        </div>
      </div>
      <div class="no-feedback" v-else>
        <p>期待你的反馈！！！</p>
      </div>
    </section>

    <!-- 反馈表单区 -->
    <section id="feedback-form" class="feedback-section">
      <div class="container">
        <div class="form-header">
          <h2>提交您的反馈</h2>
          <p>您的意见将帮助我们做得更好</p>
        </div>
        <el-form
          ref="feedbackFormRef"
          :model="formData"
          :rules="formRules"
          label-width="100px"
          class="feedback-form"
          label-position="top"
          require-asterisk-position="right"
          :scroll-to-error="true"
          @submit.prevent="submitForm">
          <el-form-item label="反馈标题" prop="title">
            <el-input
              v-model="formData.title"
              maxlength="20"
              show-word-limit
              placeholder="请简要描述您的反馈" />
          </el-form-item>

          <el-form-item label="反馈类型" prop="feedbackType">
            <el-radio-group v-model="formData.feedbackType">
              <el-radio value="1">功能建议</el-radio>
              <el-radio value="2">问题反馈</el-radio>
              <el-radio value="3">其他</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="反馈内容" prop="content">
            <el-input
              v-model="formData.content"
              type="textarea"
              :rows="5"
              maxlength="500"
              show-word-limit
              resize="none"
              placeholder="请详细描述您的反馈内容" />
          </el-form-item>

          <el-form-item label="上传附件">
            <el-upload
              v-model:file-list="fileList"
              action="#"
              list-type="picture-card"
              :limit="6"
              :auto-upload="false"
              :on-change="handleFileChange"
              :on-exceed="handleExceed"
              :on-remove="handleRemove"
              :before-upload="beforeUpload"
              multiple>
              <template #default>
                <el-icon><Plus /></el-icon>
              </template>
              <template #file="{ file }">
                <div>
                  <img
                    class="el-upload-list__item-thumbnail"
                    :src="file.url"
                    alt="" />
                  <span class="el-upload-list__item-actions">
                    <span
                      class="el-upload-list__item-preview"
                      @click="handlePictureCardPreview(file)">
                      <el-icon><ZoomIn /></el-icon>
                    </span>
                    <span
                      class="el-upload-list__item-delete"
                      @click="handleRemove(file)">
                      <el-icon><Delete /></el-icon>
                    </span>
                  </span>
                </div>
              </template>
              <template #tip>
                <div class="el-upload__tip">
                  最多上传6张图片，总大小不超过25MB
                </div>
              </template>
            </el-upload>
            <el-dialog v-model="dialogVisible">
              <el-image
                ref="imageRef"
                w-full
                :src="dialogImageUrl"
                alt="Preview Image"
                :preview-src-list="previewImageList" />
            </el-dialog>
          </el-form-item>

          <el-form-item label="联系方式">
            <el-input
              v-model="formData.contactInfo"
              placeholder="电话/邮箱/微信等" />
          </el-form-item>

          <el-form-item>
            <el-button type="primary" native-type="submit" class="form-button">
              <SvgIcon icon="icon-submit1" size="25" />
              提交反馈
            </el-button>
          </el-form-item>
        </el-form>
      </div>
    </section>

    <!-- 历史反馈展示区 -->
    <section class="feedback-display-section">
      <div class="section-header">
        <h2 class="section-title">历史反馈与处理情况</h2>
        <p class="section-subtitle">我们重视每一位用户的意见</p>
      </div>

      <div class="feedback-cards" v-if="processedFeedbackList.length > 0">
        <!-- 反馈卡片 -->
        <div
          class="feedback-card"
          v-for="(feedback, index) in processedFeedbackList"
          :key="feedback.feedbackId">
          <div class="card-header">
            <h3 class="card-title">{{ feedback.title }}</h3>
            <span
              :class="{
                statusTag: true,
                statusProcessed: feedback.status === 2,
                statusProcessing: feedback.status === 1,
                statusReady: feedback.status === 0,
                statusReject: feedback.status === 3
              }">
              {{ formatStatus(feedback.status) }}
            </span>
          </div>
          <p class="card-content">{{ feedback.content }}</p>
          <div class="card-user-info">
            <span>{{ formatFeedbackType(feedback.feedbackType) }}</span>
            <span>{{ formattedTime(feedback.createdTime, 'yyyy-MM-dd') }}</span>
          </div>
          <div class="card-response">
            <p
              class="response-content"
              :style="
                feedback.status === 2 ? 'color: #6d28d9;' : 'color: #991b1b;'
              ">
              <i class="el-icon" v-if="feedback.status === 3">
                <SvgIcon icon="icon-close" size="20" style="fill: #991b1b" />
              </i>
              <i class="el-icon" v-if="feedback.status === 2">
                <el-icon><check /></el-icon>
              </i>
              {{ feedback.response }}
            </p>
          </div>
        </div>
      </div>
      <div class="no-feedback" v-else>
        <p>暂无历史反馈</p>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import {
  ElImage,
  ElMessage,
  ElNotification,
  FormInstance,
  FormRules,
  UploadFile,
  UploadUserFile
} from 'element-plus'

import { Check, Loading, Plus, ZoomIn, Delete } from '@element-plus/icons-vue'
import SvgIcon from '@/components/SvgIcon.vue'
import { Feedback } from '@/types'
import feedbacksService, {
  FeedbackCreation,
  FeedbackQuery
} from '@/api/feedbacks'
import { useAuthStore } from '@/stores/auth'
import { formattedTime, useCompRef } from '@/utils'

const auth = useAuthStore()
// 表单引用
const feedbackFormRef = ref<FormInstance>()

const unprocessedFeedbackList = ref<Feedback[]>([])

const processedFeedbackList = ref<Feedback[]>([])

// 表单数据
const formData = reactive<FeedbackCreation>({
  userId: auth.user?.id ?? null,
  title: '',
  content: '',
  feedbackType: null,
  feedbackChannel: null,
  contactInfo: ''
})

// 文件上传相关
const fileList = ref<UploadUserFile[]>([])
const dialogImageUrl = ref('')
const dialogVisible = ref(false)

const imageRef = useCompRef(ElImage)
const previewImageList = ref<string[]>([])

// 表单错误信息
const formErrors = reactive({
  title: '',
  content: '',
  name: ''
})

const formatFeedbackType = (type: number) => {
  switch (type) {
    case 1:
      return '功能建议'
    case 2:
      return '问题反馈'
    case 3:
      return '其他'
    default:
      return '未知'
  }
}

const formatStatus = (status: number) => {
  switch (status) {
    case 0:
      return '待处理'
    case 1:
      return '处理中'
    case 2:
      return '已解决'
    case 3:
      return '已拒绝'
    default:
      return '未知'
  }
}

const formRules = reactive<FormRules>({
  title: [
    { required: true, message: '请输入反馈标题', trigger: 'blur' },
    { min: 2, max: 20, message: '标题长度应在2-20个字符之间', trigger: 'blur' }
  ],
  content: [
    { required: true, message: '请输入反馈内容', trigger: 'blur' },
    {
      min: 10,
      max: 500,
      message: '内容长度应在10-500个字符之间',
      trigger: 'blur'
    }
  ],
  feedbackType: [{ required: true, message: '请选择反馈类型', trigger: 'blur' }]
})

const isApp = () => {
  if (typeof window !== 'undefined' && window.navigator) {
    const userAgent = window.navigator.userAgent.toLowerCase()
    // 假设 App 的 userAgent 里包含 'starfind-app'
    return userAgent.includes('starfind-app')
  }
  return false
}

// 平滑滚动到表单区域
const scrollToForm = () => {
  const formElement = document.getElementById('feedback-form')
  if (formElement) {
    // 获取元素的位置（相对于视口）
    const elementPosition = formElement.getBoundingClientRect().top
    // 获取当前页面滚动的位置
    const offsetPosition = elementPosition + window.scrollY - 70

    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    })
  }
}

// 文件上传相关方法
const handleFileChange = (uploadFile: UploadFile) => {
  fileList.value = fileList.value.slice()
  previewImageList.value.push(uploadFile.url || '')

  console.log(previewImageList.value)
}

// 文件数量超出限制处理
const handleExceed = () => {
  ElMessage.warning('最多只能上传6张图片')
}

// 文件移除处理
const handleRemove = (uploadFile: UploadFile) => {
  const index = fileList.value.findIndex((file) => file.uid === uploadFile.uid)
  if (index !== -1) {
    fileList.value.splice(index, 1)
    previewImageList.value.splice(index, 1)
  }
}

// 文件上传前验证
const beforeUpload = (file: File) => {
  // 检查文件类型
  const isImage = file.type.startsWith('image/')
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }

  // 计算当前已选文件的总大小
  const currentTotalSize = fileList.value.reduce((total, item) => {
    // 如果是File对象，直接使用size属性
    if (item.raw) {
      return total + item.raw.size
    }
    // 如果没有raw属性，尝试使用size属性
    return total + (item.size || 0)
  }, 0)

  // 检查总大小是否超过25MB
  const isLt25M = currentTotalSize + file.size <= 48 * 1024 * 1024
  if (!isLt25M) {
    ElMessage.error('上传图片总大小不能超过48MB，单张不超过8M!')
    return false
  }

  return true
}

// 图片预览
const handlePictureCardPreview = (uploadFile: UploadFile) => {
  dialogImageUrl.value = uploadFile.url || ''
  imageRef.value?.showPreview()
}

// 验证表单
const validateForm = () => {
  let isValid = true

  // 验证标题
  if (!formData.title) {
    formErrors.title = '请输入反馈标题'
    isValid = false
  } else if (formData.title.length < 2 || formData.title.length > 50) {
    formErrors.title = '标题长度应在2-50个字符之间'
    isValid = false
  } else {
    formErrors.title = ''
  }

  // 验证内容
  if (!formData.content) {
    formErrors.content = '请输入反馈内容'
    isValid = false
  } else if (formData.content.length < 10 || formData.content.length > 500) {
    formErrors.content = '内容长度应在10-500个字符之间'
    isValid = false
  } else {
    formErrors.content = ''
  }

  return isValid
}

// 提交表单
const submitForm = async () => {
  if (validateForm()) {
    formData.feedbackChannel = 2
    if (isApp()) {
      formData.feedbackChannel = 1
    }

    // 提交表单数据
    const res = await feedbacksService.add(formData)
    if (res.code !== 200) {
      ElMessage.error('提交失败，请稍后再试')
      return false
    }

    // 上传文件处理
    if (fileList.value.length > 0) {
      try {
        // 显示上传中提示
        const loadingInstance = ElNotification({
          title: '上传中',
          message: '正在上传附件，请稍候...',
          type: 'info',
          duration: 0
        })

        // 获取所有文件的原始File对象
        const files = fileList.value
          .map((file) => file.raw)
          .filter((file) => file !== undefined) as File[]

        // 上传文件
        const uploadResult = await feedbacksService.addAttachments(
          files,
          res.data.feedbackId
        )

        // 关闭上传提示
        loadingInstance.close()

        if (uploadResult.code !== 200) {
          ElMessage.error('文件上传失败，请稍后再试')
          return false
        }
        ElMessage.success('反馈成功')
      } catch (error) {
        console.error('文件上传出错:', error)
        ElMessage.error('文件上传出错，请稍后再试')
        return false
      }
    }

    ElNotification({
      title: '提交成功',
      message: '感谢您的反馈，我们会尽快处理！',
      type: 'success',
      duration: 3000
    })

    // 重置表单
    formData.title = ''
    formData.content = ''
    formData.feedbackChannel = null
    formData.contactInfo = ''
    formData.feedbackType = null
    fileList.value = [] // 清空文件列表

    const params: FeedbackQuery = {
      page: 1,
      pageSize: 10,
      status: [0, 1]
    }
    unprocessedFeedbackList.value = (await getFeedbackList(params)).rows

    // 滚动到顶部
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  } else {
    ElMessage.error('请完善表单信息')
    return false
  }
}

const getFeedbackList = async (params: FeedbackQuery) => {
  const res = await feedbacksService.page(params)
  if (res.code !== 200) {
    ElMessage.error('获取反馈列表失败')
    return
  }
  return res.data
}

onMounted(async () => {
  const params: FeedbackQuery = {
    page: 1,
    pageSize: 100,
    status: [0, 1]
  }
  unprocessedFeedbackList.value = (await getFeedbackList(params)).rows
  params.status = [2, 3]
  processedFeedbackList.value = (await getFeedbackList(params)).rows
})
</script>

<style scoped>
/* 动画效果 */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.feedback-center {
  width: 100vw;
  background-color: #eef2ff;
  min-height: 100vh;
  margin: 0 auto;
  color: var(--text-main-color);
}

/* 顶部鼓励区 */
.header-section {
  background: linear-gradient(135deg, #7e3af2, #975af3);
  color: #ffffff;
  padding-top: 4rem; /* 64px */
  padding-bottom: 4rem; /* 64px */
  padding-left: 1rem; /* 16px */
  padding-right: 1rem; /* 16px */
  position: relative;
  user-select: none;
}

@media (min-width: 768px) {
  .header-section {
    padding-left: 2rem; /* 32px */
    padding-right: 2rem; /* 32px */
  }
  .header-title {
    font-size: 2.5rem; /* 40px */
  }
  .header-subtitle {
    font-size: 1.5rem; /* 24px */
  }
}

.header-content {
  max-width: 80rem; /* 1280px */
  margin-left: auto;
  margin-right: auto;
  text-align: center;
  position: relative;
  z-index: 10;
  animation: fadeIn 0.5s ease-in-out;
}

.header-title {
  font-size: 1.875rem; /* 30px */
  font-weight: 700;
  margin-bottom: 1.5rem; /* 24px */
}

.header-subtitle {
  font-size: 1.25rem; /* 20px */
  margin-bottom: 2rem; /* 32px */
  line-height: 1.5;
}

.header-action {
  display: flex;
  justify-content: center;
}

.action-button {
  background-color: #ffffff;
  color: #7e3af2;
  padding-left: 2rem; /* 32px */
  padding-right: 2rem; /* 32px */
  padding-top: 0.75rem; /* 12px */
  padding-bottom: 0.75rem; /* 12px */
  border-radius: 9999px;
  font-weight: 600;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
  cursor: pointer;
}

.action-button:hover {
  background-color: #f5f3ff;
  transform: translateY(-2px);
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1),
    0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

.action-button:active {
  transform: translateY(1px);
  box-shadow: 0 5px 10px -3px rgba(0, 0, 0, 0.1),
    0 2px 5px -2px rgba(0, 0, 0, 0.05);
}

.down-arrow {
  display: inline-block;
  font-weight: 700;
  margin-left: 0.5rem; /* 8px */
  fill: currentColor;
}

.stars-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 100 100"><circle cx="20" cy="20" r="1" fill="white" opacity="0.7"/><circle cx="50" cy="30" r="1" fill="white" opacity="0.7"/><circle cx="80" cy="20" r="1" fill="white" opacity="0.7"/><circle cx="30" cy="60" r="1" fill="white" opacity="0.7"/><circle cx="70" cy="70" r="1" fill="white" opacity="0.7"/><circle cx="10" cy="80" r="1" fill="white" opacity="0.7"/><circle cx="40" cy="90" r="1" fill="white" opacity="0.7"/><circle cx="90" cy="50" r="1" fill="white" opacity="0.7"/></svg>');
  background-size: 100px 100px;
  opacity: 0.3;
  z-index: 0;
}

/* 中部反馈展示区 */

@media (min-width: 768px) {
  .feedback-display-section {
    padding-left: 2rem; /* 32px */
    padding-right: 2rem; /* 32px */
  }
  .section-title {
    font-size: 1.875rem; /* 30px */
  }
  .feedback-cards {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
.feedback-display-section {
  padding-top: 3rem; /* 48px */
  padding-bottom: 3rem; /* 48px */
  padding-left: 1rem; /* 16px */
  padding-right: 1rem; /* 16px */
  max-width: 72rem; /* 1152px */
  margin-left: auto;
  margin-right: auto;
  position: relative;
  z-index: 10;
}

.section-header {
  margin-bottom: 3rem; /* 48px */
  text-align: center;
}

.section-title {
  font-size: 1.5rem; /* 24px */
  font-weight: 700;
  color: #5b21b6;
  margin-bottom: 0.5rem; /* 8px */
}

.section-subtitle {
  font-size: 16px;
  color: #7e3af2;
}

.feedback-cards {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.5rem; /* 24px */
}

.feedback-card {
  background-color: #ffffff;
  border-radius: 0.5rem; /* 8px */
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  padding: 1.5rem; /* 24px */
  transition: all 0.2s ease;
  animation: fadeIn 0.5s ease-in-out;
  animation-delay: 0.1s;
}

.feedback-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem; /* 16px */
}

.card-title {
  font-size: 1.125rem; /* 18px */
  font-weight: 600;
  color: #5b21b6;
}

.statusTag {
  font-size: 0.75rem; /* 12px */
  padding-left: 0.5rem; /* 8px */
  padding-right: 0.5rem; /* 8px */
  padding-top: 0.25rem; /* 4px */
  padding-bottom: 0.25rem; /* 4px */
  border-radius: 9999px;
}

.statusProcessed {
  background-color: #f3e8ff;
  color: #5b21b6;
}

.statusProcessing {
  background-color: #fef3c7;
  color: #b45309;
}

.statusReady {
  background-color: #e0f2fe;
  color: #065f8c;
}
.statusReject {
  background-color: #fef2f2;
  color: #991b1b;
}

.card-content {
  color: #4b5563;
  margin-bottom: 1rem; /* 16px */
}

.card-user-info {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: var(--text-sub-color);
  margin-bottom: 15px;
}

.card-response {
  margin-top: 1rem; /* 16px */
  padding-top: 1rem; /* 16px */
  border-top: #f3f4f6 solid 1px;
}

.response-content {
  font-size: 0.875rem; /* 14px */
  display: flex;
  align-items: center;
}

.response-content i {
  margin-right: 5px;
}

.no-feedback {
  text-align: center;
  font-size: 24px;
}

/* 底部反馈表单区 */
/* 基础样式重置 */

/* 容器布局 */
@media (min-width: 768px) {
  .feedback-section {
    padding-left: 2rem; /* 32px */
    padding-right: 2rem; /* 32px */
  }
  .form-header h2 {
    font-size: 1.875rem; /* 30px */
  }
}
.feedback-section {
  padding-top: 3rem; /* 48px */
  padding-bottom: 3rem; /* 48px */
  padding-left: 1rem; /* 16px */
  padding-right: 1rem; /* 16px */
  background-color: #ffffff;
  position: relative;
  z-index: 10;
}

.container {
  max-width: 42rem; /* 672px */
  margin-left: auto;
  margin-right: auto;
}

/* 表单头部样式 */
.form-header {
  text-align: center;
  margin-bottom: 2rem; /* 32px */
}

.form-header h2 {
  font-size: 1.5rem; /* 24px */
  font-weight: 700;
  color: #5b21b6;
  margin-bottom: 0.5rem; /* 8px */
}

.form-header p {
  color: #4b5563;
}

/* 表单通用样式 */

.form-button {
  width: 100%;
  height: 3rem;
  margin-top: 1rem; /* 16px */
  background-color: #7c3aed;
  color: #ffffff;
  padding-top: 0.75rem; /* 12px */
  padding-bottom: 0.75rem; /* 12px */
  padding-left: 1rem; /* 16px */
  padding-right: 1rem; /* 16px */
  border-radius: 0.375rem; /* 6px */
  font-weight: 700;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.form-button:hover {
  background-color: #6d28d9;
  transform: translateY(-1px);
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

.form-button:active {
  background-color: #5b21b6;
  transform: translateY(1px);
  box-shadow: 0 2px 4px -1px rgba(0, 0, 0, 0.1);
}

.form-button svg {
  fill: currentColor;
  margin-right: 0.5rem; /* 8px */
}

/* 文件上传样式 */
.file-upload {
  margin-bottom: 0.5rem;
  width: 100%;
  color: #4f46e5;
}

.file-upload label {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1rem;
  border: 2px dashed #8b5cf6;
  border-radius: 0.375rem;
  cursor: pointer;
  background-color: #faf5ff;
  transition: background-color 0.2s;
}

.file-upload label:hover {
  background-color: #f3e8ff;
}

.file-upload i {
  color: #a855f7;

  margin-right: 0.5rem;
}

.file-upload span {
  font-weight: 500;
}

/* 响应式网格布局 */
.grid-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

@media (min-width: 768px) {
  .grid-row {
    grid-template-columns: repeat(2, 1fr);
  }
}

.form-col {
  display: flex;
  flex-direction: column;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .header-title {
    font-size: 24px;
  }

  .header-subtitle {
    font-size: 16px;
  }

  .section-title {
    font-size: 22px;
  }

  .feedback-cards {
    grid-template-columns: 1fr;
  }

  .form-user-info {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
