<template>
  <svg
    :class="['svg-icon', className]"
    aria-hidden="true"
    :style="sizeStyle ? `width: ${sizeStyle}; height: ${sizeStyle};` : ''">
    <use :xlink:href="`#${icon}`" />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  icon: string
  className?: string
  size?: string
}>()

const sizeStyle = computed(() => {
  if (typeof props.size === 'string' && props.size.includes('px'))
    return props.size
  const size = Number(props.size)
  if (isNaN(size)) {
    return null
  }
  return `${size}px`
})
</script>
