# MixLayout.vue 混合布局组件文档

## 概述

MixLayout.vue是混合布局组件，提供顶部一级菜单 + 左侧二级菜单的布局模式，适合复杂的多模块系统。

**文件位置**: `src/components/Layout/MixLayout.vue`

## 组件功能

### 1. 布局特点
- 顶部水平一级菜单
- 左侧垂直二级菜单
- 可折叠侧边栏
- 响应式设计
- 多级菜单支持

### 2. 组件结构
```vue
<template>
  <div class="mix-layout">
    <!-- 顶部导航栏 -->
    <div class="mix-header">
      <div class="header-left">
        <div class="logo">
          <img src="/logo.png" alt="Logo" />
          <span v-if="!sidebarCollapse">{{ appName }}</span>
        </div>
      </div>
      
      <!-- 顶部一级菜单 -->
      <div class="header-menu">
        <el-menu
          :default-active="activeTopMenu"
          mode="horizontal"
          @select="handleTopMenuSelect"
        >
          <el-menu-item
            v-for="menu in topMenus"
            :key="menu.id"
            :index="menu.path"
          >
            <el-icon v-if="menu.icon">
              <component :is="menu.icon" />
            </el-icon>
            <span>{{ menu.title }}</span>
          </el-menu-item>
        </el-menu>
      </div>
      
      <!-- 顶部右侧工具栏 -->
      <div class="header-right">
        <FontSizeSwitch />
        <ThemeSwitch />
        <LayoutSwitch />
        <UserDropdown />
      </div>
    </div>
    
    <!-- 主体内容区域 -->
    <div class="mix-body">
      <!-- 左侧二级菜单 -->
      <div 
        class="mix-sidebar"
        :class="{ collapsed: sidebarCollapse }"
      >
        <div class="sidebar-header">
          <el-button
            type="text"
            @click="toggleSidebar"
          >
            <el-icon>
              <Fold v-if="!sidebarCollapse" />
              <Expand v-else />
            </el-icon>
          </el-button>
        </div>
        
        <div class="sidebar-menu">
          <el-menu
            :default-active="$route.path"
            :collapse="sidebarCollapse"
            :unique-opened="true"
            router
          >
            <template v-for="menu in currentSubMenus" :key="menu.id">
              <el-sub-menu
                v-if="menu.children && menu.children.length > 0"
                :index="menu.path"
              >
                <template #title>
                  <el-icon v-if="menu.icon">
                    <component :is="menu.icon" />
                  </el-icon>
                  <span>{{ menu.title }}</span>
                </template>
                
                <el-menu-item
                  v-for="child in menu.children"
                  :key="child.id"
                  :index="child.path"
                >
                  <el-icon v-if="child.icon">
                    <component :is="child.icon" />
                  </el-icon>
                  <span>{{ child.title }}</span>
                </el-menu-item>
              </el-sub-menu>
              
              <el-menu-item v-else :index="menu.path">
                <el-icon v-if="menu.icon">
                  <component :is="menu.icon" />
                </el-icon>
                <span>{{ menu.title }}</span>
              </el-menu-item>
            </template>
          </el-menu>
        </div>
      </div>
      
      <!-- 主内容区域 -->
      <div class="mix-main">
        <!-- 面包屑导航 -->
        <div v-if="showBreadcrumb" class="breadcrumb-container">
          <el-breadcrumb separator="/">
            <el-breadcrumb-item
              v-for="item in breadcrumbList"
              :key="item.path"
              :to="item.path"
            >
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        
        <!-- 标签页导航 -->
        <TabsView v-if="showTabs" />
        
        <!-- 页面内容 -->
        <div class="page-content">
          <router-view v-slot="{ Component }">
            <transition name="fade-transform" mode="out-in">
              <keep-alive :include="cachedViews">
                <component :is="Component" />
              </keep-alive>
            </transition>
          </router-view>
        </div>
      </div>
    </div>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useLayoutStore } from '@/stores/layout'
import { useUserStore } from '@/stores/user'
import { useTabsStore } from '@/stores/tabs'

// 组件引入
import FontSizeSwitch from '@/components/common/FontSizeSwitch.vue'
import ThemeSwitch from '@/components/common/ThemeSwitch.vue'
import LayoutSwitch from '@/components/common/LayoutSwitch.vue'
import TabsView from './TabsView.vue'
import UserDropdown from './UserDropdown.vue'

// 状态管理
const route = useRoute()
const router = useRouter()
const layoutStore = useLayoutStore()
const userStore = useUserStore()
const tabsStore = useTabsStore()

// 响应式数据
const activeTopMenu = ref('')
const currentSubMenus = ref([])

// 计算属性
const appName = computed(() => import.meta.env.VITE_APP_NAME)
const sidebarCollapse = computed(() => layoutStore.sidebarCollapse)
const showBreadcrumb = computed(() => layoutStore.showBreadcrumb)
const showTabs = computed(() => layoutStore.showTabs)
const cachedViews = computed(() => tabsStore.cachedViews)

// 顶级菜单
const topMenus = computed(() => {
  return userStore.menus.filter(menu => menu.level === 1)
})

// 面包屑导航
const breadcrumbList = computed(() => {
  return generateBreadcrumb(route)
})
</script>
```

