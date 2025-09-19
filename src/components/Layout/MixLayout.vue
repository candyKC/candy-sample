<template>
  <div class="mix-layout">
    <!-- 顶部导航栏 -->
    <el-header class="header">
      <div class="header-left">
        <div class="logo" v-if="userStore.init_option?.config?.logo">
          <img :src="userStore.init_option?.config?.logo" alt="Logo">
        </div>

        <!-- 顶部一级菜单 -->
        <div class="menu-container">
          <el-menu :default-active="activeTopMenu" class="top-menu" mode="horizontal" @select="handleTopMenuSelect">
            <!-- 固定的首页菜单 -->
            <el-menu-item index="/index">
              <el-icon>
                <House />
              </el-icon>
              <template #title>首页</template>
            </el-menu-item>

            <!-- 动态一级菜单 -->
            <el-menu-item v-for="menu in topLevelMenus" :key="menu.id" :index="String(menu.id)">
              <el-icon>
                <component :is="getMenuIcon(menu.menu_icon)" />
              </el-icon>
              <template #title>{{ menu.menu_name }}</template>
            </el-menu-item>
          </el-menu>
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
      <!-- 左侧子菜单 -->
      <el-aside class="sidebar" :width="isCollapse ? '64px' : '200px'" v-if="currentSubMenus.length > 0">
        <div class="sidebar-header">
          <el-button @click="toggleCollapse" class="collapse-btn" type="text">
            <el-icon>
              <Expand v-if="isCollapse" />
              <Fold v-else />
            </el-icon>
          </el-button>
        </div>

        <el-menu :default-active="activeMenu" class="sidebar-menu" :collapse="isCollapse" @select="handleMenuSelect">
          <!-- 子菜单项 -->
          <template v-for="menu in currentSubMenus" :key="menu.id">
            <el-menu-item :index="menu.menu_url">
              <el-icon>
                <component :is="getMenuIcon(menu.menu_icon)" />
              </el-icon>
              <template #title>
                <span>
                  {{ menu.menu_name }}
                </span>
              </template>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>

      <!-- 右侧内容区域 -->
      <el-container class="right-container" :class="{ 'full-width': currentSubMenus.length === 0 }">
        <!-- 标签页导航 -->
        <TabsView v-if="layoutStore.tabsConfig.show" />

        <!-- 主内容区域 -->
        <Watermark :text="watermarkText" :color="watermarkColor" :fontSize="10" :rotate="-40" :gap="[80, 120]">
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
import { ref, computed, watch, provide, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useTabsStore } from '@/stores/tabs'
import { useUserStore } from '@/stores/user'
import { useLayoutStore } from '@/stores/layout'
import { forceSetupDynamicRoutes, clearDynamicRoutes } from '@/utils/dynamicRoutes'
import TabsView from './TabsView.vue'
import ThemeSwitch from '@/components/common/ThemeSwitch.vue'
import LayoutSwitch from '@/components/common/LayoutSwitch.vue'
import Watermark from '@/components/common/Watermark.vue'
import {
  Fold,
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

// 获取状态管理实例
const route = useRoute()
const router = useRouter()
const tabsStore = useTabsStore()
const userStore = useUserStore()
const layoutStore = useLayoutStore()

// 响应式状态
const isCollapse = ref(false)
const currentTopMenuId = ref('')
const routerViewKey = ref(0)
const pageRefreshKeys = ref(new Map())
const msgPollingId = ref(null)

// 水印相关
const watermarkText = computed(() => {
  const realname = userStore.employeeInfo?.realname || 'user'
  const id = userStore.employeeInfo?.id || 'id'
  return ` ${realname}${id}`
})

const watermarkColor = computed(() => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark'
  return isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'
})

// 计算属性
const activeMenu = computed(() => route.path)
const dynamicMenus = computed(() => userStore.menuList || [])
const cachedComponentNames = computed(() => tabsStore.getCachedComponents())

