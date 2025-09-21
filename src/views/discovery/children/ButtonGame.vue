<template>
  <div class="button-game-container">
    <div v-if="!userMadeChoice" class="game-section">
      <div class="button-wrapper">
        <div class="game-header">
          <div class="upper">你会</div>
          <div class="lower">按吗?</div>
        </div>

        <!-- 纯CSS实现的按钮 -->
        <div class="button-container">
          <div class="push-button" @click="makeChoice(1)">
            <div class="button-top">
              <!-- <span class="button-text">按我</span> -->
            </div>
            <div class="button-base"></div>
          </div>
        </div>
      </div>
      <div class="option-cards">
        <div class="card">
          <p>{{ currentOption?.benefit }}</p>
        </div>

        <div class="divider">但</div>

        <div class="card">
          <p>{{ currentOption?.cost }}</p>
        </div>
      </div>

      <div class="button-actions">
        <el-button class="action-btn reject-btn" @click="makeChoice(0)">
          我不会的
        </el-button>
      </div>
    </div>

    <div v-else class="game-section">
      <h1 class="title">你已按下<br />按钮</h1>

      <div class="results-section">
        <div class="progress-bar">
          <div
            class="progress-accept"
            :style="{ width: `${currentOption?.acceptRate || 0}%` }"></div>
          <div
            class="progress-reject"
            :style="{
              width: `${100 - (currentOption?.acceptRate || 0)}%`
            }"></div>
        </div>

        <div class="statistics">
          <div class="stat accept">
            <span class="stat-number">{{
              currentOption?.acceptCount || 0
            }}</span>
            <span class="stat-percent"
              >({{ Math.round(currentOption?.acceptRate || 0) }}%)</span
            >
            <span class="stat-label">用户按下了此按钮，</span>
          </div>
          <div class="stat reject">
            <span class="stat-number">{{
              currentOption?.rejectCount || 0
            }}</span>
            <span class="stat-percent"
              >({{ Math.round(100 - (currentOption?.acceptRate || 0)) }}%)</span
            >
            <span class="stat-label">没有。</span>
          </div>
        </div>
      </div>

      <div class="option-cards">
        <div class="benefit-card card">
          <p>{{ currentOption?.benefit }}</p>
        </div>

        <div class="divider">但</div>

        <div class="cost-card card">
          <p>{{ currentOption?.cost }}</p>
        </div>
      </div>

      <div class="button-actions">
        <el-button class="action-btn next-btn" @click="getNextOption">
          下一个
        </el-button>
      </div>
    </div>

    <!-- <div class="tag-filter" v-if="allTags.length > 0">
      <el-tag
        v-for="tag in allTags"
        :key="tag"
        :class="{ active: currentTag === tag }"
        @click="selectTag(tag)"
        effect="light">
        {{ tag }}
      </el-tag>
      <el-tag
        @click="selectTag('')"
        effect="light"
        :class="{ active: currentTag === '' }">
        全部
      </el-tag>
    </div> -->

    <!-- 评论区 -->
    <div class="comments-section">
      <el-card>
        <template #header>
          <div class="comments-header">
            <span>评论区</span>
            <span class="like-action" @click="handleLike">
              <el-icon :color="hasLiked ? '#FF6B6B' : '#909399'">
                <Star :fill="hasLiked ? '#FF6B6B' : 'transparent'" />
              </el-icon>
              <span>{{ likeCount }}</span>
            </span>
          </div>
        </template>

        <CommentInput
          @publish-content="handleAddComment"
          placeholder="分享你的想法..."
          v-if="currentOption" />

        <div class="comments-list" v-if="comments.length > 0">
          <CommentTree
            ref="commentTreeRef"
            :themeId="currentOption?.id || 0"
            :contentId="currentOption?.id || 0"
            theme="button_options"
            :pageSize="5" />
        </div>
        <el-empty description="暂无评论" v-else />
      </el-card>
    </div>

    <!-- 提交新点子按钮 -->
    <div class="new-idea-container">
      <el-button
        type="primary"
        class="new-idea-btn"
        @click="dialogVisible = true">
        <el-icon><Plus /></el-icon>
        我有新点子！
      </el-button>
    </div>

    <!-- 提交新选项对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="提交你的按钮选项"
      width="500px"
      center
      destroy-on-close>
      <el-form
        :model="newOption"
        label-width="80px"
        :rules="rules"
        ref="formRef">
        <el-form-item label="好处" prop="benefit">
          <el-input
            v-model="newOption.benefit"
            type="textarea"
            :rows="3"
            placeholder="按下按钮的好处..." />
        </el-form-item>

        <el-form-item label="代价" prop="cost">
          <el-input
            v-model="newOption.cost"
            type="textarea"
            :rows="3"
            placeholder="按下按钮的代价..." />
        </el-form-item>

        <el-form-item label="标签" prop="tags">
          <el-input
            v-model="newOption.tags"
            placeholder="使用英文逗号分隔多个标签，例如：生活,科技,道德" />
        </el-form-item>
      </el-form>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="submitNewOption">提交</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, reactive } from 'vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { Star, Plus } from '@element-plus/icons-vue'
