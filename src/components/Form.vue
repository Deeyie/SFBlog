<template>
  <div class="form-container">
    <el-form
      ref="formRef"
      :rules="rules"
      :model="localFormData"
      status-icon
      label-position="right"
      label-width="auto">
      <template v-for="(item, index) in formConfig" :key="item.prop">
        <el-form-item :prop="item.prop" :label="item.label">
          <el-input
            :prefix-icon="useSvgIcon(item.prefixIcon)"
            :placeholder="item.placeholder"
            :show-word-limit="true"
            autosize
            resize="none"
            :show-password="item.inputType === 'password'"
            :type="item.inputType"
            v-model="localFormData[item.model]">
          </el-input>
        </el-form-item>
      </template>
      <slot></slot>
    </el-form>
  </div>
</template>

<script lang="ts" setup>
import { PropType, ref } from 'vue'
import { ElForm, FormValidateCallback } from 'element-plus'
import { useVModel } from '@vueuse/core'
import { useSvgIcon } from '@/hooks/icon'

// 定义 size 枚举类型
enum FormSize {
  Small = 'small',
  Default = 'default',
  Large = 'large',
  None = ''
}

const props = defineProps({
  formConfig: {
    type: Array<FormConfig>,
    required: true
  },
  rules: {
    type: Object as PropType<Record<string, any>>
  },
  formData: {
    type: Object as PropType<Record<string, any>>,
    required: true
  }
})

const emit = defineEmits(['update:formData'])

const localFormData = useVModel(props, 'formData', emit)

const formRef = ref<InstanceType<typeof ElForm>>()

/**
 * 表单校验
 */
const validate = (callback?: FormValidateCallback) => {
  formRef.value?.validate(callback)
}

const validateField = (prop: string, callback?: FormValidateCallback) => {
  formRef.value?.validateField(prop, callback)
}

const clearValidate = (prop: string) => {
  formRef.value?.clearValidate(prop)
}

const reset = () => {
  formRef.value?.resetFields()
  localFormData.value = { ...props.formData }
}

defineExpose({
  validate,
  reset,
  validateField,
  clearValidate
})
</script>
<script lang="ts">
export interface FormConfig {
  model: string // 绑定到 v-model 的属性
  prop?: string // 表单域 model 的值
  prefixIcon?: string // 前缀图标
  placeholder?: string // 提示信息
  label?: string // 表单域标签
  inputType?: string // 输入框类型
}
</script>

<style scoped>
.form-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
</style>
