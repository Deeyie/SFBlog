<template>
  <div class="avatar-container">
    <div class="section-header">
      <h2>我的头像</h2>
      <p>您可以在这里更换您的个人头像</p>
    </div>

    <div class="avatar-content">
      <!-- 当前头像展示 -->
      <div class="current-avatar">
        <h3>当前头像</h3>
        <div class="avatar-preview-wrap">
          <div class="avatar-bg-anim"></div>
          <div class="avatar-icon">
            <SvgIcon icon="icon-user" size="28" />
          </div>
          <el-image
            :src="auth.user?.avatar"
            alt="用户头像"
            class="avatar-preview">
            <template #error>
              <img src="/image/default.png" alt="用户头像" />
            </template>
          </el-image>
        </div>
      </div>

      <!-- 上传新头像 -->
      <div class="upload-avatar">
        <h3>上传新头像</h3>

        <!-- 上传区域 - 未选择图片时显示 -->
        <el-upload
          v-if="!imageFile"
          class="upload-area"
          :auto-upload="false"
          :show-file-list="false"
          drag
          accept=".jpg, .jpeg, .png"
          :on-change="handleFileChange"
          :before-upload="beforeAvatarUpload">
          <div class="upload-inner">
            <el-icon class="upload-icon"><Plus /></el-icon>
            <div class="upload-text">将图片拖拽到此处或点击上传图片</div>
            <div class="upload-tips">支持 JPG、PNG 格式，文件小于 4MB</div>
          </div>
        </el-upload>

        <!-- 裁剪区域 - 选择图片后显示 -->
        <div v-else class="cropper-container">
          <div class="cropper-wrapper">
            <Cropper
              class="cropper"
              :src="previewSrc"
              :stencil-props="{
                type: 'circle',
                aspectRatio: 1
              }"
              @change="onChange"
              ref="cropperRef" />
          </div>

          <!-- 预览区域 -->
          <div class="preview-container">
            <div class="preview-title">预览</div>
            <div class="preview-circle">
              <img v-if="previewResult" :src="previewResult" alt="预览头像" />
            </div>
            <div class="preview-actions">
              <el-button @click="reset" class="action-btn">重新选择</el-button>
              <el-button
                type="primary"
                @click="uploadAvatar"
                :loading="uploading"
                class="action-btn">
                更新头像
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElLoading, ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import SvgIcon from '@/components/SvgIcon.vue'
import usersService, { UserUpdateDTO } from '@/api/users'
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'
import fileService from '@/api'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const imageFile = ref<File | null>(null)
const previewSrc = ref('')
const previewResult = ref('')
const uploading = ref(false)
const cropperRef = ref<any>(null)

const reset = () => {
  imageFile.value = null
  previewSrc.value = ''
  previewResult.value = ''
}

