<template>

  <div class="admin-layout">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="header-left">
        <!-- 移动端菜单切换按钮 -->
        <el-button @click="toggleMobileMenu" class="mobile-menu-toggle">
          <el-icon>
            <Expand />
          </el-icon>
        </el-button>

        <!-- 菜单折叠按钮 -->
        <div class="logo">
          <img :src="userStore.init_option?.config?.logo">
        </div>


      </div>
      <div class="header-right">
        <el-button type="primary" size="small" title="切回管理员" @click="handleSwitchAdmin"
          v-if="userStore.init_option.old_eid">
          <el-icon>
            <Switch />
          </el-icon>
          切回管理员
        </el-button>
        <!-- 布局切换按钮 -->
        <LayoutSwitch />
        <!-- 主题切换按钮 -->
        <ThemeSwitch />
        <!-- 字体大小切换按钮 -->
        <!-- <FontSizeSwitch /> -->
        <!-- 全局刷新按钮 -->
        <el-button type="text" @click="refreshGlobal" class="refresh-btn" title="刷新页面">
          <el-icon>
            <RefreshRight />
          </el-icon>
        </el-button>

        <el-dropdown>
          <span class="user-info">
            <el-icon>
              <User />
            </el-icon>
            {{ userStore.employeeInfo.realname }}
            <el-icon class="el-icon--right">
              <ArrowDown />
            </el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container class="main-container">
      <!-- 移动端菜单遮罩层 -->
      <div v-if="showMobileMenu" class="mobile-menu-overlay" @click="closeMobileMenu"></div>

      <!-- 左侧菜单 -->
      <el-aside class="sidebar" :width="isCollapse ? '64px' : '200px'" :class="{ 'mobile-show': showMobileMenu }">
        <el-menu :default-active="activeMenu" class="sidebar-menu no-animation-menu" 
          @select="handleMenuSelect">
          <!-- 固定的首页菜单 -->
          <el-menu-item index="/index">
            <el-icon>
              <Odometer />
            </el-icon>
            <template #title>首页</template>
          </el-menu-item>

          <!-- 动态菜单 -->
          <template v-for="menu in optimizedMenus" :key="`menu-${menu.id}`">
            <!-- 有子菜单的情况 -->
            <el-sub-menu v-if="menu.children && menu.children.length > 0" :index="String(menu.id)"
              class="sub-menu-optimized">
              <template #title>
                <el-icon class="menu-icon-optimized">
                  <component :is="menu.iconComponent" />
                </el-icon>
                <span class="menu-title-optimized">{{ menu.menu_name }}</span>
              </template>
              <el-menu-item v-for="child in menu.children" :key="`child-${child.id}`" :index="child.menu_url"
                class="menu-item-optimized">
                <template #title>
                  <span class="menu-content-optimized">
                    <el-icon class="menu-icon-optimized">
                      <component :is="child.iconComponent" />
                    </el-icon>
                    <span class="menu-text">{{ child.menu_name }}</span>
                  </span>
                </template>
              </el-menu-item>
            </el-sub-menu>

            <!-- 没有子菜单的情况（有 menu_url 的菜单项） -->
            <el-menu-item v-else-if="menu.menu_url" :index="menu.menu_url" class="menu-item-optimized">
              <el-icon class="menu-icon-optimized">
                <component :is="menu.iconComponent" />
              </el-icon>
              <template #title>{{ menu.menu_name }}</template>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>

      <!-- 右侧内容区域 -->
      <el-container class="right-container">
        <!-- 标签页导航 -->
        <TabsView />
        <Watermark :text="watermarkText" :color="watermarkColor" :fontSize="10" :rotate="-40" :gap="[80, 120]">
          <!-- 主内容区域 -->
          <el-main class="main-content">
            <div class="content-wrapper">
              <router-view v-slot="{ Component, route }">
                <keep-alive :include="cachedComponentNames">
                  <component :is="Component" :key="getComponentKey(route)" />
                </keep-alive>
              </router-view>
            </div>
          </el-main>

        </Watermark>
      </el-container>
    </el-container>
  </div>
