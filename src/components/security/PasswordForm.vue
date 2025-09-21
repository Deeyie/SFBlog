<template>
  <div class="password-form">
    <el-form
      :model="form"
      :rules="rules"
      ref="formRef"
      label-width="auto"
      label-position="right">
      <el-form-item label="绑定邮箱" prop="email">
        <el-input v-model="form.email" placeholder="请输入新邮箱" />
      </el-form-item>
      <el-form-item label="验证码" prop="code">
        <div style="display: flex; gap: 10px">
          <el-input
            v-model="form.code"
            placeholder="请输入验证码"
            maxlength="6" />
          <el-button :disabled="cooldown > 0" @click="sendCode">
            {{ cooldown > 0 ? `${cooldown}秒后重试` : '获取验证码' }}
          </el-button>
        </div>
      </el-form-item>
      <el-form-item label="新密码" prop="password">
        <el-input
          v-model="form.password"
          type="password"
          placeholder="请输入新密码"
          show-password />
      </el-form-item>
      <el-form-item label="确认密码" prop="confirmPassword">
        <el-input
          v-model="form.confirmPassword"
          type="password"
          placeholder="请再次输入新密码"
          show-password />
      </el-form-item>
      <el-form-item label-width="100px">
        <el-button type="primary" @click="submitForm" :loading="submitting"
          >提交</el-button
        >
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import usersService from '@/api/users'
import verifyService from '@/api/verify'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits(['cancel'])
const formRef = ref<FormInstance>()
const auth = useAuthStore()
const form = reactive({
  email: auth.user?.email,
  code: '',
  password: '',
  confirmPassword: ''
})
const cooldown = ref(0)
const submitting = ref(false)

const rules = reactive<FormRules>({
  email: [
    { required: true, message: '请输入新邮箱', trigger: 'blur' },
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { min: 6, max: 6, message: '验证码长度应为6位', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 8, max: 20, message: '密码长度应为8-20个字符', trigger: 'blur' },
    {
      pattern: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/,
      message: '密码必须包含大小写字母和数字',
      trigger: 'blur'
    }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
})

const sendCode = async () => {
  if (!form.email) {
    ElMessage.warning('请输入邮箱账号')
    return
  }

  try {
    const res = await verifyService.SendEmailCode(form.email)
    if (res.code === 200) {
      ElMessage.success('验证码已发送')
      cooldown.value = 60
      const timer = setInterval(() => {
        cooldown.value--
        if (cooldown.value <= 0) clearInterval(timer)
      }, 1000)
    } else {
      ElMessage.error(res.message || '验证码发送失败')
    }
  } catch (e) {
    ElMessage.error(e.message)
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        const res = await usersService.changePassword(
          form.password,
          form.email,
          form.code
        )
        if (res.code === 200) {
          ElMessage.success('密码修改成功')
          emit('cancel')
        } else {
          ElMessageBox({
            title: '错误',
            message: res.message,
            type: 'error',
            confirmButtonText: '确定'
          }).then(() => {
            return
          })
        }
      } catch (e) {
        ElMessage.error('修改密码出错')
      } finally {
        submitting.value = false
      }
    }
  })
}
</script>

<style scoped>
.password-form {
  max-width: 400px;
}
</style>
