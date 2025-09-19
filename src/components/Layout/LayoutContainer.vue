<template>
  <component :is="currentLayoutComponent" />
</template>

<script setup>
/**
 * 布局容器组件
 * 根据当前布局模式动态切换不同的布局组件
 */

import { computed, onMounted } from 'vue'
import { useLayoutStore, LAYOUT_MODES } from '@/stores/layout'
import AdminLayout from './AdminLayout.vue'
import TopLayout from './TopLayout.vue'
import MixLayout from './MixLayout.vue'

// 布局状态管理
const layoutStore = useLayoutStore()

// 布局组件映射
const layoutComponents = {
  [LAYOUT_MODES.SIDEBAR]: AdminLayout,
  [LAYOUT_MODES.TOP]: TopLayout,
  [LAYOUT_MODES.MIX]: MixLayout
}

// 当前布局组件
const currentLayoutComponent = computed(() => {
  const mode = layoutStore.layoutMode
  return layoutComponents[mode] || AdminLayout
})

// 组件挂载时恢复布局设置
onMounted(() => {
  try {
    layoutStore.restoreLayoutSettings()
  } catch (error) {
    console.error('恢复布局设置失败:', error)
  }
})
</script>

<style scoped>
/* 布局容器不需要额外样式，由子布局组件控制 */
</style>
