<template>
  <div class="form">
    <h2 class="title">{{ title }}</h2>
    <VerifyForm
      v-if="!resetPassword"
      ref="formRef"
      :formConfig="isRegister ? registerFormConfig : loginFormConfig"
      :rules="rules"
      :formData="isRegister ? registerUser : loginUser"
      @keyup.enter="handleSubmit">
      <div class="verify-code" v-if="isRegister">
        <el-form-item prop="code">
          <el-input
            v-model="registerUser.code"
            placeholder="请输入验证码"
            :prefix-icon="useSvgIcon('icon-Safe')"
            style="margin-right: 10%" />
        </el-form-item>
        <el-button
          class="verify-code-btn"
          @click="handleGetCode(registerUser.email)"
          :loading="waitingCode">
          {{ waitingCode ? waitingTime + 's后重新发送' : '获取邮箱验证码' }}
        </el-button>
      </div>
      <el-form-item prop="captchaCode" label="验证码" v-else>
        <el-input
          :prefix-icon="useSvgIcon('icon-Safe')"
          v-model="loginUser.captchaCode"
          auto-complete="off"
          placeholder="验证码"
          style="width: 50%; margin-right: 10px" />
        <img class="login-code" :src="codeUrl" @click="getCaptchaCode" alt="" />
      </el-form-item>
    </VerifyForm>
    <PasswordForm v-else @cancel="goToResetPassword" />
    <div class="form-footer" v-if="!isRegister && !resetPassword">
      <el-checkbox v-model="rememberUser">记住我</el-checkbox>
      <el-link type="primary" underline="never" @click="goToResetPassword"
        >忘记密码？</el-link
      >
    </div>
    <div class="buttonArea" v-if="!resetPassword">
      <el-button class="button" auto-insert-space @click="handleChange">
        {{ isRegister ? '去登录' : '去注册' }}
      </el-button>
      <el-button
        class="button"
        auto-insert-space
        @click="handleSubmit"
        :loading="loading">
        {{ isRegister ? '注册' : '登录' }}
      </el-button>
    </div>
    <div class="login-type" v-show="!isRegister">
      <div
        :class="loginBy === 'username' && 'active'"
        @click="changeLoginBy('username')">
        <SvgIcon icon="icon-a-shapeaccountpressedfalse" />
      </div>
      <div
        :class="loginBy === 'email' && 'active'"
        @click="changeLoginBy('email')">
        <SvgIcon icon="icon-a-shapeemailpressedfalse" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import VerifyForm, { FormConfig } from '@/components/Form.vue'
import PasswordForm from '@/components/security/PasswordForm.vue'
import api from '@/api/users'
import {
  ElMessage,
  ElMessageBox,
  ElNotification,
  type FormRules
} from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import verifyService from '@/api/verify'
import { useCompRef } from '@/utils'
import { useSvgIcon } from '@/hooks/icon'
import { ResponseResult } from '@/types'
import { ElLoading } from 'element-plus'
import { useAppStore } from '@/stores/app'

type LoginBy = 'username' | 'email'

const auth = useAuthStore()
const app = useAppStore()
const title = computed(() => {
  if (resetPassword.value) {
    return '重置密码'
  }
  return isRegister.value ? '欢迎注册' : '欢迎登录'
})
const formRef = useCompRef(VerifyForm)
const isRegister = ref(false)
const loading = ref(false)
const rememberUser = ref(false)
const expireTime = ref()
const waitingTime = ref(-1)
const waitingCode = computed(() => {
  return waitingTime.value > -1
})
const loginBy = ref<LoginBy>('username')

const codeUrl = ref('')
const verified = ref<ResponseResult<boolean>>(null)

const resetPassword = ref(false)

const goToResetPassword = () => {
  resetPassword.value = !resetPassword.value
}

function checkRePassword(rule: any, value: any, callback: any) {
  if (value === '') {
    callback(new Error('请再次输入密码'))
  } else if (value !== registerUser.password) {
    callback(new Error('两次输入的密码不一致'))
  } else {
    callback()
  }
}

const validCode = (
  rule: any,
  value: string,
  callback: (error?: string | Error) => void
) => {
  if (verified.value && verified.value?.code === 200) {
    callback()
  } else if (verified.value && verified.value?.code !== 200) {
    callback(
      verified.value?.message ? verified.value?.message : '出现意料之外的错误'
    )
    verified.value = null
    recovery()
  } else {
    callback()
    loading.value = false
  }
}
const verifyCode = async () => {
  if (isRegister.value) {
    verified.value = await verifyService.verifyEmailCode(
      registerUser.email,
      registerUser.code
    )
  } else {
    verified.value = await verifyService.verifyCaptcha(
      loginUser.captchaKey,
      loginUser.captchaCode
    )
  }
}