import buttonGamesApi, {
  ButtonOptionVO,
  ButtonOptionCreation,
  UserChoiceDTO
} from '@/api/buttonGames'
import { useAuthStore } from '@/stores/auth'
import { Comment, ResponseResult, Page } from '@/types'
import commentsApi, {
  CommentRequest,
  ReplyRequest,
  Theme
} from '@/api/comments'
import CommentInput from '@/components/comments/CommentInput.vue'
import CommentTree from '@/components/comments/CommentTree.vue'
import likesApi from '@/api/likes'

// 用户状态
const authStore = useAuthStore()
const userId = computed(() => authStore.user?.id || 0)

// 选项相关
const currentOption = ref<ButtonOptionVO | null>(null)
const loading = ref(false)
const userMadeChoice = ref(false)
const currentTag = ref('')
const allTags = ref<string[]>([])

// 评论相关
const comments = ref<Comment[]>([])
const totalComments = ref(0)
const activeCommentId = ref(0)
const likedCommentIds = ref<number[]>([])
const likedReplyIds = ref<number[]>([])
const currentPage = ref(1)
const hasLiked = ref(false)
const likeCount = ref(0)
const commentTreeRef = ref(null)

// 新选项表单
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()
const newOption = reactive<ButtonOptionCreation>({
  benefit: '',
  cost: '',
  tags: ''
})

const rules: FormRules = {
  benefit: [
    { required: true, message: '请输入好处描述', trigger: 'blur' },
    { min: 2, max: 500, message: '长度在 2 到 500 个字符', trigger: 'blur' }
  ],
  cost: [
    { required: true, message: '请输入代价描述', trigger: 'blur' },
    { min: 2, max: 500, message: '长度在 2 到 500 个字符', trigger: 'blur' }
  ],
  tags: [{ required: true, message: '请输入至少一个标签', trigger: 'blur' }]
}

// 加载标签
const loadAllTags = async () => {
  try {
    const res = await buttonGamesApi.getAllTags()
    if (res.code === 200 && res.data) {
      allTags.value = res.data
    }
  } catch (error) {
    console.error('加载标签失败', error)
  }
}

// 选择标签
const selectTag = async (tag: string) => {
  currentTag.value = tag
  await getRandomOption()
}

// 获取随机选项
const getRandomOption = async () => {
  loading.value = true
  userMadeChoice.value = false
  try {
    let res
    if (currentTag.value) {
      res = await buttonGamesApi.getRandomOptionByTag(
        currentTag.value,
        userId.value
      )
    } else {
      res = await buttonGamesApi.getRandomOption(userId.value)
    }

    if (res.code === 200) {
      currentOption.value = res.data
      if (res.data.userChoice !== null) {
        userMadeChoice.value = true
      }
      // 加载点赞状态
      checkLikeStatus()
    } else {
      ElMessage.warning('没有更多选项了')
    }
  } catch (error) {
    console.error('获取选项失败', error)
    ElMessage.error('获取选项失败')
  } finally {
    loading.value = false
  }
}