</template>

<script setup>
/**
 * 管理后台主布局组件
 * 包含顶部导航栏、左侧菜单、标签页导航和主内容区域
 * 负责整体布局结构和菜单导航逻辑
 */

// Vue 核心功能导入
import { ref, computed, watch, provide, onMounted, onUnmounted } from 'vue'
// Vue Router 路由功能
import { useRoute, useRouter } from 'vue-router'
// Element Plus 消息提示
import { ElMessage } from 'element-plus'
// 标签页状态管理
import { useTabsStore } from '@/stores/tabs'
// 用户状态管理
import { useUserStore } from '@/stores/user'
// 动态路由工具
import { forceSetupDynamicRoutes, clearDynamicRoutes } from '@/utils/dynamicRoutes'
// 标签页视图组件
import TabsView from './TabsView.vue'
// 布局切换组件
import LayoutSwitch from '@/components/common/LayoutSwitch.vue'
// 主题切换组件
import ThemeSwitch from '@/components/common/ThemeSwitch.vue'
// 字体大小切换组件
import FontSizeSwitch from '@/components/common/FontSizeSwitch.vue'
// 水印组件
import Watermark from '@/components/common/Watermark.vue'
// Element Plus 图标组件
import {
  Odometer,
  Help,
  DocumentChecked,
  User,
  PieChart,
  Edit,
  Finished,
  Operation,
  Setting,
  Document,
  ArrowDown,     // 下拉箭头图标
  Expand,        // 展开图标
  House,         // 首页图标
  RefreshRight,  // 刷新图标
  Management,    // 管理图标
  Monitor,       // 监控图标
  Tools,         // 工具图标
  DataLine,      // 数据图标
  List,          // 列表图标
  Switch         // 切换图标
} from '@element-plus/icons-vue'


import { getInit, backSuperAdmin } from '@/api/auth'
import { initThemeFromUser, clearThemeState } from '@/utils/theme'
import { startMsgPolling, stopMsgPolling } from '@/common/msg'

const getInitData = async () => {

  try {


    // 调用初始化 API
    const response = await getInit()
    // 从后端响应中获取所有数据
    const { employee_info, func_list, menu_list } = response.data || {}
    const init_option = response.data || {}
    // 使用 Pinia 保存初始化信息
    userStore.setUserInfo({
      employee_info,    // 员工信息
      func_list,        // 功能列表
      menu_list,        // 菜单列表
      init_option       // 初始化选项
    })

    // 初始化用户主题
    if (employee_info && employee_info.style) {
      initThemeFromUser(employee_info.style)
    }

    // 设置动态路由
    if (menu_list && Array.isArray(menu_list)) {
      forceSetupDynamicRoutes(menu_list)
    }


  } catch (error) {
    console.error('初始化失败:', error)
    if (error !== false) { // 不是表单验证错误
      // 错误消息已经在拦截器中处理了，这里不需要再次显示
    }
  }
}

/**
 * 获取路由和状态管理实例
 */
const route = useRoute()           // 当前路由信息
const router = useRouter()         // 路由操作方法
const tabsStore = useTabsStore()   // 标签页状态管理
const userStore = useUserStore()   // 用户状态管理

/**
 * 响应式状态定义
 */
// 左侧菜单是否折叠状态
const isCollapse = ref(false)
// 移动端菜单显示状态
const showMobileMenu = ref(false)
// 路由视图刷新键，用于强制重新渲染组件
const routerViewKey = ref(0)
// 页面刷新状态，记录每个页面的刷新次数
const pageRefreshKeys = ref(new Map())
// 消息轮询定时器ID
const msgPollingId = ref(null)

// 水印相关状态
const watermarkText = computed(() => {
  const realname = userStore.employeeInfo?.realname || 'user'
  const id = userStore.employeeInfo?.id || 'id'
  return ` ${realname}${id}`
})

const watermarkColor = computed(() => {
  // 根据当前主题动态调整水印颜色
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
  return isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'
})

/**
 * 计算属性
 */