const rules: FormRules = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    {
      pattern: /^[A-Za-z0-9]+$/,
      message: '请输入正确的用户名',
      trigger: 'blur'
    },
    { min: 3, max: 16, message: '长度在 3到 16 个字符', trigger: 'blur' }
  ],
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 4, max: 24, message: '长度在 4 到 24 个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '长度在 6到 20 个字符', trigger: 'blur' }
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9_-]+@[a-zA-Z0-9_-]+(.[a-zA-Z0-9_-]+)+$/,
      message: '请输入正确的邮箱地址',
      trigger: 'blur'
    }
  ],
  code: [
    {
      required: true,
      pattern: /^\d{6}$/,
      message: '无效的验证码',
      trigger: 'blur'
    },
    { validator: validCode, trigger: 'blur' }
  ],
  rePassword: [{ validator: checkRePassword, trigger: 'blur' }],
  captchaCode: [
    {
      required: true,
      pattern: /^\d{4}$/,
      message: '请输入4位数字的验证码',
      trigger: 'blur'
    },
    { validator: validCode, trigger: 'blur' }
  ]
}
const registerUser = reactive({
  email: '',
  username: '',
  password: '',
  rePassword: '',
  code: '',
  nickname: ''
})

const loginUser = reactive({
  username: '',
  email: '',
  password: '',
  captchaKey: '',
  captchaCode: ''
})

const loginFormConfig = ref<FormConfig[]>([
  {
    prop: 'username',
    inputType: 'text',
    label: '用户名',
    placeholder: '请输入用户名',
    prefixIcon: 'icon-a-shapeaccountpressedfalse',
    model: 'username'
  },
  {
    prop: 'password',
    inputType: 'password',
    label: '密码',
    placeholder: '请输入密码',
    prefixIcon: 'icon-key',
    model: 'password'
  }
])

const registerFormConfig = ref<FormConfig[]>([
  {
    prop: 'email',
    inputType: 'text',
    placeholder: '请输入邮箱',
    prefixIcon: 'icon-a-shapeemailpressedfalse',
    model: 'email'
  },
  {
    prop: 'username',
    inputType: 'text',
    placeholder: '请输入用户名',
    prefixIcon: 'icon-a-shapeaccountpressedfalse',
    model: 'username'
  },
  {
    prop: 'nickname',
    inputType: 'text',
    placeholder: '请输入昵称',
    prefixIcon: 'icon-a-shapeaccountpressedfalse',
    model: 'nickname'
  },
  {
    prop: 'password',
    inputType: 'password',
    placeholder: '请输入密码',
    prefixIcon: 'icon-key',
    model: 'password'
  },
  {
    prop: 'rePassword',
    inputType: 'password',
    placeholder: '请再次输入密码',
    prefixIcon: 'icon-key',
    model: 'rePassword'
  }
])

const getCaptchaCode = async () => {
  try {
    const res = await verifyService.getCaptcha()
    codeUrl.value = res.data.dataUrl
    loginUser.captchaKey = res.data.captchaKey
  } catch (error) {
    ElMessage.error('验证码获取失败')
    console.error(error)
  }
}

const handleChange = () => {
  isRegister.value = !isRegister.value
  formRef.value.reset()
  if (!isRegister.value) {
    handleRememberMe()
  }
}

const changeLoginBy = (type: LoginBy) => {
  if (type === 'username') {
    loginFormConfig.value[0] = {
      prop: 'username',
      inputType: 'text',
      label: '用户名',
      placeholder: '请输入用户名',
      prefixIcon: 'icon-a-shapeaccountpressedfalse',
      model: 'username'
    }
  } else if (type === 'email') {
    loginFormConfig.value[0] = {
      prop: 'email',
      inputType: 'text',
      label: '邮箱',
      placeholder: '请输入邮箱账号',
      prefixIcon: 'icon-a-shapeemailpressedfalse',
      model: 'email'
    }
  }
  loginBy.value = type
}

const timeOutId = ref()