// 顶级菜单（有子菜单的）
const topLevelMenus = computed(() => {
  return dynamicMenus.value.filter(menu => menu.children && menu.children.length > 0)
})

// 当前激活的顶级菜单
const activeTopMenu = computed(() => {
  if (route.path === '/index') return '/index'

  // 根据当前路由找到对应的顶级菜单
  for (const menu of topLevelMenus.value) {
    if (menu.children && menu.children.some(child => child.menu_url === route.path)) {
      return String(menu.id)
    }
  }

  return currentTopMenuId.value || (topLevelMenus.value[0]?.id ? String(topLevelMenus.value[0].id) : '')
})

// 当前子菜单
const currentSubMenus = computed(() => {
  const topMenuId = activeTopMenu.value
  if (topMenuId === '/index') return []

  const topMenu = topLevelMenus.value.find(menu => String(menu.id) === topMenuId)
  return topMenu?.children || []
})

// 图标映射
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

const getMenuIcon = (iconName) => {
  if (iconName && iconMap[iconName]) {
    return iconMap[iconName]
  }
  return Document
}

// 获取初始化数据
const getInitData = async () => {
  try {
    const response = await getInit()
    const { employee_info, func_list, menu_list } = response.data || {}
    const init_option = response.data || {}

    userStore.setUserInfo({
      employee_info,
      func_list,
      menu_list,
      init_option
    })

    if (employee_info && employee_info.style) {
      initThemeFromUser(employee_info.style)
    }

    if (menu_list && Array.isArray(menu_list)) {
      forceSetupDynamicRoutes(menu_list)
    }
  } catch (error) {
    console.error('初始化失败:', error)
  }
}

// 切换折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 处理顶级菜单选择
const handleTopMenuSelect = (index) => {
  if (index === '/index') {
    router.push('/index')
  } else {
    currentTopMenuId.value = index
    // 自动跳转到第一个子菜单
    const topMenu = topLevelMenus.value.find(menu => String(menu.id) === index)
    if (topMenu && topMenu.children && topMenu.children.length > 0) {
      const firstChild = topMenu.children[0]
      router.push(firstChild.menu_url)
    }
  }
}

// 处理子菜单选择
const handleMenuSelect = (index) => {
  const path = index.startsWith('/') ? index : `/${index}`

  if (route.path === path) {
    refreshPage()
  } else {
    const existingTab = tabsStore.tabs.find(tab => tab.path === path)
    if (existingTab) {
      const currentRefreshCount = pageRefreshKeys.value.get(path) || 0
      pageRefreshKeys.value.set(path, currentRefreshCount + 1)
    }
    router.push(path)
  }
}

// 获取组件key
const getComponentKey = (route) => {
  const title = route.meta?.title
  const path = route.path
  const refreshCount = pageRefreshKeys.value.get(path) || 0

  if (title === '首页') {
    return `${path}-${routerViewKey.value}`
  }
  return `${path}-${refreshCount}`
}

// 刷新页面
const refreshPage = () => {
  const currentTitle = route.meta?.title
  const currentPath = route.path
  if (currentTitle === '首页') {
    routerViewKey.value += 1
  } else {
    const currentRefreshCount = pageRefreshKeys.value.get(currentPath) || 0
    pageRefreshKeys.value.set(currentPath, currentRefreshCount + 1)
  }
}

// 全局刷新
const refreshGlobal = () => {
  router.push('/')
  setTimeout(() => {
    window.location.reload()
  }, 100)
}

// 处理退出登录
const handleLogout = () => {
  userStore.clearUserInfo()
  clearThemeState()
  clearDynamicRoutes()
  tabsStore.closeAllTabs()
  ElMessage.success('退出登录成功')
  router.push('/login')
}

// 处理切回管理员
const handleSwitchAdmin = async () => {
  try {
    await backSuperAdmin()
    refreshGlobal()
  } catch (error) {
    console.error('切换超级管理员失败:', error)
  }
}

// 提供刷新方法
provide('refreshPage', refreshPage)

