<template>
  <div class="lesson-push">
    <div class="container">
      <!-- 顶部告示 -->
      <div class="notice-card">
        <div class="notice-header">
          <div class="notice-icon floating">
            <SvgIcon icon="icon-a-shapenoticepressedfalse" style="fill: #fff" />
          </div>
          <div class="notice-title">
            <h1>课表推送服务申请</h1>
            <p>请填写以下信息以订阅你的课表推送服务</p>
          </div>
        </div>
        <div class="notice-info">
          <SvgIcon
            icon="icon-a-shapeinfopressedfalse"
            style="fill: currentColor" />
          <p>
            当你授权成功后，每天晚上21点45分，系统会以邮件的形式为你推送明天的课程并在上课当日每节课上课前30分钟左右再次提醒，因此请确保邮箱账号完整无误！若明天没有课程，系统不会为你推送课程。系统推送的课程信息为教务系统中最新的课程信息。如果你有更好的建议或者发现了BUG可以联系我！
          </p>
        </div>
      </div>

      <!-- 授权表单 - 使用Element Plus -->
      <div class="form-card">
        <div class="form-header">
          <h2>授权信息</h2>
          <div class="remaining-count">
            <span>感谢你的信任</span>
            <!-- <span>{{ remainingCount }}</span> 剩余名额 -->
          </div>
        </div>

        <div class="form-body">
          <el-form
            :model="formData"
            :rules="rules"
            ref="formRef"
            label-position="top"
            class="auth-form">
            <el-form-item
              label="账号（即登录教务系统的账号/学号）"
              prop="account">
              <el-input
                :prefix-icon="useSvgIcon('icon-zhanghaoquanxianguanli')"
                v-model="formData.account"
                maxlength="10"
                placeholder="请输入你的账号" />
            </el-form-item>

            <el-form-item label="密码（登录教务系统的密码）" prop="password">
              <el-input
                :prefix-icon="useSvgIcon('icon-key')"
                v-model="formData.password"
                type="password"
                placeholder="请输入你的密码"
                show-password />
            </el-form-item>

            <el-form-item
              label="邮箱（如需微信/QQ邮箱提醒请输入QQ邮箱）"
              prop="email">
              <el-input
                :prefix-icon="useSvgIcon('icon-youxiang1')"
                v-model="formData.email"
                type="email"
                placeholder="请输入你的邮箱" />
            </el-form-item>

            <el-form-item label="邮箱验证码" prop="verificationCode">
              <div class="verification-code-wrapper">
                <el-input
                  :prefix-icon="useSvgIcon('icon-Safe')"
                  v-model="formData.verificationCode"
                  placeholder="请输入验证码" />
                <el-button
                  class="get-code-btn"
                  @click="getVerificationCode"
                  :disabled="isCountingDown"
                  :class="{ disabled: isCountingDown }">
                  {{
                    isCountingDown
                      ? countdown + '秒后可重新获取'
                      : countdownText
                  }}
                </el-button>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button
                type="primary"
                class="submit-btn pulse"
                @click="submitForm">
                <SvgIcon icon="icon-submit" style="fill: #fff" /> 确认授权
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>

      <!-- 使用说明 -->
      <div class="info-card">
        <h2>使用说明</h2>
        <div class="info-list">
          <div class="info-item">
            <div class="info-icon">
              <SvgIcon icon="icon-a-shapeeditpressedfalse" />
            </div>
            <p>成功提交后，系统会将你的课表信息每日定时推送到你提供的邮箱。</p>
          </div>
          <div class="info-item">
            <div class="info-icon">
              <SvgIcon icon="icon-a-shapeeditpressedfalse" />
            </div>
            <p>
              微信开启邮箱提醒：打开微信APP->我->设置->通用->辅助功能->点击QQ邮箱提醒并启用且开启接收邮件提醒。开启后绑定你提交的QQ邮箱账号即可。
              <br />
              QQ开启邮箱提醒：打开手机QQ->顶部搜索输入QQ邮箱提醒->关注QQ邮箱提醒公众号->点击后再点击右上角接收文章推送（该功能默认开启，若你没有主动关闭该功能则无需理会）。
              <br />
              如果你已经安装了QQ邮箱APP，那么QQ邮箱也会推送给你。如果你使用其它邮箱接收，在提交信息时填写相应的邮箱账号即可。
            </p>
          </div>
          <div class="info-item">
            <div class="info-icon">
              <SvgIcon icon="icon-a-shapeeditpressedfalse" />
            </div>
            <p>
              注意：一个账号只能绑定一个邮箱，一个邮箱只能绑定一个账号，测试期间暂不支持换绑操作，若你真的需要换绑，请联系管理员。若密码输入错误请再次重新提交相同的账号和邮箱信息即可更改密码，若提交信息有误，系统将自动删除你提交的信息。
              <br />
              推送时间：即日起到7月12日每天晚上9点45分，推送明天所有的课程信息。
            </p>
          </div>
          <div class="info-item">
            <div class="info-icon">
              <SvgIcon icon="icon-a-shapeeditpressedfalse" />
            </div>
            <p>
              服务完全免费，你的信息已被加密仅用于推送课程信息，不会用于任何其他用途。
            </p>
          </div>
        </div>
      </div>
    </div>

    <!-- 通知弹窗 -->
    <div class="modal-overlay" v-if="showModal" @click="closeModal">
      <div class="modal" :class="{ show: showModal }" @click.stop>
        <div class="modal-content">
          <div class="success-icon" v-if="isSuccess">
            <SvgIcon icon="icon-duihao" />
          </div>
          <div class="error-icon" v-else>
            <SvgIcon icon="icon-cuowu" />
          </div>
          <h3>{{ modalTitle }}</h3>
          <p>{{ modalMessage }}</p>
          <button class="modal-btn" @click="closeModal">确定</button>
        </div>
      </div>
    </div>

    <!-- 页脚 -->
    <footer class="footer">
      <p>测试阶段，名额用完后即下线</p>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, reactive } from 'vue'