const handleGetCode = (email: string) => {
  formRef.value.validateField('email', (valid) => {
    if (valid) {
      if (timeOutId.value) {
        clearInterval(timeOutId.value)
      }
      waitingTime.value = 60
      timeOutId.value = setInterval(() => {
        waitingTime.value--

        if (waitingTime.value <= -1) {
          clearInterval(timeOutId.value)
        }
      }, 1000)
      verifyService
        .SendEmailCode(email)
        .then((res) => {
          if (res.code === 200) {
            ElMessage.success('发送成功')
            expireTime.value = res.data.expireTime
          }
        })
        .catch((error) => {
          ElMessage.error('请求错误')
        })
    }
  })
}

async function performRegister() {
  if (timeOutId.value) {
    clearInterval(timeOutId.value)
  }
  const params = {
    code: registerUser.code,
    email: registerUser.email,
    nickname: registerUser.nickname,
    username: registerUser.username,
    password: registerUser.password
  }
  const res = await api.register(params)
  if (res.code === 200) {
    if (res.data === false) {
      ElMessage.error(res.message)
    } else {
      ElMessage.success('注册成功，现在去登录吧！')
    }
    isRegister.value = false
  } else if (res.code === 400) {
    registerUser.code = ''
    formRef.value.validateField('code')
  }
  loading.value = false
}

async function handleLogin() {
  const res = await auth.login(
    loginUser.username,
    loginUser.email,
    loginUser.password,
    loginUser.captchaKey,
    loginUser.captchaCode
  )
  if (res.code !== 200) {
    ElMessageBox({
      title: '登录失败',
      message: res.message,
      showClose: false,
      confirmButtonText: '确认',
      confirmButtonClass: 'custom-button'
    })
    return
  }
  ElNotification({
    title: '登录成功',
    message: `欢迎，${auth.user?.nickname}`,
    type: 'success',
    offset: 100,
    position: 'top-left'
  })
  if (rememberUser.value) {
    let saveInfo = ''
    if (loginBy.value === 'username') {
      saveInfo = loginUser.username
    } else if (loginBy.value === 'email') {
      saveInfo = loginUser.email
    }
    localStorage.setItem(
      'rememberUser',
      JSON.stringify({
        account: saveInfo,
        type: loginBy.value
      })
    )
  } else {
    localStorage.removeItem('rememberUser')
  }

  app.showLoginForm = false
  auth.loginState = true
}

const handleSubmit = async () => {
  loading.value = true

  if (formRef.value) {
    formRef.value.validate(async (valid, feilds) => {
      if (valid) {
        const loadingModel = ElLoading.service({
          lock: true,
          text: 'Loading',
          background: 'rgba(0, 0, 0, 0.7)'
        })
        await verifyCode()
        formRef.value.validate(async (valid, feilds) => {
          if (valid) {
            if (isRegister.value) {
              await performRegister()
            } else {
              await handleLogin()
            }
            recovery()
          }
        })
        loadingModel.close()
      }
      loading.value = false
    })
  }
}

function handleRememberMe() {
  const savedAccount = localStorage.getItem('rememberUser')
  if (savedAccount) {
    const { account, type } = JSON.parse(savedAccount)
    if (type === 'username') {
      loginUser.username = account
    } else if (type === 'email') {
      loginUser.email = account
    }
    rememberUser.value = true
    changeLoginBy(type)
  }
}

const recovery = () => {
  getCaptchaCode()
  if (isRegister.value) {
    registerUser.password = ''
    registerUser.code = ''
    registerUser.rePassword = ''
  }
  loginUser.password = ''
  loginUser.captchaCode = ''

  loading.value = false
}

onMounted(() => {
  handleRememberMe()
  getCaptchaCode()
})
</script>

<style scoped>
.form {
  height: fit-content;
}

.title {
  margin-bottom: 10%;
  width: 100%;
  font-size: 34px;
  font-weight: 700;
  color: white;
  letter-spacing: 10px;
  text-align: center;
}

.verify-code {
  width: 100%;
  display: flex;
  justify-content: space-between;
}

.verify-code-btn {
  width: 50%;
}

.form-footer {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10%;
}

.buttonArea {
  display: flex;
  width: 100%;
  justify-content: center;
}

.login-code {
  border: #bfbfbf solid 1px;
  cursor: pointer;
}

.login-type {
  width: 60%;
  margin: 20px auto 0 auto;
  display: flex;
  justify-content: space-around;
  div {
    padding: 5px;
    border-radius: 50%;
    border: #bfbfbf solid 1px;
    cursor: pointer;
    display: flex;
    svg {
      width: 20px;
      height: 20px;
    }
    &.active svg {
      fill: #409eaf;
    }
    &:hover svg {
      fill: #409eff;
    }
  }
}
</style>