// 生命周期
onMounted(() => {
  getInitData()
  msgPollingId.value = startMsgPolling()
})

onUnmounted(() => {
  if (msgPollingId.value) {
    stopMsgPolling(msgPollingId.value)
  }
})

// 监听路由变化
watch(
  () => route.path,
  (newPath) => {
    if (newPath && route.matched.length > 0) {
      tabsStore.addTab(route)
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.mix-layout {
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
  overflow: hidden;
  min-width: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 1;
  min-width: 0;
}

.header-left:not(:has(.logo)) {
  gap: 0;
}

.header-left:not(:has(.logo)) .top-menu {
  margin-left: 0;
}

.logo {
  height: 45px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  flex-shrink: 0;
}

.logo img {
  max-height: 100%;
  max-width: 120px;
  object-fit: contain;
}

.menu-container {
  flex: 1;
  overflow: hidden;
  min-width: 0;
}

.top-menu {
  width: 100%;
  background: transparent !important;
  border: none !important;
  overflow: hidden;
}

.top-menu :deep(.el-menu-item) {
  color: var(--theme-header-text-color) !important;
  border-bottom: 2px solid transparent !important;
  height: 60px !important;
  line-height: 60px !important;
  padding: 0 12px !important;
  min-width: auto !important;
  flex-shrink: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.top-menu :deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.1) !important;
  color: var(--theme-header-text-color) !important;
}

.top-menu :deep(.el-menu-item.is-active) {
  background-color: rgba(255, 255, 255, 0.1) !important;
  border-bottom-color: var(--theme-header-text-color) !important;
  color: var(--theme-header-text-color) !important;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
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

.user-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  color: var(--theme-header-text-color);
}

.main-container {
  flex: 1;
  height: calc(100vh - 60px);
  overflow: hidden;
  min-height: 0;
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

.sidebar-header {
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid var(--theme-border-light);
}

.collapse-btn {
  color: var(--theme-text-primary) !important;
}

.sidebar-menu {
  border: none;
  background: var(--theme-menu-submenu-bg);
  height: calc(100% - 50px);
  padding: 8px 0;
}

.sidebar-menu :deep(.el-menu-item) {

  border-right: none !important;
  transition: all 0.3s ease;
  margin: 6px 8px !important;
  border-radius: 6px;
  border: none !important;
  height: 40px !important;
  line-height: 40px !important;
}

.sidebar-menu :deep(.el-menu-item:hover) {
  background-color: var(--theme-menu-hover-bg) !important;
  color: var(--theme-menu-text-color) !important;
  transform: translateX(2px);
}

.sidebar-menu :deep(.el-menu-item.is-active) {
  background-color: var(--theme-primary) !important;
  color: white !important;
  box-shadow: 0 2px 6px rgba(74, 144, 226, 0.3);
}

.right-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.right-container.full-width {
  width: 100%;
}

.main-content {
  background: var(--theme-bg-tertiary);
  padding: 10px;
  overflow: hidden;
  flex: 1;
}

:deep(.el-menu-item .el-menu-tooltip__trigger) {
  padding: 0 12px;
}

.content-wrapper {
  background: white;
  border-radius: 4px;
  min-height: 0;
  overflow: auto;
  height: calc(100vh - 120px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}


.top-menu :deep(.el-sub-menu__title:hover) {
  background-color: rgba(255, 255, 255, 0.1) !important;
  color: var(--theme-header-text-color) !important;
}

:deep(.el-sub-menu__title svg) {
  color: #fff !important;
}

/* 响应式处理 */
@media (max-width: 1200px) {
  .header-left {
    gap: 10px;
  }

  .top-menu :deep(.el-menu-item) {
    padding: 0 8px !important;
    font-size: 13px;
  }

  .header-right {
    gap: 6px;
    min-width: 150px;
  }
}

@media (max-width: 992px) {
  .top-menu :deep(.el-menu-item) {
    padding: 0 6px !important;
    font-size: 12px;
  }

  .header-right {
    min-width: 120px;
  }
}
</style>
