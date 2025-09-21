<template>
  <div class="article-wrapper" v-if="article">
    <!-- 文章头部 -->
    <header class="article-header">
      <h1 class="article-title">{{ article.title }}</h1>
      <div class="article-meta">
        <div class="article-meta-info">
          <span class="author">{{ article.author }}</span>
          <span class="publish-time">
            <el-tooltip
              :disabled="!article.updatedTime"
              class="box-item"
              effect="dark"
              style="width: fit-content"
              :content="`于${formattedTime(
                article.createdTime,
                'yyyy-MM-dd HH:mm:ss'
              )}发布`"
              placement="bottom">
              <span style="margin: 0">
                <SvgIcon icon="icon-weibiaoti--" />
                <span v-if="!article.updatedTime">
                  于{{
                    formattedTime(article.createdTime, 'yyyy-MM-dd HH:mm:ss')
                  }}发布
                </span>
                <span v-else>
                  已于{{
                    formattedTime(article.updatedTime, 'yyyy-MM-dd HH:mm:ss')
                  }}修改
                </span>
              </span>
            </el-tooltip>
          </span>
          <span class="reading-count">
            <SvgIcon icon="icon-a-shapeeyesopenpressedfalse" />
            阅读量{{ article.views }}
          </span>
          <span class="share-count" @click="clickShare">
            <SvgIcon icon="icon-fenxiang" />
            转发{{ article.shares }}
          </span>
          <span class="like-count" @click="toggleliked">
            <SvgIcon
              icon="icon-zan"
              :class="{ active: likedIdList.includes(article.id) }" />
            点赞数{{ article.likes }}
          </span>
        </div>

        <div class="article-tags">
          <span>分类专栏:</span>
          <a :href="`/articles?categoryId=${article.categoryId}`">
            {{ article.categoryName }}
          </a>
        </div>
      </div>
    </header>
    <!-- 文章描述 -->
    <div class="article-description">
      <div class="description"><SvgIcon icon="icon-miaoshu" />描述</div>
      <p class="description-text">
        {{ article.description }}
      </p>
    </div>
    <!-- 文章正文 -->
    <div class="article-content">
      <p v-html="article.content"></p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { Article } from '@/types'
import { formattedTime } from '@/utils'
import SvgIcon from '@/components/SvgIcon.vue'
import likesService, { LikedObject, Theme } from '@/api/likes'
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
const props = defineProps<{
  article: Article
}>()

const likedIdList = ref<number[]>([])

const getLikedIdList = async (params: { theme: Theme; userId: number }) => {
  const res = await likesService.getList(params)
  if (res.code !== 200) {
    ElMessage.error('获取点赞信息失败')
    return
  }
  likedIdList.value = res.data
}

const toggleliked = async () => {
  const params: LikedObject = {
    theme: 'articles',
    userId: useAuthStore().user?.id,
    contentId: props.article.id
  }
  const res = await likesService.clickLikes(params)
  if (res.code === 200) {
    if (likedIdList.value.includes(props.article.id)) {
      likedIdList.value = likedIdList.value.filter(
        (item) => item !== props.article.id
      )
      props.article.likes--
    } else {
      likedIdList.value.push(props.article.id)
      props.article.likes++
      ElMessage.success('喜欢就分享给其它人吧！')
    }
  }
}

const clickShare = () => {
  navigator.clipboard.writeText(window.location.href).then(() => {
    ElMessage.success('复制成功')
  })
}

onMounted(() => {
  getLikedIdList({
    theme: 'articles',
    userId: props.article.userId
  })
})
</script>

<style scoped lang="scss">
.article-wrapper {
  width: 100%;
  margin: 0 auto;

  .article-header {
    border-bottom: 1px solid #ccc;
    padding-bottom: 10px;
    margin-bottom: 20px;
    .article-title {
      font-size: 28px;
      margin: 0 0 10px 0;
      text-align: left;
    }

    .article-meta {
      user-select: none;

      padding: 10px;
      background-color: #f8f8f8;
      text-align: left;
      .article-meta-info {
        height: 25px;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        flex-direction: row;
        .like-count {
          cursor: pointer;
          &:hover {
            color: var(--text-hover-color);
            .svg-icon {
              fill: var(--text-hover-color);
            }
          }
        }
        .share-count {
          cursor: pointer;
          &:hover {
            color: var(--text-hover-color);
            .svg-icon {
              fill: var(--text-hover-color);
            }
          }
        }
        .active {
          fill: var(--text-active-color);
        }
      }
      span {
        margin-right: 10px;
        color: #999aaa;
        font-size: 14px;
        svg {
          width: 20px;
          height: 20px;
        }
      }
      .author {
        color: #555666;
      }
      .publish-time {
        margin: 0;
      }
      .article-tags {
        display: flex;
        align-items: center;
        justify-content: flex-start;
        margin-top: 10px;
        color: #999aaa;
        font-size: 14px;
        a {
          margin-left: 5px;
          padding: 5px;
          background-color: #ffffff;
          border: #eaeaef 1px solid;
          color: #5094dd;
          font-size: small;
        }
      }
    }
  }

  .article-description {
    background: linear-gradient(to right, #f7eff2, #ebf6f7);
    border-radius: 10px;
    padding: 10px;

    .description {
      width: fit-content;
      height: 30px;
      color: #4a4e66;
      font-weight: bold;
      text-align: left;
      display: flex;
      float: left;
      margin: 0 5px 0px 0;
      padding: 0 10px;
      font-size: 20px;
      align-items: center;

      border: 3px solid transparent;
      border-radius: 100px;
      background-clip: padding-box, border-box;
      background-origin: padding-box, border-box;
      background-image: linear-gradient(to right, #dbb6c6, #9bc8cd),
        linear-gradient(135deg, #e168a1, #1fd7fa);
      svg {
        width: 20px;
        height: 20px;
        fill: #4a4e66;
        margin-right: 5px;
      }
    }
    .description-text {
      margin: 0;
      font-size: 18px;
      line-height: 2;
      text-align: left;
    }
  }

  .article-content p {
    min-height: 60vh;
    padding: 20px;
    margin: 0;
  }
}
</style>