// 当前激活的菜单项，基于当前路由路径
const activeMenu = computed(() => route.path)

// 获取动态菜单数据
const dynamicMenus = computed(() => {
  return userStore.menuList || []
})

// 需要缓存的组件名称列表（基于title）
const cachedComponentNames = computed(() => tabsStore.getCachedComponents())

/**
 * 优化的菜单数据
 * 预计算图标组件，避免在渲染时重复计算
 */
const optimizedMenus = computed(() => {
  return dynamicMenus.value.map(menu => {
    const optimizedMenu = {
      ...menu,
      iconComponent: getMenuIcon(menu.menu_icon)
    }

    // 如果有子菜单，也预计算子菜单的图标
    if (menu.children && menu.children.length > 0) {
      optimizedMenu.children = menu.children.map(child => ({
        ...child,
        iconComponent: getMenuIcon(child.menu_icon)
      }))
    }

    return optimizedMenu
  })
})

/**
 * 图标映射表 - 将 Element UI 图标名称映射到 Element Plus 图标组件
 */
const iconMap = {
  'el-icon-tickets': List,
  'el-icon-data-analysis': Monitor,
  'el-icon-management': Management,
  'el-icon-monitor': Monitor,
  'el-icon-tools': Tools,
  'el-icon-house': House,
  'el-icon-list': List,
  'el-icon-edit': Edit,
  'el-icon-help': Help,
  'el-icon-document-checked': DocumentChecked,
  'el-icon-user': User,
  'el-icon-pie-chart': PieChart,
  'el-icon-edit-outline': Edit,
  'el-icon-finished': Finished,
  'el-icon-setting': Setting,
  'el-icon-document': Document,
  'el-icon-key': Setting,
}
/**
 * 获取菜单图标组件
 * @param {string} iconName - Element UI 图标名称
 * @returns {Component} Element Plus 图标组件
 */
const getMenuIcon = (iconName) => {
  // 如果图标名称存在于映射表中，返回对应的组件
  if (iconName && iconMap[iconName]) {
    return iconMap[iconName]
  }

  // 默认使用 Document 图标
  return Document
}

/**
 * 切换移动端菜单显示状态
 */
const toggleMobileMenu = () => {
  showMobileMenu.value = !showMobileMenu.value

  // 控制页面滚动
  if (showMobileMenu.value) {
    document.body.classList.add('mobile-menu-open')
  } else {
    document.body.classList.remove('mobile-menu-open')
  }
}

/**
 * 关闭移动端菜单
 */
const closeMobileMenu = () => {
  showMobileMenu.value = false
  document.body.classList.remove('mobile-menu-open')
}

/**
 * 处理菜单项选择事件
 * @param {string} index - 选中的菜单项路径
 */
const handleMenuSelect = (index) => {
  // 确保路径以斜杠开头
  const path = index.startsWith('/') ? index : `/${index}`

  // 移动端菜单选择后自动关闭
  if (showMobileMenu.value) {
    showMobileMenu.value = false
    document.body.classList.remove('mobile-menu-open')
  }

  // 检查是否是当前页面
  if (route.path === path) {
    // 如果点击的是当前页面，刷新当前页面
    refreshPage()
  } else {
    // 检查是否是已打开的标签页
    const existingTab = tabsStore.tabs.find(tab => tab.path === path)
    if (existingTab) {
      // 如果是已打开的标签页，先刷新该页面
      const currentRefreshCount = pageRefreshKeys.value.get(path) || 0
      pageRefreshKeys.value.set(path, currentRefreshCount + 1)
    }

    // 导航到选中的路由
    router.push(path)
  }
}

/**
 * 获取组件的缓存key
 * @param {Object} route - 路由对象
 * @returns {string} 组件key
 */
const getComponentKey = (route) => {
  const title = route.meta?.title
  const path = route.path

  // 获取当前页面的刷新次数
  const refreshCount = pageRefreshKeys.value.get(path) || 0

  // 首页不缓存，使用全局刷新key
  if (title === '首页') {
    const key = `${path}-${routerViewKey.value}`
    return key
  }

  // 其他页面使用独立的刷新key
  const key = `${path}-${refreshCount}`
  return key
}

