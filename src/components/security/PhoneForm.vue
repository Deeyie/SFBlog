<template>
  <div class="phone-form">
    <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
      <el-form-item label="手机号" prop="phone">
        <el-input v-model="form.phone" placeholder="请输入手机号" />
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
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import verifyService from '@/api/verify'
import usersService from '@/api/users'

const emit = defineEmits(['cancel'])
const formRef = ref<FormInstance>()
const form = reactive({
  phone: '',
  code: ''
})
const cooldown = ref(0)
const submitting = ref(false)

const rules = reactive<FormRules>({
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    { min: 6, max: 6, message: '验证码长度应为6位', trigger: 'blur' }
  ]
})

const sendCode = async () => {
  if (!form.phone) {
    ElMessage.warning('请输入手机号')
    return
  }
  try {
    const res = await verifyService.SendSmsCode(form.phone)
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
        const res = await usersService.bindPhone(form.phone, form.code)
        if (res.code === 200) {
          ElMessage.success('手机号绑定成功')
          emit('cancel')
        } else {
          ElMessage.error(res.message || '绑定失败')
        }
      } catch (e) {
        ElMessage.error('绑定手机号出错')
      } finally {
        submitting.value = false
      }
    }
  })
}
</script>

<style scoped>
.phone-form {
  max-width: 400px;
}
</style>