## 菜单系统

### 1. 顶级菜单处理
```javascript
// 处理顶级菜单选择
const handleTopMenuSelect = (menuPath) => {
  activeTopMenu.value = menuPath
  
  // 获取对应的子菜单
  const selectedMenu = topMenus.value.find(menu => menu.path === menuPath)
  if (selectedMenu && selectedMenu.children) {
    currentSubMenus.value = selectedMenu.children
  } else {
    currentSubMenus.value = []
  }
  
  // 如果有默认子菜单，自动跳转
  if (selectedMenu && selectedMenu.redirect) {
    router.push(selectedMenu.redirect)
  } else if (currentSubMenus.value.length > 0) {
    const firstSubMenu = findFirstAccessibleMenu(currentSubMenus.value)
    if (firstSubMenu) {
      router.push(firstSubMenu.path)
    }
  }
}

// 查找第一个可访问的菜单
const findFirstAccessibleMenu = (menus) => {
  for (const menu of menus) {
    if (menu.children && menu.children.length > 0) {
      const firstChild = findFirstAccessibleMenu(menu.children)
      if (firstChild) return firstChild
    } else if (!menu.hidden) {
      return menu
    }
  }
  return null
}
```

### 2. 菜单状态同步
```javascript
// 监听路由变化，同步菜单状态
watch(
  () => route.path,
  (newPath) => {
    updateMenuState(newPath)
  },
  { immediate: true }
)

// 更新菜单状态
const updateMenuState = (currentPath) => {
  // 查找当前路径对应的顶级菜单
  const topMenu = findTopMenuByPath(currentPath)
  if (topMenu) {
    activeTopMenu.value = topMenu.path
    currentSubMenus.value = topMenu.children || []
  }
}

// 根据路径查找顶级菜单
const findTopMenuByPath = (path) => {
  for (const topMenu of topMenus.value) {
    if (isPathInMenu(path, topMenu)) {
      return topMenu
    }
  }
  return null
}

// 检查路径是否在菜单中
const isPathInMenu = (path, menu) => {
  if (menu.path === path) return true
  
  if (menu.children && menu.children.length > 0) {
    return menu.children.some(child => isPathInMenu(path, child))
  }
  
  return false
}
```

### 3. 菜单权限过滤
```javascript
// 过滤有权限的菜单
const filterMenusByPermission = (menus) => {
  return menus.filter(menu => {
    // 检查菜单权限
    if (menu.permission && !userStore.hasPermission(menu.permission)) {
      return false
    }
    
    // 检查角色权限
    if (menu.roles && menu.roles.length > 0) {
      if (!userStore.hasRole(menu.roles)) {
        return false
      }
    }
    
    // 递归过滤子菜单
    if (menu.children && menu.children.length > 0) {
      menu.children = filterMenusByPermission(menu.children)
      // 如果子菜单全部被过滤掉，且当前菜单没有直接路径，则隐藏
      if (menu.children.length === 0 && !menu.component) {
        return false
      }
    }
    
    return true
  })
}
```

## 侧边栏管理

### 1. 侧边栏切换
```javascript
// 切换侧边栏折叠状态
const toggleSidebar = () => {
  layoutStore.setSidebarCollapse(!sidebarCollapse.value)
}

// 监听设备变化，自动调整侧边栏
watch(
  () => layoutStore.device,
  (device) => {
    if (device === 'mobile') {
      layoutStore.setSidebarCollapse(true)
    }
  }
)
```

### 2. 侧边栏宽度调整
```javascript
// 侧边栏宽度配置
const sidebarWidth = computed(() => {
  return sidebarCollapse.value 
    ? layoutStore.sidebarCollapsedWidth 
    : layoutStore.sidebarWidth
})

// 动态设置CSS变量
watch(sidebarWidth, (width) => {
  document.documentElement.style.setProperty('--sidebar-width', `${width}px`)
})
```

### 3. 移动端侧边栏
```javascript
// 移动端侧边栏遮罩
const showSidebarMask = computed(() => {
  return layoutStore.device === 'mobile' && !sidebarCollapse.value
})

// 点击遮罩关闭侧边栏
const handleMaskClick = () => {
  if (layoutStore.device === 'mobile') {
    layoutStore.setSidebarCollapse(true)
  }
}
```

## 面包屑导航

### 1. 面包屑生成
```javascript
// 生成面包屑导航
const generateBreadcrumb = (route) => {
  const breadcrumbs = []
  const pathArray = route.path.split('/').filter(path => path)
  
  let currentPath = ''
  for (const path of pathArray) {
    currentPath += `/${path}`
    const menu = findMenuByPath(currentPath)
    
    if (menu && !menu.hidden) {
      breadcrumbs.push({
        title: menu.title,
        path: currentPath
      })
    }
  }
  
  return breadcrumbs
}

// 根据路径查找菜单
const findMenuByPath = (path) => {
  const allMenus = flattenMenus(userStore.menus)
  return allMenus.find(menu => menu.path === path)
}

// 扁平化菜单结构
const flattenMenus = (menus) => {
  const result = []
  
  const flatten = (menuList) => {
    menuList.forEach(menu => {
      result.push(menu)
      if (menu.children && menu.children.length > 0) {
        flatten(menu.children)
      }
    })
  }
  
  flatten(menus)
  return result
}
```