/**
 * 刷新当前页面内容
 * 只刷新当前页面，其他缓存页面保持不变
 */
const refreshPage = () => {
  const currentTitle = route.meta?.title
  const currentPath = route.path
  if (currentTitle === '首页') {
    // 首页使用全局刷新key
    routerViewKey.value += 1
  } else {
    // 其他页面使用独立的刷新key
    const currentRefreshCount = pageRefreshKeys.value.get(currentPath) || 0
    pageRefreshKeys.value.set(currentPath, currentRefreshCount + 1)
  }
}

/**
 * 全局刷新页面
 * 重定向到首页并刷新整个页面
 */
const refreshGlobal = () => {
  // 先重定向到首页
  router.push('/')
  // 延迟一点时间后刷新整个页面，确保路由跳转完成
  setTimeout(() => {
    window.location.reload()
  }, 100)
}

/**
 * 清理页面刷新key
 * @param {string} path - 页面路径
 */
const clearPageRefreshKey = (path) => {
  pageRefreshKeys.value.delete(path)
}

/**
 * 清理所有页面刷新key
 */
const clearAllPageRefreshKeys = () => {
  pageRefreshKeys.value.clear()
}

/**
 * 提供刷新方法给子组件使用
 */
provide('refreshPage', refreshPage)

// 将清理方法挂载到全局，供tabs store调用
window.clearPageRefreshKey = clearPageRefreshKey
window.clearAllPageRefreshKeys = clearAllPageRefreshKeys



/**
 * 组件挂载时的初始化操作
 */
onMounted(() => {
  // 获取初始化数据
  getInitData()


})

/**
 * 组件卸载时的清理操作
 */
onUnmounted(() => {
  // 清理移动端菜单相关的body class
  document.body.classList.remove('mobile-menu-open')

 
})



/**
 * 处理退出登录
 */
const handleLogout = () => {
  // 使用 Pinia 清除用户信息
  userStore.clearUserInfo()

  // 清除主题状态
  clearThemeState()

  // 清除动态路由
  clearDynamicRoutes()

  // 清除标签页状态
  tabsStore.closeAllTabs()

  // 显示退出成功消息
  ElMessage.success('退出登录成功')

  // 跳转到登录页
  router.push('/login')
}

/**
 * 处理切回超级管理员
 * 从当前用户身份切换回超级管理员身份
 */
const handleSwitchAdmin = async () => {
  try {
    await backSuperAdmin()
    refreshGlobal();
  } catch (error) {
    console.error('切换超级管理员失败:', error)
  }
}



/**
 * 监听路由变化，自动管理标签页
 * 当用户导航到新页面时，自动添加对应的标签页
 */
watch(
  () => route.path,  // 监听路由路径变化
  (newPath) => {
    // 确保路由路径存在且路由匹配成功
    if (newPath && route.matched.length > 0) {
      // 将当前路由添加到标签页
      tabsStore.addTab(route)
    }
  },
  { immediate: true }  // 立即执行一次，处理初始路由
)


</script>

<style scoped>
.admin-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.header {
  background: var(--theme-header-bg);
  color: var(--theme-header-text-color);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px !important;
  box-shadow: var(--theme-shadow-base);
  flex-shrink: 0;
  min-width: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  min-width: 0;
  overflow: hidden;
}



.refresh-btn {
  color: var(--theme-header-text-color) !important;
  padding: 8px !important;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.refresh-btn:hover {
  background-color: rgba(255, 255, 255, 0.1) !important;
  transform: rotate(180deg);
}

.logo {

  height: 45px;
  margin-right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.theme-btn {
  color: var(--theme-header-text-color);
  font-size: 18px;
  padding: 8px;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  color: var(--theme-header-text-color);
}

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--theme-header-text-color);
}

.user-info:hover {
  color: var(--theme-header-text-color);
  opacity: 0.8;
}

.main-container {
  flex: 1;
  height: calc(100vh - 60px);
  overflow: hidden;
  min-height: 0;
}

