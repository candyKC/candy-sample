<template>
  <div class="tabs-view">
    <div class="tabs-container">
      <!-- 左滚动按钮 -->
      <div class="scroll-btn-container">
        <el-button type="text" class="scroll-btn" :disabled="!canScrollLeft" @click="scrollLeft" title="向左滚动">
          <el-icon>
            <ArrowLeft />
          </el-icon>
        </el-button>
      </div>

      <!-- 标签页内容区域 -->
      <div class="tabs-content-wrapper" ref="tabsWrapperRef">
        <div class="tabs-content" ref="tabsContentRef">
          <div v-for="tab in tabs" :key="tab.path" :class="['tab-item', { active: activeTab === tab.path }]"
            @click="handleTabClick(tab)" @contextmenu.prevent="handleContextMenu($event, tab)">
            <span class="tab-title">{{ tab.title }}</span>
            <el-icon v-if="tab.closable" class="tab-close" @click.stop="handleTabClose(tab)">
              <Close />
            </el-icon>
          </div>
        </div>
      </div>

      <!-- 右滚动按钮 -->
      <div class="scroll-btn-container">
        <el-button type="text" class="scroll-btn" :disabled="!canScrollRight" @click="scrollRight" title="向右滚动">
          <el-icon>
            <ArrowRight />
          </el-icon>
        </el-button>
      </div>

      <!-- 刷新按钮 -->
      <div class="tabs-actions">
        <el-button type="text" class="action-btn" @click="refreshCurrentPage" title="刷新当前页">
          <el-icon>
            <Refresh />
          </el-icon>
        </el-button>
      </div>
    </div>

    <!-- 右键上下文菜单 -->
    <div v-show="contextMenuVisible" :style="{ left: contextMenuLeft + 'px', top: contextMenuTop + 'px' }"
      class="context-menu" ref="contextMenuRef">
      <div class="context-menu-item" @click="refreshTab">
        <el-icon>
          <Refresh />
        </el-icon>
        刷新
      </div>
      <div v-if="contextTab?.closable" class="context-menu-item" @click="closeTab">
        <el-icon>
          <Close />
        </el-icon>
        关闭
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * 标签页视图组件
 * 提供标签页的显示、切换、关闭等功能
 * 支持右键菜单和批量操作
 */

// Vue 核心功能导入
import { ref, computed, nextTick, onMounted, onUnmounted, inject, watch } from 'vue'
// Vue Router 路由功能
import { useRouter } from 'vue-router'
// 标签页状态管理
import { useTabsStore } from '@/stores/tabs'
// Element Plus 图标组件
import {
  Close,       // 关闭图标
  Refresh,     // 刷新图标
  ArrowLeft,   // 左箭头图标
  ArrowRight   // 右箭头图标
} from '@element-plus/icons-vue'

/**
 * 获取路由和状态管理实例
 */
const router = useRouter()         // 路由操作方法
const tabsStore = useTabsStore()   // 标签页状态管理

/**
 * 注入父组件提供的刷新方法
 */
const refreshPageFromParent = inject('refreshPage')

/**
 * 响应式数据定义
 */
// DOM 元素引用
const tabsContentRef = ref()       // 标签页内容容器引用
const tabsWrapperRef = ref()       // 标签页包装器引用
const contextMenuRef = ref()       // 右键菜单容器引用

// 右键菜单相关状态
const contextMenuVisible = ref(false)  // 右键菜单是否显示
const contextMenuLeft = ref(0)          // 右键菜单 X 坐标
const contextMenuTop = ref(0)           // 右键菜单 Y 坐标
const contextTab = ref(null)            // 当前右键点击的标签页

// 滚动相关状态
const canScrollLeft = ref(false)        // 是否可以向左滚动
const canScrollRight = ref(false)       // 是否可以向右滚动
const scrollStep = 200                  // 每次滚动的距离（像素）

/**
 * 计算属性
 * 从 store 中获取标签页数据
 */
const tabs = computed(() => tabsStore.tabs)           // 标签页列表
const activeTab = computed(() => tabsStore.activeTab) // 当前激活的标签页

/**
 * 处理标签页点击事件
 * @param {Object} tab - 被点击的标签页对象
 */
const handleTabClick = (tab) => {
  // 设置为激活状态
  tabsStore.setActiveTab(tab.path)
  // 导航到对应路由
  router.push(tab.path)
}