// 文件上传前的验证
const beforeAvatarUpload = (file: File) => {
  const isJpgOrPng = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 4

  if (!isJpgOrPng) {
    ElMessage.error('头像图片只能是 JPG 或 PNG 格式!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('头像图片大小不能超过 4MB!')
    return false
  }
  return true
}

// 文件选择处理
const handleFileChange = (file: any) => {
  if (!beforeAvatarUpload(file.raw)) {
    return
  }

  imageFile.value = file.raw
  const reader = new FileReader()
  reader.onload = (e) => {
    previewSrc.value = e.target?.result as string
  }
  reader.readAsDataURL(file.raw)
}

// 裁剪变化时更新预览
const onChange = ({ coordinates, canvas }: any) => {
  if (canvas) {
    previewResult.value = canvas.toDataURL()
  }
}

// 上传头像
const uploadAvatar = async () => {
  if (!cropperRef.value || !imageFile.value) return
  let loading
  try {
    uploading.value = true
    loading = ElLoading.service({
      lock: true,
      text: '上传中，请稍后......',
      background: 'rgba(0, 0, 0, 0.7)'
    })

    // 获取裁剪后的图片数据
    const { canvas } = cropperRef.value.getResult()

    // 将Canvas转为Blob
    canvas.toBlob(async (blob: Blob) => {
      if (!blob) {
        ElMessage.error('裁剪图片失败')
        uploading.value = false
        return
      }

      // 创建新的File对象
      const croppedFile = new File([blob], imageFile.value!.name, {
        type: imageFile.value!.type
      })

      const res = await fileService.uploadFile(
        'avatar',
        croppedFile,
        null,
        null,
        false
      )
      if (res.code === 200) {
        const params: UserUpdateDTO = {
          avatar: res.data.pop(),
          id: auth.user?.id
        }
        const res2 = await usersService.updateUser(params)
        if (res2.code === 200) {
          ElMessage.success('头像更新成功')
          auth.refreshUser()
          imageFile.value = null // 重置状态
        } else {
          ElMessage.error('头像更新失败')
        }
      } else {
        ElMessage.error(res.message || '头像上传失败')
      }
    }, imageFile.value.type)
  } catch (error) {
    console.error('上传头像失败', error)
    ElMessage.error('上传头像失败')
  } finally {
    uploading.value = false
    loading.close()
  }
}
</script>

<style scoped>
.avatar-container {
  background-color: white;
  border-radius: 12px;
  padding: 32px 20px;
  box-shadow: 0 4px 32px 0 rgba(0, 0, 0, 0.08);
  max-width: 100%;
  margin: 0 auto;
}

.section-header {
  margin-bottom: 36px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 18px;
}

.section-header h2 {
  font-size: 22px;
  color: #18191c;
  margin-bottom: 8px;
}

.section-header p {
  font-size: 15px;
  color: #61666d;
  margin: 0;
}

.avatar-content {
  display: grid;
  grid-template-columns: 1fr 2fr;
  gap: 30px;
}

@media (max-width: 768px) {
  .avatar-content {
    grid-template-columns: 1fr;
  }
}

/* 当前头像区域 */
.current-avatar {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.current-avatar h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 24px;
  align-self: flex-start;
}

.avatar-preview-wrap {
  position: relative;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.avatar-bg-anim {
  position: absolute;
  width: 300%;
  height: 300%;
  top: -100%;
  left: -100%;
  background: linear-gradient(
    45deg,
    rgba(131, 58, 180, 0.3) 0%,
    rgba(253, 29, 29, 0.3) 50%,
    rgba(252, 176, 69, 0.3) 100%
  );
  animation: rotate 10s linear infinite;
  z-index: 1;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.avatar-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 2;
  opacity: 0.7;
}

.avatar-preview {
  position: absolute;
  top: 4px;
  left: 4px;
  right: 4px;
  bottom: 4px;
  border-radius: 50%;
  overflow: hidden;
  z-index: 3;
  background: #fff;
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 上传区域 */
.upload-avatar h3 {
  font-size: 18px;
  color: #333;
  margin-bottom: 24px;
}

.upload-area {
  border: 1px dashed #dcdfe6;
  border-radius: 12px;
  /* padding: 40px 20px; */
  text-align: center;
  transition: all 0.3s;
  background: #f9f9f9;
}

.upload-area:hover {
  border-color: #409eff;
  background: #f5f7fa;
}

:deep(.el-upload-dragger) {
  background: #f9f9f9 !important;
  width: 100%;
  height: 100%;
}

/* .upload-inner {
  cursor: pointer;
  background: #f9f9f9;
} */

.upload-icon {
  font-size: 48px;
  color: #909399;
  margin-bottom: 16px;
}

.upload-text {
  font-size: 16px;
  color: #606266;
  margin-bottom: 8px;
}

.upload-tips {
  font-size: 14px;
  color: #909399;
  margin-top: 12px;
}

/* 裁剪区域 */
.cropper-container {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

@media (max-width: 992px) {
  .cropper-container {
    grid-template-columns: 1fr;
  }
}

.cropper-wrapper {
  width: 100%;
  height: 360px;
  background: #f5f5f5;
  border-radius: 12px;
  overflow: hidden;
}

.cropper {
  height: 100%;
  background: #f0f0f0;
}

/* 预览区域 */
.preview-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.preview-title {
  font-size: 16px;
  color: #606266;
  margin-bottom: 20px;
}

.preview-circle {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  margin-bottom: 24px;
  background: #f0f0f0;
}

.preview-circle img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

.action-btn {
  min-width: 100px;
}
</style>