.right-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.sidebar {
  background: var(--theme-menu-submenu-bg);
  transition: width 0.3s;
  overflow-y: auto;
  overflow-x: hidden;
  flex-shrink: 0;
  box-shadow: var(--theme-shadow-base);
  border-right: 1px solid var(--theme-border-base);
}

/* 自定义滚动条样式 */
.sidebar::-webkit-scrollbar {
  width: 6px;
}

.sidebar::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 3px;
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.2);
  border-radius: 3px;
  transition: background 0.3s ease;
}

.sidebar::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.3);
}

.sidebar-menu {
  border: none;
  background: var(--theme-menu-submenu-bg);
  height: 100%;
  min-height: min-content;
  padding: 8px 0;
}

/* 性能优化的菜单样式 */
.optimized-menu {
  /* 启用硬件加速 */
  transform: translateZ(0);
  /* 优化渲染性能 */
  will-change: auto;
  /* 减少重绘 */
  contain: layout style;
}

.menu-item-optimized {
  /* 减少动画开销 */
  transition: background-color 0.2s ease !important;
  /* 避免transform动画 */
  transform: none !important;
}

.menu-item-optimized:hover {
  /* 移除transform动画，减少重排 */
  transform: none !important;
}

.menu-icon-optimized {
  /* 固定图标尺寸，避免重新计算 */
  width: 16px !important;
  height: 16px !important;
  flex-shrink: 0;
}

.menu-title-optimized,
.menu-text {
  /* 优化文本渲染 */
  font-feature-settings: "kern" 1;
  text-rendering: optimizeSpeed;
}