// 用户选择
const makeChoice = async (choice: number) => {
  if (!currentOption.value || !userId.value) {
    ElMessage.warning('请先登录')
    return
  }

  const params: UserChoiceDTO = {
    userId: userId.value,
    optionId: currentOption.value.id,
    choiceResult: choice
  }

  try {
    const res = await buttonGamesApi.makeChoice(params)
    if (res.code === 200) {
      ElMessage.success('选择成功')
      userMadeChoice.value = true
      if (currentOption.value) {
        currentOption.value.userChoice = choice
        // 更新数据
        if (choice === 1) {
          currentOption.value.acceptCount++
        } else {
          currentOption.value.rejectCount++
        }
        currentOption.value.viewCount++
        // 重新计算接受率
        currentOption.value.acceptRate =
          (currentOption.value.acceptCount /
            (currentOption.value.acceptCount +
              currentOption.value.rejectCount)) *
          100
      }
    }
  } catch (error) {
    console.error('提交选择失败', error)
    ElMessage.error('提交选择失败')
  }
}

// 获取下一个选项
const getNextOption = () => {
  getRandomOption()
}

// 加载用户点赞过的评论ID
const loadLikedCommentIds = async () => {
  if (!userId.value) return

  try {
    const commentRes = await likesApi.getList({
      theme: 'comments',
      userId: userId.value
    })

    if (commentRes.code === 200) {
      likedCommentIds.value = commentRes.data || []
    }

    const replyRes = await likesApi.getList({
      theme: 'replies',
      userId: userId.value
    })

    if (replyRes.code === 200) {
      likedReplyIds.value = replyRes.data || []
    }
  } catch (error) {
    console.error('加载点赞状态失败', error)
  }
}

// 检查当前选项的点赞状态
const checkLikeStatus = async () => {
  if (!userId.value || !currentOption.value) return

  try {
    const res = await likesApi.getList({
      theme: 'button_options',
      userId: userId.value
    })

    if (res.code === 200 && res.data) {
      hasLiked.value = res.data.includes(currentOption.value.id)
      likeCount.value = currentOption.value.likeCount || 0
    }
  } catch (error) {
    console.error('加载点赞状态失败', error)
  }
}

// 添加评论
const handleAddComment = async (content: string) => {
  if (!userId.value || !currentOption.value) {
    ElMessage.warning('请先登录')
    return
  }

  const params: CommentRequest = {
    theme: 'button_options' as Theme,
    userId: userId.value,
    contentId: currentOption.value.id,
    content
  }

  try {
    const res = await commentsApi.add(params)
    if (res.code === 200) {
      ElMessage.success('评论成功')
    }
  } catch (error) {
    console.error('发布评论失败', error)
    ElMessage.error('发布评论失败')
  }
}

// 评论点赞
const handleCommentLike = async (contentId: number, theme: Theme) => {
  if (!userId.value) {
    ElMessage.warning('请先登录')
    return
  }

  try {
    const params = {
      theme,
      userId: userId.value,
      contentId
    }

    const res = await likesApi.clickLikes(params)
    if (res.code === 200) {
      // 更新点赞状态
      if (theme === 'comments') {
        if (res.data) {
          likedCommentIds.value.push(contentId)
        } else {
          const index = likedCommentIds.value.findIndex(
            (id) => id === contentId
          )
          if (index !== -1) {
            likedCommentIds.value.splice(index, 1)
          }
        }
      } else if (theme === 'replies') {
        if (res.data) {
          likedReplyIds.value.push(contentId)
        } else {
          const index = likedReplyIds.value.findIndex((id) => id === contentId)
          if (index !== -1) {
            likedReplyIds.value.splice(index, 1)
          }
        }
      }
    }
  } catch (error) {
    console.error('点赞操作失败', error)
    ElMessage.error('点赞操作失败')
  }
}