import SvgIcon from '@/components/SvgIcon.vue'
import { ElMessage } from 'element-plus'
import schedulesService from '@/api/schedules'
import verifyService from '@/api/verify'
import { useSvgIcon } from '@/hooks/icon'

// 表单数据
const formRef = ref(null)
const formData = reactive({
  account: '',
  password: '',
  email: '',
  verificationCode: ''
})

// 表单验证规则
const rules = {
  account: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { pattern: /^\d{10}$/, message: '账号必须为10位数字', trigger: 'blur' }
  ],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
  ],
  verificationCode: [
    { required: true, message: '请输入验证码', trigger: 'blur' }
  ]
}

// 数据
const remainingCount = ref(0)
const isCountingDown = ref(false)
const countdown = ref(60)
const countdownText = ref('获取验证码')
const showModal = ref(false)
const modalTitle = ref('')
const modalMessage = ref('')
const isSuccess = ref(false)

// 获取剩余名额
const getInventory = async () => {
  const res = await schedulesService.getInventory()
  if (res.code === 200) {
    remainingCount.value = res.data.inventory
  }
}

// 获取验证码
const getVerificationCode = async () => {
  // 验证邮箱格式
  if (!formData.email || !formData.email.includes('@')) {
    ElMessage.error('请输入正确的邮箱格式')
    return
  }

  // 开始倒计时
  isCountingDown.value = true
  countdown.value = 60
  countdownText.value = `重新获取(${countdown.value})`

  const timer = setInterval(() => {
    countdown.value--
    countdownText.value = `重新获取(${countdown.value})`

    if (countdown.value <= 0) {
      clearInterval(timer)
      isCountingDown.value = false
      countdownText.value = '获取验证码'
    }
  }, 1000)

  const res = await verifyService.SendEmailCode(formData.email)
  if (res.code === 200) {
    ElMessage.success('发送成功')
  }
}

// 提交表单
const submitForm = () => {
  formRef.value.validate(async (valid) => {
    if (valid) {
      const res = await schedulesService.submitAuthInfo(
        formData.account,
        formData.password,
        formData.email,
        formData.verificationCode
      )
      if (res.code === 200) {
        modalTitle.value = '提交成功'
        isSuccess.value = true
      } else {
        modalTitle.value = '提交失败'
        isSuccess.value = false
      }

      modalMessage.value = res.message
      showModal.value = true

      // 清空表单
      formRef.value.resetFields()
    } else {
      ElMessage.error('请正确填写表单信息')
    }
  })
}

// 关闭弹窗
const closeModal = () => {
  showModal.value = false
}

// 页面加载时获取剩余名额
onMounted(() => {
  getInventory()
})
</script>

<style lang="scss" scoped>
// 动画
@keyframes float {
  0%,
  100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  20%,
  60% {
    transform: translateX(-5px);
  }
  40%,
  80% {
    transform: translateX(5px);
  }
}

// 主样式
.lesson-push {
  min-height: 100vh;
  background: linear-gradient(to bottom, #eef2ff, #f5f3ff);
  font-family: sans-serif;
  position: relative;
}

// 容器
.container {
  max-width: 64rem;
  margin: 0 auto;
  padding: 3rem 1rem;
  position: relative;
  z-index: 10;
}

// 卡片通用样式
%card {
  background-color: white;
  border-radius: 0.75rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  transition: all 0.3s;
  margin-bottom: 2rem;

  &:hover {
    box-shadow: 0 10px 15px rgba(0, 0, 0, 0.1);
  }
}

// 顶部告示卡片
.notice-card {
  @extend %card;
  padding: 1.5rem;
  box-shadow: 0 0 15px rgba(124, 58, 237, 0.5);

  .notice-header {
    display: flex;
    align-items: center;
    margin-bottom: 1rem;

    .notice-icon {
      width: 3rem;
      height: 3rem;
      border-radius: 50%;
      background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1rem;
      color: white;
      animation: float 3s ease-in-out infinite;
    }

    .notice-title {
      h1 {
        font-size: 1.875rem;
        font-weight: 700;
        color: #4338ca;
        margin: 0 0 0.25rem;
      }

      p {
        color: #8b5cf6;
        margin: 0;
      }
    }
  }

  .notice-info {
    background-color: #eef2ff;
    border-radius: 0.5rem;
    padding: 1rem;
    border-left: 4px solid #6366f1;
    display: flex;
    align-items: flex-start;

    svg {
      color: #6366f1;
      margin-right: 0.5rem;
      flex-shrink: 0;
      margin-top: 0.25rem;
    }

    p {
      color: #4338ca;
      margin: 0;
    }
  }
}

// 表单卡片
.form-card {
  @extend %card;
  padding: 2rem;

  .form-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 1.5rem;

    h2 {
      font-size: 1.5rem;
      font-weight: 600;
      color: #4338ca;
      margin: 0;
    }

    .remaining-count {
      background-color: #f3e8ff;
      color: #7e22ce;
      padding: 0.25rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.875rem;
      font-weight: 500;

      &.zero {
        background-color: #fee2e2;
        color: #b91c1c;
      }
    }
  }

  .form-body {
    display: flex;
    flex-direction: column;
  }
}

