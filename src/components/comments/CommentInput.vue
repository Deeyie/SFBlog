<template>
  <div
    class="comment-input-container"
    v-click-outside="fold ? handleClickOutside : () => (isExpanded = true)">
    <div class="input-and-buttons" ref="inputarea">
      <div id="editor" @click="handleEditorClick">
        <el-input
          v-model="input_content"
          type="textarea"
          resize="none"
          :placeholder="placeholder"
          class="comment-input"
          @focus="isExpanded = true"
          ref="textarea"
          :maxlength="maxlength"
          :minlength="minlength"
          show-word-limit
          :autosize="{ minRows: 2, maxRows: 13 }" />
        <slot name="attachments"></slot>
        <div class="comment-pictures-upload" v-if="fileList.length > 0">
          <div id="content" style="transform: translateX(0px)">
            <div
              class="item"
              v-for="(item, index) in imagePreviews"
              :key="index">
              <img :src="item.url" :alt="item.name" />
              <div class="close" @click="removeImage(index)">
                <SvgIcon icon="icon-close" size="12px" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="function-buttons" :class="{ show: isExpanded }">
        <button @click="openEmojiBox" class="button">
          <SvgIcon icon="icon-biaoqing" size="16px" />
        </button>
        <button class="button" v-if="false">
          <SvgIcon icon="icon-aite" size="16px" />
        </button>
        <button
          v-if="allowSendPictures"
          @click="triggerFileInput"
          class="button">
          <SvgIcon icon="icon-zhaopian" size="16px" />
          <input
            ref="fileInput"
            type="file"
            accept="image/*"
            style="display: none"
            multiple
            @change="handleFileChange" />
        </button>
        <slot name="tools"></slot>
        <el-button
          class="publish-btn"
          @click="publishComment(input_content)"
          :disabled="!allowPublish"
          :loading="loading">
          {{ loading ? '冷却中' : '发布' }}
        </el-button>
      </div>
      <!-- <EmojiBox
        :show="emojiBoxShow"
        @insertEmoji="insertEmoji"
        @close-box="closeBox"></EmojiBox> -->
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, computed, onMounted, onUnmounted } from 'vue'
import { ElInput, ElMessage } from 'element-plus'
// import EmojiBox from '../EmojiBox.vue'
import SvgIcon from '../SvgIcon.vue'
import vClickOutside from '@/utils/vClickOutside' // 引入自定义指令
import { useCompRef } from '@/utils'
import eventBus from '@/utils/eventBus'

const input_content = ref('')
const emojiBoxShow = ref(false)
const inputarea = ref()
const textarea = useCompRef(ElInput)
const fileList = ref<File[]>([])
const imagePreviews = ref<{ url: string; name: string }[]>([])

const allowPublish = computed(() => {
  return (
    input_content.value.trim().length > props.minlength ||
    fileList.value.length > 0
  )
})
const loading = ref(false)

const props = defineProps({
  placeholder: {
    type: String,
    default: '你也来说两句吧~~~'
  },
  allowSendPictures: {
    type: Boolean,
    default: false
  },
  interval: {
    type: Number,
    default: 1500
  },
  fold: {
    type: Boolean,
    default: true
  },
  maxlength: {
    type: Number,
    default: 100
  },
  minlength: {
    type: Number,
    default: 0
  }
})

const emit =
  defineEmits<(e: 'publishContent', content: string, images: File[]) => void>()

let id: any = null
function publishComment(val: string) {
  loading.value = true
  id = setTimeout(() => {
    if (id) clearTimeout(id)
    loading.value = false
  }, props.interval)

  emit('publishContent', val, fileList.value)
}

const handlePublishComplete = () => {
  input_content.value = ''
  fileList.value = []
  imagePreviews.value = []
}

onMounted(() => {
  eventBus.on('publishCompleted', handlePublishComplete)
})

onUnmounted(() => {
  eventBus.off('publishCompleted', handlePublishComplete)
})

const openEmojiBox = () => {
  ElMessage({
    message: '功能维护中，敬请期待...',
    type: 'warning',
    grouping: true
  })
  // closeBox(false)
  // emojiBoxShow.value = true
}

const fileInput = ref<HTMLInputElement | null>(null)

// 触发文件选择框
const triggerFileInput = () => {
  if (fileInput.value) {
    fileInput.value.click()
  }
}

const handleFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement

  if (fileList.value.length > 9 || target.files.length > 9)
    return ElMessage.info('最多只能上传9张图片')

  if (target.files && target.files.length > 0) {
    for (const file of target.files) {
      fileList.value.push(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        imagePreviews.value.push({
          url: event.target?.result as string,
          name: file.name
        })
      }
      reader.readAsDataURL(file)
    }
  }
}

// 添加移除图片的方法
const removeImage = (index: number) => {
  imagePreviews.value.splice(index, 1)
  fileList.value.splice(index, 1)
}

const handleEditorClick = () => {
  if (textarea.value) {
    textarea.value.focus()
  }
}

const closeBox = (val: boolean) => {
  emojiBoxShow.value = val
}

const insertEmoji = (emoji: any) => {
  const textareaElement = textarea.value

  if (!textareaElement) return

  const cursorStart = textareaElement.selectionStart
  const cursorEnd = textareaElement.selectionEnd

  // 插入表情符号
  input_content.value =
    input_content.value.substring(cursorEnd) +
    emoji.name +
    input_content.value.substring(0, cursorStart)

  // 更新光标位置
  nextTick(() => {
    textareaElement.selectionStart = cursorStart + emoji.name.length
    textareaElement.selectionEnd = textareaElement.selectionStart
    textareaElement.focus()
  })
}

const isExpanded = ref(!props.fold)

const handleClickOutside = () => {
  isExpanded.value = false
  closeBox(false)
}
</script>

<style scoped>
.comment-input-container {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 8px;
}

.input-and-buttons {
  flex: 1;
  position: relative;
}

#editor {
  width: calc(100% - 2px);
  height: auto;
  border: #d2d4d6 1px solid;
  border-radius: 4px;
  cursor: text;
}

.comment-input {
  width: 100%;
}

:deep(.el-textarea__inner) {
  box-shadow: none !important;
}

.function-buttons {
  display: flex;
  align-items: center;
  padding-bottom: 0 !important;
  gap: 12px;
  opacity: 0;
  height: 0;
  overflow: hidden;
  transition: all 0.3s ease;
}

.function-buttons.show {
  opacity: 1;
  padding: 8px 0;
  height: auto;
}

.function-buttons > .button {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: var(--bg-sub-color);
  color: var(--text-main-color);
  cursor: pointer;
}

.function-buttons > .button:hover > svg {
  fill: var(--bg-hover-color);
}

.publish-btn {
  width: 80px;
  height: 35px;
  margin-left: auto;
  background-color: var(--bg-btn-color);
  border-radius: 5px;
  border-color: #87d0ff;
  color: var(--text-color);
  font-size: 16px;
}

.publish-btn:hover {
  background-color: var(--bg-hover-color);
}

.comment-pictures-upload {
  margin-top: 8px;
  padding: 0 8px 8px 8px;
}

.item {
  position: relative;
  display: inline-block;
  margin-right: 10px;
}

.item img {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 4px;
}

.close {
  width: 20px;
  height: 20px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(0, 0, 0, 0.2);
  border-bottom-left-radius: 4px;
  border-bottom-right-radius: 0px;
  border-top-left-radius: 0px;
  border-top-right-radius: 4px;
  position: absolute;
  top: 0;
  right: 0;
  cursor: pointer;
  fill: white;
}
</style>
