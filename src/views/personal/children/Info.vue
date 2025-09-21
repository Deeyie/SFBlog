<template>
  <div class="user-info-container">
    <div class="section-header">
      <h2>个人信息</h2>
      <p>您可以在这里查看和修改您的个人信息</p>
    </div>

    <el-form
      :model="userForm"
      :rules="rules"
      ref="formRef"
      label-width="100px"
      class="user-form">
      <el-form-item label="用户名" prop="username">
        <el-input v-model="userForm.username" disabled />
        <div class="form-tip">用户名不可修改</div>
      </el-form-item>

      <el-form-item label="昵称" prop="nickname">
        <el-input v-model="userForm.nickname" placeholder="请输入您的昵称" />
      </el-form-item>

      <el-form-item label="性别" prop="gender">
        <el-radio-group v-model="userForm.gender">
          <el-radio :value="1">男</el-radio>
          <el-radio :value="2">女</el-radio>
          <el-radio :value="0">保密</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="生日" prop="birthday">
        <el-date-picker
          v-model="userForm.birthday"
          type="date"
          placeholder="选择生日"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD" />
      </el-form-item>

      <el-form-item label="个人简介" prop="biography">
        <el-input
          v-model="userForm.biography"
          type="textarea"
          :rows="4"
          maxlength="250"
          show-word-limit
          resize="none"
          placeholder="请输入您的个人简介" />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="submitForm">保存修改</el-button>
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import usersService from '@/api/users'
import { User } from '@/types'
import { useAuthStore } from '@/stores/auth'

// 表单引用
const formRef = ref<FormInstance>()

const auth = useAuthStore()

// 用户表单数据
const userForm = reactive<Partial<User>>(auth.user)

// 表单验证规则
const rules = reactive<FormRules>({
  nickname: [
    { required: true, message: '请输入昵称', trigger: 'blur' },
    { min: 2, max: 20, message: '昵称长度应为2-20个字符', trigger: 'blur' }
  ],
  phone: [
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur'
    }
  ],
  biography: [
    { max: 200, message: '个人简介不能超过200个字符', trigger: 'blur' }
  ]
})

// 获取用户信息
const getUserInfo = async () => {
  try {
    const res = await usersService.getUserDetail()
    if (res.code === 200 && res.data) {
      // 更新表单数据
      Object.assign(userForm, res.data)
    } else {
      ElMessage.error('获取用户信息失败')
    }
  } catch (error) {
    console.error('获取用户信息出错:', error)
    ElMessage.error('获取用户信息出错')
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (valid) {
      try {
        const updateData = {
          id: userForm.id,
          nickname: userForm.nickname,
          phone: userForm.phone,
          gender: userForm.gender,
          birthday: userForm.birthday,
          biography: userForm.biography
        }

        const res = await usersService.updateUser(updateData)
        if (res.code === 200) {
          ElMessage.success('个人信息更新成功')
          // 重新获取用户信息
          getUserInfo()
        } else {
          ElMessage.error(res.message || '更新失败')
        }
      } catch (error) {
        console.error('更新用户信息出错:', error)
        ElMessage.error('更新用户信息出错')
      }
    } else {
      ElMessage.warning('请正确填写表单信息')
    }
  })
}

// 重置表单
const resetForm = () => {
  if (formRef.value) {
    formRef.value.resetFields()
    // 重新获取用户信息
    getUserInfo()
  }
}

onMounted(() => {
  // 组件挂载时获取用户信息
  getUserInfo()
})
</script>

<style scoped>
.user-info-container {
  background-color: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.section-header {
  margin-bottom: 30px;
  border-bottom: 1px solid #f0f0f0;
  padding-bottom: 15px;
}

.section-header h2 {
  font-size: 20px;
  color: #18191c;
  margin-bottom: 8px;
}

.section-header p {
  font-size: 14px;
  color: #61666d;
  margin: 0;
}

.user-form {
  max-width: 600px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .user-form {
    max-width: 100%;
  }

  .el-form-item {
    margin-bottom: 18px;
  }
}
</style>