// Element Plus 表单样式覆盖
.auth-form {
  :deep(.el-form-item__label) {
    font-size: 0.875rem;
    font-weight: 500;
    color: #4b5563;
    padding-bottom: 0;
  }

  :deep(.el-input__wrapper) {
    box-shadow: none;
    border: 1px solid #d1d5db;
    border-radius: 0.5rem;
    height: 3rem;
    padding-left: 2.5rem;

    &.is-focus {
      border-color: #6366f1;
      box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
    }
  }

  :deep(.el-input__inner) {
    height: 100%;
  }

  .verification-code-wrapper {
    display: flex;
    gap: 0.5rem;
    width: 100%;
    .input-wrapper {
      flex: 1;
    }
  }

  .countdown-text {
    font-size: 0.75rem;
    color: #6b7280;
    margin-top: 0.25rem;
  }
}

// 按钮样式
%button {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
  border: none;
  border-radius: 0.5rem;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.3s;

  &:hover {
    opacity: 0.9;
  }

  &.disabled {
    background: #d1d5db;
    cursor: not-allowed;
    opacity: 1;
  }
}

.get-code-btn {
  @extend %button;
  padding: 0 1rem;
  white-space: nowrap;
  height: 3rem;
  width: 10rem;
}

.submit-btn {
  @extend %button;
  padding: 0.75rem;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: pulse 2s infinite;
  width: 100%;
  height: 3rem;
  svg {
    margin-right: 0.5rem;
  }
}

// 使用说明卡片
.info-card {
  @extend %card;
  padding: 2rem;

  h2 {
    font-size: 1.5rem;
    font-weight: 600;
    color: #4338ca;
    margin: 0 0 1.5rem;
  }

  .info-list {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .info-item {
    display: flex;
    align-items: center;

    .info-icon {
      width: 2rem;
      height: 2rem;
      border-radius: 50%;
      background-color: #eef2ff;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #6366f1;
      margin-right: 0.75rem;
      flex-shrink: 0;
      margin-top: 0.25rem;
    }

    p {
      color: #4b5563;
      margin: 0;
    }
  }
}

// 弹窗
.modal-overlay {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

.modal {
  background-color: white;
  border-radius: 0.75rem;
  padding: 2rem;
  max-width: 28rem;
  width: 100%;
  margin: 0 1rem;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.3s ease;

  &.show {
    opacity: 1;
    transform: translateY(0);
  }

  .modal-content {
    text-align: center;

    .success-icon,
    .error-icon {
      width: 4rem;
      height: 4rem;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      font-size: 1.5rem;
    }

    .success-icon {
      background-color: #dcfce7;
      color: #16a34a;
    }

    .error-icon {
      background-color: #fee2e2;
      color: #dc2626;
    }

    h3 {
      font-size: 1.25rem;
      font-weight: 600;
      color: #1f2937;
      margin: 0 0 0.5rem;
    }

    p {
      color: #4b5563;
      margin: 0 0 1.5rem;
    }
  }

  .modal-btn {
    @extend %button;
    padding: 0.5rem 1.5rem;
  }
}

// 页脚
.footer {
  background-color: white;
  padding: 1.5rem;
  text-align: center;
  margin-top: 3rem;

  p {
    color: #6b7280;
    font-size: 0.875rem;
    margin: 0.25rem 0 0;
  }
}

// 响应式设计
@media (max-width: 640px) {
  .notice-card .notice-header {
    flex-direction: column;
    text-align: center;

    .notice-icon {
      margin-right: 0;
      margin-bottom: 1rem;
    }
  }

  .form-card .form-header {
    flex-direction: column;
    gap: 0.5rem;
  }

  .verification-code-wrapper {
    flex-direction: column;
  }
}

// 工具类
.floating {
  animation: float 3s ease-in-out infinite;
}

.pulse {
  animation: pulse 2s infinite;
}

.shake {
  animation: shake 0.5s;
}
</style>