// 选项点赞
const handleLike = async () => {
  if (!userId.value || !currentOption.value) {
    ElMessage.warning('请先登录')
    return
  }

  try {
    const params = {
      theme: 'button_options' as Theme,
      userId: userId.value,
      contentId: currentOption.value.id
    }

    const res = await likesApi.clickLikes(params)
    if (res.code === 200) {
      hasLiked.value = res.data
      likeCount.value = res.data
        ? likeCount.value + 1
        : Math.max(0, likeCount.value - 1)
    }
  } catch (error) {
    console.error('点赞操作失败', error)
    ElMessage.error('点赞操作失败')
  }
}

// 回复评论
const handleReply = async (replyData: ReplyRequest, replyNickname: string) => {
  try {
    const res = await commentsApi.addReply(replyData)
    if (res.code === 200) {
      ElMessage.success(`回复 @${replyNickname} 成功`)
    }
  } catch (error) {
    console.error('回复评论失败', error)
    ElMessage.error('回复评论失败')
  }
}

// 显示回复框
const showInputBox = (commentId: number) => {
  activeCommentId.value = commentId
}

// 翻页
const pageChange = (page: number) => {
  currentPage.value = page
}

// 回复分页
const handleCurrentChange = (
  page: number,
  pageSize: number,
  commentId: number
) => {
  // 加载更多回复
  const comment = comments.value.find((c) => c.id === commentId)
  if (comment) {
    commentsApi
      .getRepliesList({
        commentId,
        page: page,
        pageSize
      })
      .then((res) => {
        if (res.code === 200 && res.data) {
          comment.replies = res.data.rows
        }
      })
  }
}

// 提交新选项
const submitNewOption = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const res = await buttonGamesApi.addOptionByUser(newOption)
        if (res.code === 200) {
          ElMessage.success('提交成功，等待管理员审核')
          // 重置表单
          newOption.benefit = ''
          newOption.cost = ''
          newOption.tags = ''
          formRef.value?.resetFields()
          // 关闭对话框
          dialogVisible.value = false
        }
      } catch (error) {
        console.error('提交选项失败', error)
        ElMessage.error('提交选项失败')
      }
    }
  })
}

onMounted(() => {
  getRandomOption()
  loadAllTags()
})
</script>

<style scoped>
.button-game-container {
  background-color: #4086f4;
  max-width: 100%;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.game-section {
  min-height: 100vh;
  margin: 0 auto;
  width: 800px;
  padding: 20px;
  color: white;
  overflow: hidden;
}

.button-wrapper {
  position: relative;
  margin: 0 auto;
  width: 100%;
  min-height: 40vh;
}

.game-header {
  position: absolute;
  top: 0;
  left: 0;
}

.upper {
  font-size: 3rem;
  font-weight: 500;
}
.lower {
  font-size: 3rem;
  font-weight: bold;
  line-height: 1.2;
  color: white;
}

/* 按钮样式 */
.button-container {
  position: absolute;
  left: 50%;
  bottom: 20%;
  transform: translateX(-50%);
  /* perspective: 500px; */
}

.push-button {
  position: relative;
  width: 140px;
  height: fit-content;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.button-top {
  position: relative;
  width: 100%;
  height: 70px;
  background-color: #e74c3c;
  border-radius: 50% / 10%;
  box-shadow: 0 0 10px rgba(0, 0, 0, 0.2);
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
  border-bottom: 2px solid rgba(0, 0, 0, 0.1);
}

/* 顶部边缘 */
.button-top::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50% / 10%;
  border-top: 2px solid rgba(0, 0, 0, 0.1);
  box-sizing: border-box;
}

/* 底部边缘 */
.button-top::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: 4px;
  background-color: rgba(0, 0, 0, 0.1);
  border-radius: 50%;
}

.button-base {
  position: absolute;
  top: 60px;
  left: -35px;
  width: 210px;
  height: 25px;
  background-color: #555;
  border-radius: 50%;
  z-index: 2;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.3);
}