.menu-content-optimized {
  /* 使用flex布局优化对齐 */
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-badge {
  /* 优化徽章样式 */
  color: #f56c6c;
  font-weight: bold;
  font-size: 12px;
  margin-left: auto;
}

.sub-menu-optimized {
  /* 优化子菜单性能 */
  contain: layout style;
}

/* 移除所有可能导致卡顿的样式 */
.sidebar-menu :deep(.el-sub-menu__title),
.sidebar-menu :deep(.el-sub-menu .el-menu),
.sidebar-menu :deep(.el-sub-menu .el-menu-item) {
  /* 强制无动画 */
  transition: none !important;
  animation: none !important;
  transform: translateZ(0) !important;
}

/* 无动画高性能模式 - 彻底移除所有动画 */
.no-animation-menu {
  /* 硬件加速 */
  transform: translateZ(0);
  backface-visibility: hidden;
  /* 优化渲染层 */
  contain: layout style;
}

/* 彻底禁用所有动画和过渡 */
.no-animation-menu,
.no-animation-menu *,
.no-animation-menu :deep(*) {
  animation: none !important;
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  transition: none !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  transform: none !important;
}

/* 强制硬件加速但不使用动画 */
.no-animation-menu :deep(.el-sub-menu__title),
.no-animation-menu :deep(.el-menu-item) {
  transform: translateZ(0) !important;
  backface-visibility: hidden;
  will-change: auto;
}

/* 确保悬停效果立即生效，无过渡 */
.no-animation-menu :deep(.el-sub-menu__title:hover),
.no-animation-menu :deep(.el-menu-item:hover) {
  transform: translateZ(0) !important;
}

/* 子菜单展开也无动画 */
.no-animation-menu :deep(.el-sub-menu .el-menu) {
  transform: translateZ(0) !important;
  height: auto !important;
}

/* 强制禁用Element Plus的内置动画类 */
.no-animation-menu :deep(.el-collapse-transition),
.no-animation-menu :deep(.collapse-transition) {
  transition: none !important;
}

/* 确保展开状态立即显示 */
.no-animation-menu :deep(.el-sub-menu.is-opened .el-menu) {
  display: block !important;
  height: auto !important;
  overflow: visible !important;
}

/* 菜单项基础样式 */
.sidebar-menu .el-menu-item {
  color: var(--theme-menu-text-color) !important;
  background-color: var(--theme-menu-bg) !important;
  border-right: none !important;
  transition: all 0.3s ease;
  margin: 6px 8px !important;
  border-radius: 6px;
  border: none !important;
  height: 40px !important;
  line-height: 40px !important;
  display: flex !important;
  align-items: center !important;
}

/* 菜单项悬停效果 - 优化版本，移除transform */
.sidebar-menu .el-menu-item:hover {
  background-color: var(--theme-menu-hover-bg) !important;
  color: var(--theme-menu-text-color) !important;

}



/* 子菜单标题样式 */
.sidebar-menu .el-sub-menu__title {
  color: var(--theme-menu-text-color) !important;
  background-color: var(--theme-menu-bg) !important;
  transition: all 0.3s ease;
  margin: 10px !important;
  border-radius: 6px;
  border: none !important;
  height: 40px !important;
  line-height: 40px !important;
  display: flex !important;
  align-items: center !important;
}

/* 子菜单标题悬停效果 - 优化版本，移除transform */
.sidebar-menu .el-sub-menu__title:hover {
  background-color: var(--theme-menu-hover-bg) !important;
  color: #fff !important;

}

/* 子菜单激活状态 */
.sidebar-menu .el-sub-menu.is-active .el-sub-menu__title {
  color: var(--theme-menu-text-color) !important;
  background-color: var(--theme-menu-active-bg) !important;
}

/* 子菜单项样式 */
.sidebar-menu .el-sub-menu .el-menu-item {
  background-color: var(--theme-menu-submenu-bg) !important;
  color: var(--theme-menu-submenu-text-color) !important;
  padding-left: 20px !important;
  margin: 3px 12px !important;
  border-radius: 4px;
  border: 1px solid var(--theme-border-light);
  height: 40px !important;
  line-height: 40px !important;
  display: flex !important;
  align-items: center !important;
}

/* 子菜单项悬停效果 - 优化版本，移除transform */
.sidebar-menu .el-sub-menu .el-menu-item:hover {
  background-color: #ccc !important;
  color: var(--theme-menu-bg) !important;

  border-color: var(--theme-primary);
}

/* 子菜单项激活状态 */
.sidebar-menu .el-sub-menu .el-menu-item.is-active {
  color: var(--theme-header-bg) !important;
}



.el-icon svg {
  width: .9rem;
  height: .9rem;
}

/* 折叠状态下的样式调整 */
.sidebar-menu.el-menu--collapse .el-menu-item.is-active,
.sidebar-menu.el-menu--collapse .el-sub-menu .el-menu-item.is-active {
  border-right: none !important;
  border-bottom: 3px solid var(--theme-primary) !important;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 200px;
}

:deep(.el-menu-item) {
  color: var(--theme-menu-text-color);
  background: var(--theme-menu-bg);
  height: 40px;
  line-height: 40px;
  margin: 6px 8px;
  border-radius: 6px;
}

:deep(.el-menu-item:hover) {
  background: var(--theme-menu-hover-bg);
  color: white;
}


:deep(.el-sub-menu__title) {
  color: white;
  background: var(--theme-menu-bg);
  height: 40px;
  line-height: 40px;
  margin: 5px 10px;
  border-radius: 6px;
}

:deep(.el-sub-menu__title:hover) {
  background: var(--theme-menu-hover-bg);
  color: white !important;
}

:deep(.el-sub-menu .el-menu-item) {
  background: var(--theme-menu-submenu-bg);
  color: white;
  height: 40px;
  line-height: 40px;
}

:deep(.el-sub-menu .el-menu-item:hover) {
  color: #000 !important;
}

/* 子菜单展开区域背景 */
:deep(.el-sub-menu .el-menu) {
  background: var(--theme-menu-submenu-bg);
  border-radius: 0 0 6px 6px;
  margin-top: 2px;
}

.main-content {
  background: var(--theme-bg-tertiary);
  padding: 10px;
  overflow: hidden;
  flex: 1;
}

.content-wrapper {
  background: white;
  border-radius: 4px;
  min-height: 0;
  overflow: auto;
  height: calc(100vh - 120px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}
</style>