### 2. 面包屑样式
```css
.breadcrumb-container {
  padding: 12px 16px;
  background: var(--el-bg-color);
  border-bottom: 1px solid var(--el-border-color-light);
  
  .el-breadcrumb {
    font-size: 14px;
    
    .el-breadcrumb__item {
      .el-breadcrumb__inner {
        color: var(--el-text-color-regular);
        
        &:hover {
          color: var(--el-color-primary);
        }
      }
      
      &:last-child .el-breadcrumb__inner {
        color: var(--el-text-color-primary);
        font-weight: 500;
      }
    }
  }
}
```

## 响应式设计

### 1. 断点处理
```css
/* 响应式断点 */
.mix-layout {
  /* 桌面端 */
  @media (min-width: 1200px) {
    .mix-header {
      padding: 0 24px;
    }
    
    .mix-sidebar {
      width: var(--sidebar-width);
    }
  }
  
  /* 平板端 */
  @media (max-width: 1199px) and (min-width: 768px) {
    .mix-header {
      padding: 0 16px;
    }
    
    .mix-sidebar {
      width: var(--sidebar-collapsed-width);
    }
  }
  
  /* 移动端 */
  @media (max-width: 767px) {
    .mix-header {
      padding: 0 12px;
      
      .header-menu {
        display: none;
      }
    }
    
    .mix-sidebar {
      position: fixed;
      top: var(--header-height);
      left: 0;
      height: calc(100vh - var(--header-height));
      z-index: 1000;
      transform: translateX(-100%);
      transition: transform 0.3s ease;
      
      &:not(.collapsed) {
        transform: translateX(0);
      }
    }
    
    .mix-main {
      margin-left: 0;
    }
  }
}
```

### 2. 移动端优化
```javascript
// 移动端菜单处理
const handleMobileMenu = () => {
  if (layoutStore.device === 'mobile') {
    // 移动端显示抽屉式菜单
    showMobileMenuDrawer.value = true
  }
}

// 移动端菜单抽屉
const showMobileMenuDrawer = ref(false)

// 关闭移动端菜单
const closeMobileMenu = () => {
  showMobileMenuDrawer.value = false
}
```

## 性能优化

### 1. 菜单懒加载
```javascript
// 菜单组件懒加载
const MenuComponent = defineAsyncComponent({
  loader: () => import('./MenuComponent.vue'),
  loadingComponent: MenuSkeleton,
  delay: 200
})
```

### 2. 虚拟滚动
```javascript
// 大量菜单项时使用虚拟滚动
const useVirtualScroll = computed(() => {
  return currentSubMenus.value.length > 100
})
```

### 3. 缓存优化
```javascript
// 缓存菜单计算结果
const menuCache = new Map()

const getCachedMenu = (key, computeFn) => {
  if (menuCache.has(key)) {
    return menuCache.get(key)
  }
  
  const result = computeFn()
  menuCache.set(key, result)
  return result
}
```

## 主题适配

### 1. CSS变量
```css
.mix-layout {
  /* 布局变量 */
  --header-height: 60px;
  --sidebar-width: 200px;
  --sidebar-collapsed-width: 64px;
  
  /* 颜色变量 */
  --header-bg: var(--el-bg-color);
  --sidebar-bg: var(--el-bg-color);
  --menu-active-bg: var(--el-color-primary-light-9);
  --menu-hover-bg: var(--el-fill-color-light);
}
```

### 2. 暗色主题
```css
.dark .mix-layout {
  --header-bg: #1f1f1f;
  --sidebar-bg: #1f1f1f;
  --menu-active-bg: var(--el-color-primary-dark-2);
  --menu-hover-bg: #333;
}
```

## 使用示例

### 1. 基本使用
```vue
<template>
  <MixLayout />
</template>

<script setup>
import MixLayout from '@/components/Layout/MixLayout.vue'
</script>
```

### 2. 自定义配置
```javascript
// 自定义混合布局配置
const mixLayoutConfig = {
  showBreadcrumb: true,
  showTabs: true,
  sidebarWidth: 240,
  headerHeight: 70
}

onMounted(() => {
  Object.assign(layoutStore, mixLayoutConfig)
})
```

## 注意事项

1. **菜单层级**: 建议菜单层级不超过3级
2. **性能考虑**: 大量菜单项时考虑虚拟滚动
3. **移动端适配**: 确保在移动端有良好的用户体验
4. **权限控制**: 菜单显示需要结合权限系统
5. **状态同步**: 确保菜单状态与路由状态同步

## 相关文档

- [LayoutContainer组件文档](./LayoutContainer.md)
- [AdminLayout组件文档](./AdminLayout.md)
- [TabsView组件文档](./TabsView.md)
- [布局状态管理文档](../../stores/layout.md)

---

*最后更新时间：2025-09-19*