/**
 * 处理标签页关闭事件
 * @param {Object} tab - 要关闭的标签页对象
 */
const handleTabClose = (tab) => {
  // 移除标签页并获取下一个应该激活的路径
  const nextActivePath = tabsStore.removeTab(tab.path)
  // 如果需要切换到新的路由，则进行导航
  if (nextActivePath && nextActivePath !== router.currentRoute.value.path) {
    router.push(nextActivePath)
  }
}

/**
 * 处理标签页右键菜单事件
 * @param {MouseEvent} event - 鼠标右键事件
 * @param {Object} tab - 被右键点击的标签页对象
 */
const handleContextMenu = (event, tab) => {
  // 阻止浏览器默认右键菜单
  event.preventDefault()

  // 设置右键菜单相关状态
  contextTab.value = tab                    // 记录当前操作的标签页
  contextMenuLeft.value = event.clientX     // 设置菜单 X 坐标
  contextMenuTop.value = event.clientY      // 设置菜单 Y 坐标
  contextMenuVisible.value = true           // 显示右键菜单

  // 在下一个 tick 添加全局点击监听，用于隐藏菜单
  nextTick(() => {
    document.addEventListener('click', hideContextMenu)
  })
}

/**
 * 隐藏右键菜单
 * 重置相关状态并移除事件监听
 */
const hideContextMenu = () => {
  contextMenuVisible.value = false
  contextTab.value = null
  document.removeEventListener('click', hideContextMenu)
}

/**
 * 刷新当前标签页
 * 只刷新右侧页面内容，不刷新整个页面
 */
const refreshTab = () => {
  // 使用注入的刷新方法，只刷新右侧内容区域
  if (refreshPageFromParent) {
    refreshPageFromParent()
  }
  hideContextMenu()
}

/**
 * 关闭右键菜单中的标签页
 */
const closeTab = () => {
  // 检查标签页是否可关闭
  if (contextTab.value?.closable) {
    handleTabClose(contextTab.value)
  }
  hideContextMenu()
}



/**
 * 刷新当前页面
 * 只刷新右侧页面内容，不刷新整个页面
 */
const refreshCurrentPage = () => {
  // 使用注入的刷新方法，只刷新右侧内容区域
  if (refreshPageFromParent) {
    refreshPageFromParent()
  }
}

/**
 * 检查滚动状态
 * 更新左右滚动按钮的可用状态
 */
const checkScrollStatus = () => {
  if (!tabsWrapperRef.value) return

  const wrapper = tabsWrapperRef.value
  const scrollLeft = wrapper.scrollLeft
  const scrollWidth = wrapper.scrollWidth
  const clientWidth = wrapper.clientWidth

  canScrollLeft.value = scrollLeft > 0
  canScrollRight.value = scrollLeft < scrollWidth - clientWidth
}

/**
 * 向左滚动
 */
const scrollLeft = () => {
  if (!tabsWrapperRef.value) return

  const wrapper = tabsWrapperRef.value
  wrapper.scrollBy({
    left: -scrollStep,
    behavior: 'smooth'
  })
}

/**
 * 向右滚动
 */
const scrollRight = () => {
  if (!tabsWrapperRef.value) return

  const wrapper = tabsWrapperRef.value
  wrapper.scrollBy({
    left: scrollStep,
    behavior: 'smooth'
  })
}

/**
 * 滚动到激活的标签页
 */
const scrollToActiveTab = () => {
  if (!tabsWrapperRef.value || !tabsContentRef.value) return

  const wrapper = tabsWrapperRef.value
  const activeTabElement = tabsContentRef.value.querySelector('.tab-item.active')

  if (activeTabElement) {
    const wrapperRect = wrapper.getBoundingClientRect()
    const tabRect = activeTabElement.getBoundingClientRect()

    // 如果标签页不在可视区域内，滚动到该标签页
    if (tabRect.left < wrapperRect.left || tabRect.right > wrapperRect.right) {
      const scrollLeft = activeTabElement.offsetLeft - wrapper.clientWidth / 2 + activeTabElement.clientWidth / 2
      wrapper.scrollTo({
        left: Math.max(0, scrollLeft),
        behavior: 'smooth'
      })
    }
  }
}

