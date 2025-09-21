<template>
  <div class="email-form">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="原邮箱" v-if="!validate">
        <el-input v-model="originEmail" :disabled="true" />
      </el-form-item>
      <el-form-item label="新邮箱" prop="email" v-if="validate">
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
      <el-form-item>
        <el-button type="primary" @click="submitForm" :loading="submitting">
          {{ validate ? '提交' : '确定' }}
        </el-button>
        <el-button @click="$emit('cancel')">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import verifyService from '@/api/verify'
import usersService, { UserUpdateDTO } from '@/api/users'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits(['cancel'])
const formRef = ref<FormInstance>()
const auth = useAuthStore()
const originEmail = auth.user?.email
const form = reactive({
  email: '',
  code: ''
})
const validate = ref(false)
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
  ]
})

const sendCode = async () => {
  if (!form.email && validate.value) {
    ElMessage.warning('请输入新邮箱')
    return
  }

  try {
    const res = await verifyService.SendEmailCode(
      validate.value ? form.email : originEmail
    )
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
    ElMessage.error('验证码发送出错')
  }
}

const submitForm = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitting.value = true
      try {
        if (!validate.value) {
          const res = await verifyService.verifyEmailCode(
            originEmail,
            form.code
          )
          if (res.code !== 200) {
            ElMessage.error('验证码错误')
            return
          } else {
            formRef.value.resetFields()
            validate.value = true
            cooldown.value = 0
            return
          }
        }
        const res = await verifyService.verifyEmailCode(form.email, form.code)
        if (res.code !== 200) {
          ElMessage.error('验证码错误')
          return
        }
        const params: UserUpdateDTO = {
          email: form.email
        }
        const res2 = await usersService.updateUser(params)
        if (res2.code === 200) {
          ElMessage.success('邮箱更换成功')
          auth.refreshUser()
          emit('cancel')
        } else {
          ElMessage.error(res.message || '更换失败')
        }
      } catch (e) {
        ElMessage.error('更换邮箱出错')
      } finally {
        submitting.value = false
      }
    }
  })
}
</script>

<style scoped>
.email-form {
  max-width: 400px;
}
</style>