/* 底座阴影 */
.button-base::before {
  content: '';
  position: absolute;
  top: -7px;
  left: 25px;
  width: 160px;
  height: 15px;
  background-color: #777;
  border-radius: 50%;
  z-index: 1;
}

.push-button:hover .button-top {
  background-color: #ff5e52;
  transform: translateY(-2px);
  box-shadow: 0 0 15px rgba(231, 76, 60, 0.5);
}

.push-button:active .button-top {
  transform: translateY(8px);
  box-shadow: 0 0 5px rgba(0, 0, 0, 0.3);
  background-color: #d44637;
}

/* .button-text {
  color: white;
  font-size: 1.8rem;
  font-weight: bold;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  letter-spacing: 1px;
  position: relative;
  z-index: 2;
} */

.option-cards {
  display: flex;
  flex-direction: column;
  gap: 20px;
  margin: 20px auto;
  max-width: 500px;
  width: 100%;
}

.card {
  background-color: white;
  color: #333;
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.card p {
  font-size: 1.1rem;
  line-height: 1.5;
  margin: 0;
  white-space: pre-line;
}

.divider {
  text-align: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
}

.button-actions {
  display: flex;
  justify-content: center;
  margin: 30px 0;
}

.action-btn {
  font-size: 1.2rem;
  padding: 15px 40px;
  border-radius: 8px;
  font-weight: bold;
  transition: all 0.3s;
}

.reject-btn {
  background-color: #e74c3c;
  border-color: #e74c3c;
  color: white;
}

.reject-btn:hover {
  background-color: #d44637;
  border-color: #d44637;
}

.next-btn {
  background-color: white;
  border-color: white;
  color: #4086f4;
}

.next-btn:hover {
  background-color: #f5f5f5;
  border-color: #f5f5f5;
}

.results-section {
  margin: 20px auto;
  max-width: 500px;
  width: 100%;
}

.progress-bar {
  height: 20px;
  background-color: #e74c3c;
  border-radius: 10px;
  display: flex;
  overflow: hidden;
  margin-bottom: 10px;
}

.progress-accept {
  height: 100%;
  background-color: #4cd964;
  transition: width 0.5s;
}

.progress-reject {
  height: 100%;
  background-color: #e74c3c;
  transition: width 0.5s;
}

.statistics {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.stat {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 1.1rem;
}

.stat-number {
  font-weight: bold;
  font-size: 1.3rem;
}

.stat-percent {
  font-size: 1rem;
  opacity: 0.8;
}

.accept .stat-number,
.accept .stat-percent {
  color: #4cd964;
}

.reject .stat-number,
.reject .stat-percent {
  color: #ff6b6b;
}

.tag-filter {
  padding: 20px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  background-color: white;
}

.tag-filter .el-tag {
  cursor: pointer;
  transition: all 0.3s;
}

.tag-filter .el-tag.active {
  background-color: #409eff;
  border-color: #409eff;
  color: white;
}

.comments-section {
  width: 50%;
  margin: 0 auto;
  border-radius: 10px;
}

.comments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.like-action {
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
}

.comments-list {
  margin-top: 20px;
}

.new-idea-container {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 100;
}

.new-idea-btn {
  border-radius: 50px;
  padding: 12px 24px;
  font-size: 16px;
  font-weight: bold;
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  gap: 8px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  width: 100%;
  gap: 10px;
}

.title {
  font-size: 3rem;
  font-weight: bold;
  line-height: 1.2;
  margin: 30px 0;
  color: white;
  text-align: center;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .game-section {
    width: 100%;
  }

  .title {
    font-size: 2.5rem;
  }

  .upper,
  .lower {
    font-size: 2.5rem;
  }

  .option-cards {
    margin: 10px;
  }

  .card {
    padding: 15px;
  }

  .card p {
    font-size: 1rem;
  }

  .action-btn {
    font-size: 1rem;
    padding: 12px 30px;
  }

  .new-idea-container {
    bottom: 20px;
    right: 20px;
  }

  .new-idea-btn {
    padding: 10px 20px;
    font-size: 14px;
  }

  .comments-section {
    width: 90%;
  }
}
</style>