/**
 * 组件挂载时的初始化
 */
onMounted(() => {
  // 添加全局点击监听，用于处理右键菜单的隐藏
  document.addEventListener('click', (e) => {
    // 如果右键菜单显示且点击位置不在菜单内，则隐藏菜单
    if (contextMenuVisible.value && !contextMenuRef.value?.contains(e.target)) {
      hideContextMenu()
    }
  })

  // 初始化滚动状态检查
  nextTick(() => {
    checkScrollStatus()

    // 添加滚动监听
    if (tabsWrapperRef.value) {
      tabsWrapperRef.value.addEventListener('scroll', checkScrollStatus)
    }

    // 添加窗口大小变化监听
    window.addEventListener('resize', checkScrollStatus)
  })
})

// 监听激活标签页变化，自动滚动到可视区域
watch(activeTab, () => {
  nextTick(() => {
    scrollToActiveTab()
    checkScrollStatus()
  })
})

// 监听标签页数量变化，更新滚动状态
watch(tabs, () => {
  nextTick(() => {
    checkScrollStatus()
  })
}, { deep: true })

/**
 * 组件卸载时的清理
 */
onUnmounted(() => {
  // 移除事件监听，防止内存泄漏
  document.removeEventListener('click', hideContextMenu)

  // 移除滚动相关的事件监听
  if (tabsWrapperRef.value) {
    tabsWrapperRef.value.removeEventListener('scroll', checkScrollStatus)
  }
  window.removeEventListener('resize', checkScrollStatus)
})
</script>

<style scoped>
.tabs-view {
  background: var(--theme-bg-primary);
  border-bottom: 1px solid var(--theme-border-base);
  position: relative;
}

.tabs-container {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 16px;
}

.scroll-btn-container {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.scroll-btn {
  padding: 4px;
  color: var(--theme-text-regular);
  font-size: 14px;
  transition: all 0.3s;
}

.scroll-btn:hover:not(:disabled) {
  color: var(--theme-primary);
}

.scroll-btn:disabled {
  color: var(--theme-text-placeholder);
  cursor: not-allowed;
}

.tabs-content-wrapper {
  flex: 1;
  overflow-x: auto;
  overflow-y: hidden;
  scroll-behavior: smooth;
  margin: 0 4px;
}

.tabs-content-wrapper::-webkit-scrollbar {
  height: 0;
}

.tabs-content {
  display: flex;
  align-items: center;
  white-space: nowrap;
  min-width: min-content;
}

.tab-item {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  margin-right: 4px;
  background: var(--theme-bg-secondary);
  border: 1px solid var(--theme-border-base);
  border-radius: 4px;
  cursor: pointer;
  user-select: none;
  white-space: nowrap;
  transition: all 0.3s;
  flex-shrink: 0;
}

.tab-item:hover {
  background: var(--theme-primary-lighter);
  border-color: var(--theme-primary-light);
  color: #fff;
}

.tab-item.active {
  background: var(--theme-primary);
  border-color: var(--theme-primary);
  color: white;
}

.tab-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 12px;
}

.tab-close {
  margin-left: 8px;
  font-size: 12px;
  border-radius: 50%;
  transition: all 0.3s;
  padding: 2px;
}

.tab-close:hover {
  background: rgba(0, 0, 0, 0.1);
}

.tab-item.active .tab-close:hover {
  background: rgba(255, 255, 255, 0.2);
}

.tabs-actions {
  margin-left: 8px;
  flex-shrink: 0;
}

.action-btn {
  padding: 8px;
  color: var(--theme-text-regular);
}

.action-btn:hover {
  color: var(--theme-primary);
}

/* 右键菜单样式 */
.context-menu {
  position: fixed;
  background: var(--theme-bg-primary);
  border: 1px solid var(--theme-border-base);
  border-radius: 4px;
  box-shadow: var(--theme-shadow-base);
  z-index: 9999;
  min-width: 120px;
  padding: 4px 0;
}

.context-menu-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  font-size: 14px;
  color: var(--theme-text-regular);
  cursor: pointer;
  transition: all 0.3s;
}

.context-menu-item:hover {
  background: var(--theme-bg-secondary);
  color: var(--theme-primary);
}

.context-menu-item .el-icon {
  margin-right: 8px;
  font-size: 14px;
}
</style>
