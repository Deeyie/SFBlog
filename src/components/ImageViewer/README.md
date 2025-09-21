# 图片浏览器组件 (ImageViewer)

一个功能强大的图片浏览和切换组件，支持缩略图导航、图片放大缩小和全屏显示功能。

## 主要功能

- **图片浏览和切换**：支持左右导航按钮和键盘方向键切换图片
- **缩略图导航**：底部显示缩略图列表，可点击选择或滚动浏览
- **图片缩放控制**：支持放大、缩小、重置和鼠标滚轮缩放
- **全屏显示模式**：支持切换全屏显示，按 F 键或点击全屏按钮
- **自定义信息面板**：可通过插槽自定义右侧信息显示
- **键盘快捷键**：支持多种键盘操作（方向键、+/-、F、ESC 等）

## 安装和使用

### 导入组件

```javascript
import { ImageViewer } from '@/components/ImageViewer'
```

### 基本用法

```vue
<template>
  <div class="viewer-container" style="height: 500px;">
    <ImageViewer
      :images="images"
      :initial-index="currentIndex"
      @update:current-index="currentIndex = $event" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ImageViewer } from '@/components/ImageViewer'

const currentIndex = ref(0)
const images = ref([
  {
    url: 'https://example.com/image1.jpg',
    thumbnail: 'https://example.com/thumbnail1.jpg',
    title: '图片标题',
    description: '图片描述'
  }
  // 更多图片...
])
</script>
```

### 对话框中使用

```vue
<template>
  <el-button @click="openViewer">打开图片浏览器</el-button>

  <el-dialog v-model="dialogVisible" fullscreen :append-to-body="true">
    <ImageViewer :images="images" :initial-index="currentIndex" />
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import { ImageViewer } from '@/components/ImageViewer'

const dialogVisible = ref(false)
const currentIndex = ref(0)
const images = ref([
  /* 图片数据 */
])

const openViewer = () => {
  dialogVisible.value = true
}
</script>
```

## 属性

| 属性名                     | 类型    | 默认值 | 说明                              |
| -------------------------- | ------- | ------ | --------------------------------- |
| images                     | Array   | []     | 图片数组，每个元素需包含 url 属性 |
| initialIndex               | Number  | 0      | 初始显示的图片索引                |
| showInfo                   | Boolean | true   | 是否显示右侧信息面板              |
| showThumbnailsInFullscreen | Boolean | false  | 全屏模式下是否显示缩略图          |

## 事件

| 事件名               | 参数                           | 说明                   |
| -------------------- | ------------------------------ | ---------------------- |
| update:current-index | (index: number)                | 当前图片索引变化时触发 |
| image-change         | (image: object, index: number) | 当前图片变化时触发     |

## 插槽

| 插槽名     | 说明                   |
| ---------- | ---------------------- |
| info-panel | 自定义右侧信息面板内容 |

## 图片对象属性

图片对象应包含以下属性：

- `url`（必需）：图片 URL
- `thumbnail`（可选）：缩略图 URL，如不提供则使用主图 URL
- `title`（可选）：图片标题
- `description`（可选）：图片描述
- `publishTime`（可选）：发布时间
- `size`（可选）：图片大小（字节）

## 键盘快捷键

- `←`：上一张图片
- `→`：下一张图片
- `+`/`=`：放大图片
- `-`：缩小图片
- `0`：重置缩放
- `F`：切换全屏模式
- `ESC`：退出全屏模式

## 示例

查看 `ImageViewerDemo.vue` 和 `ImageViewerPage.vue` 获取更多使用示例。
