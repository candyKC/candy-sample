# TopLayout.vue 顶部布局组件文档

## 概述

TopLayout.vue是顶部布局组件，提供顶部水平导航的布局模式，适合简单的应用或移动端使用。

**文件位置**: `src/components/Layout/TopLayout.vue`

## 组件功能

### 1. 布局特点
- 顶部水平菜单导航
- 无侧边栏设计
- 简洁的界面布局
- 移动端友好
- 快速导航体验

### 2. 组件结构
```vue
<template>
  <div class="top-layout">
    <!-- 顶部导航栏 -->
    <div class="top-header">
      <div class="header-left">
        <!-- Logo区域 -->
        <div class="logo">
          <img src="/logo.png" alt="Logo" />
          <span class="logo-text">{{ appName }}</span>
        </div>
      </div>
      
      <!-- 主导航菜单 -->
      <div class="header-menu">
        <el-menu
          :default-active="$route.path"
          mode="horizontal"
          :ellipsis="false"
          router
        >
          <template v-for="menu in accessibleMenus" :key="menu.id">
            <!-- 有子菜单的项 -->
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
              
              <!-- 二级菜单 -->
              <template v-for="child in menu.children" :key="child.id">
                <el-sub-menu
                  v-if="child.children && child.children.length > 0"
                  :index="child.path"
                >
                  <template #title>
                    <el-icon v-if="child.icon">
                      <component :is="child.icon" />
                    </el-icon>
                    <span>{{ child.title }}</span>
                  </template>
                  
                  <!-- 三级菜单 -->
                  <el-menu-item
                    v-for="grandChild in child.children"
                    :key="grandChild.id"
                    :index="grandChild.path"
                  >
                    <el-icon v-if="grandChild.icon">
                      <component :is="grandChild.icon" />
                    </el-icon>
                    <span>{{ grandChild.title }}</span>
                  </el-menu-item>
                </el-sub-menu>
                
                <el-menu-item v-else :index="child.path">
                  <el-icon v-if="child.icon">
                    <component :is="child.icon" />
                  </el-icon>
                  <span>{{ child.title }}</span>
                </el-menu-item>
              </template>
            </el-sub-menu>
            
            <!-- 无子菜单的项 -->
            <el-menu-item v-else :index="menu.path">
              <el-icon v-if="menu.icon">
                <component :is="menu.icon" />
              </el-icon>
              <span>{{ menu.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </div>
      
      <!-- 右侧工具栏 -->
      <div class="header-right">
        <!-- 搜索框 -->
        <div class="search-box">
          <el-input
            v-model="searchKeyword"
            placeholder="搜索菜单..."
            prefix-icon="Search"
            clearable
            @input="handleSearch"
          />
        </div>
        
        <!-- 工具按钮 -->
        <div class="toolbar">
          <FontSizeSwitch />
          <ThemeSwitch />
          <LayoutSwitch />
          <FullscreenToggle />
          <NotificationCenter />
          <UserDropdown />
        </div>
      </div>
    </div>
    
    <!-- 主内容区域 -->
    <div class="top-main">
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
    
    <!-- 移动端菜单抽屉 -->
    <el-drawer
      v-model="showMobileMenu"
      title="导航菜单"
      direction="ltr"
      size="280px"
      :with-header="false"
    >
      <div class="mobile-menu">
        <div class="mobile-logo">
          <img src="/logo.png" alt="Logo" />
          <span>{{ appName }}</span>
        </div>
        
        <el-menu
          :default-active="$route.path"
          router
          @select="handleMobileMenuSelect"
        >
          <template v-for="menu in accessibleMenus" :key="menu.id">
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
    </el-drawer>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useLayoutStore } from '@/stores/layout'
import { useUserStore } from '@/stores/user'
import { useTabsStore } from '@/stores/tabs'

// 组件引入
import FontSizeSwitch from '@/components/common/FontSizeSwitch.vue'
import ThemeSwitch from '@/components/common/ThemeSwitch.vue'
import LayoutSwitch from '@/components/common/LayoutSwitch.vue'
import FullscreenToggle from '@/components/common/FullscreenToggle.vue'
import NotificationCenter from '@/components/common/NotificationCenter.vue'
import UserDropdown from '@/components/common/UserDropdown.vue'
import TabsView from './TabsView.vue'

// 状态管理
const route = useRoute()
const layoutStore = useLayoutStore()
const userStore = useUserStore()
const tabsStore = useTabsStore()

// 响应式数据
const searchKeyword = ref('')
const showMobileMenu = ref(false)

// 计算属性
const appName = computed(() => import.meta.env.VITE_APP_NAME)
const showBreadcrumb = computed(() => layoutStore.showBreadcrumb)
const showTabs = computed(() => layoutStore.showTabs)
const cachedViews = computed(() => tabsStore.cachedViews)

// 可访问的菜单
const accessibleMenus = computed(() => {
  return filterMenusByPermission(userStore.menus)
})

// 面包屑导航
const breadcrumbList = computed(() => {
  return generateBreadcrumb(route)
})
</script>
```

## 菜单系统

### 1. 水平菜单处理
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
    
    // 隐藏的菜单不显示
    if (menu.hidden) {
      return false
    }
    
    // 递归过滤子菜单
    if (menu.children && menu.children.length > 0) {
      menu.children = filterMenusByPermission(menu.children)
    }
    
    return true
  })
}

// 处理菜单选择
const handleMenuSelect = (menuPath) => {
  // 记录菜单访问
  recordMenuAccess(menuPath)
  
  // 如果是移动端，关闭菜单抽屉
  if (layoutStore.device === 'mobile') {
    showMobileMenu.value = false
  }
}
```

### 2. 菜单搜索功能
```javascript
// 搜索关键词
const searchKeyword = ref('')
const searchResults = ref([])

// 处理搜索
const handleSearch = (keyword) => {
  if (!keyword.trim()) {
    searchResults.value = []
    return
  }
  
  const results = searchMenus(accessibleMenus.value, keyword.toLowerCase())
  searchResults.value = results
}

// 搜索菜单
const searchMenus = (menus, keyword) => {
  const results = []
  
  const search = (menuList, parentPath = '') => {
    menuList.forEach(menu => {
      const fullPath = parentPath ? `${parentPath} > ${menu.title}` : menu.title
      
      // 检查标题是否匹配
      if (menu.title.toLowerCase().includes(keyword)) {
        results.push({
          ...menu,
          fullPath,
          matchType: 'title'
        })
      }
      
      // 检查路径是否匹配
      if (menu.path.toLowerCase().includes(keyword)) {
        results.push({
          ...menu,
          fullPath,
          matchType: 'path'
        })
      }
      
      // 递归搜索子菜单
      if (menu.children && menu.children.length > 0) {
        search(menu.children, fullPath)
      }
    })
  }
  
  search(menus)
  return results
}
```

### 3. 菜单快捷访问
```javascript
// 最近访问的菜单
const recentMenus = ref([])

// 记录菜单访问
const recordMenuAccess = (menuPath) => {
  const menu = findMenuByPath(menuPath)
  if (!menu) return
  
  // 移除已存在的记录
  const index = recentMenus.value.findIndex(item => item.path === menuPath)
  if (index > -1) {
    recentMenus.value.splice(index, 1)
  }
  
  // 添加到开头
  recentMenus.value.unshift({
    ...menu,
    accessTime: Date.now()
  })
  
  // 限制数量
  if (recentMenus.value.length > 10) {
    recentMenus.value = recentMenus.value.slice(0, 10)
  }
  
  // 保存到本地存储
  localStorage.setItem('recentMenus', JSON.stringify(recentMenus.value))
}

// 加载最近访问的菜单
const loadRecentMenus = () => {
  try {
    const saved = localStorage.getItem('recentMenus')
    if (saved) {
      recentMenus.value = JSON.parse(saved)
    }
  } catch (error) {
    console.error('加载最近菜单失败:', error)
  }
}
```

## 响应式设计

### 1. 移动端适配
```javascript
// 监听设备变化
watch(
  () => layoutStore.device,
  (device) => {
    if (device === 'mobile') {
      // 移动端隐藏部分功能
      showSearchInHeader.value = false
    } else {
      showSearchInHeader.value = true
    }
  }
)

// 移动端菜单处理
const handleMobileMenuToggle = () => {
  showMobileMenu.value = !showMobileMenu.value
}

// 移动端菜单选择
const handleMobileMenuSelect = (menuPath) => {
  showMobileMenu.value = false
  // 其他处理逻辑
}
```

### 2. 响应式菜单
```css
/* 响应式菜单样式 */
.top-header {
  .header-menu {
    /* 桌面端 */
    @media (min-width: 1200px) {
      .el-menu {
        .el-menu-item,
        .el-sub-menu__title {
          padding: 0 20px;
        }
      }
    }
    
    /* 平板端 */
    @media (max-width: 1199px) and (min-width: 768px) {
      .el-menu {
        .el-menu-item,
        .el-sub-menu__title {
          padding: 0 15px;
          font-size: 14px;
        }
      }
    }
    
    /* 移动端隐藏 */
    @media (max-width: 767px) {
      display: none;
    }
  }
  
  /* 移动端菜单按钮 */
  .mobile-menu-trigger {
    display: none;
    
    @media (max-width: 767px) {
      display: block;
    }
  }
}
```

### 3. 自适应布局
```javascript
// 自适应菜单宽度
const adaptiveMenuWidth = computed(() => {
  const screenWidth = window.innerWidth
  const logoWidth = 200
  const toolbarWidth = 300
  const availableWidth = screenWidth - logoWidth - toolbarWidth
  
  return Math.max(availableWidth, 400)
})

// 菜单项自适应
const adaptiveMenuItems = computed(() => {
  const maxItems = Math.floor(adaptiveMenuWidth.value / 120)
  return accessibleMenus.value.slice(0, maxItems)
})

// 更多菜单项
const moreMenuItems = computed(() => {
  const maxItems = Math.floor(adaptiveMenuWidth.value / 120)
  return accessibleMenus.value.slice(maxItems)
})
```

## 工具栏功能

### 1. 搜索功能
```vue
<template>
  <div class="search-box">
    <el-autocomplete
      v-model="searchKeyword"
      :fetch-suggestions="fetchSearchSuggestions"
      placeholder="搜索菜单..."
      prefix-icon="Search"
      @select="handleSearchSelect"
    >
      <template #default="{ item }">
        <div class="search-item">
          <el-icon v-if="item.icon">
            <component :is="item.icon" />
          </el-icon>
          <span class="title">{{ item.title }}</span>
          <span class="path">{{ item.fullPath }}</span>
        </div>
      </template>
    </el-autocomplete>
  </div>
</template>

<script setup>
// 获取搜索建议
const fetchSearchSuggestions = (queryString, callback) => {
  if (!queryString) {
    callback(recentMenus.value)
    return
  }
  
  const results = searchMenus(accessibleMenus.value, queryString)
  callback(results)
}

// 处理搜索选择
const handleSearchSelect = (item) => {
  router.push(item.path)
  searchKeyword.value = ''
}
</script>
```

### 2. 全屏功能
```javascript
// 全屏状态
const isFullscreen = ref(false)

// 切换全屏
const toggleFullscreen = () => {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen()
    isFullscreen.value = true
  } else {
    document.exitFullscreen()
    isFullscreen.value = false
  }
}

// 监听全屏变化
document.addEventListener('fullscreenchange', () => {
  isFullscreen.value = !!document.fullscreenElement
})
```

### 3. 通知中心
```javascript
// 通知数据
const notifications = ref([])
const unreadCount = computed(() => {
  return notifications.value.filter(n => !n.read).length
})

// 获取通知
const fetchNotifications = async () => {
  try {
    const result = await getNotifications()
    if (result.status) {
      notifications.value = result.data
    }
  } catch (error) {
    console.error('获取通知失败:', error)
  }
}

// 标记已读
const markAsRead = async (notificationId) => {
  try {
    await markNotificationRead(notificationId)
    const notification = notifications.value.find(n => n.id === notificationId)
    if (notification) {
      notification.read = true
    }
  } catch (error) {
    console.error('标记通知已读失败:', error)
  }
}
```

## 性能优化

### 1. 菜单虚拟化
```javascript
// 大量菜单项时使用虚拟滚动
const useVirtualMenu = computed(() => {
  return accessibleMenus.value.length > 50
})

// 虚拟菜单配置
const virtualMenuConfig = {
  itemHeight: 40,
  visibleCount: 10,
  buffer: 5
}
```

### 2. 懒加载优化
```javascript
// 菜单图标懒加载
const lazyLoadIcon = (iconName) => {
  return defineAsyncComponent(() => 
    import(`@element-plus/icons-vue`).then(module => ({
      default: module[iconName]
    }))
  )
}
```

### 3. 缓存策略
```javascript
// 菜单数据缓存
const menuCache = new Map()

const getCachedMenuData = (key, fetcher) => {
  if (menuCache.has(key)) {
    return menuCache.get(key)
  }
  
  const data = fetcher()
  menuCache.set(key, data)
  
  // 设置缓存过期时间
  setTimeout(() => {
    menuCache.delete(key)
  }, 5 * 60 * 1000) // 5分钟
  
  return data
}
```

## 主题适配

### 1. CSS变量定义
```css
.top-layout {
  /* 布局变量 */
  --header-height: 60px;
  --header-padding: 0 24px;
  --menu-item-padding: 0 16px;
  
  /* 颜色变量 */
  --header-bg: var(--el-bg-color);
  --header-border: var(--el-border-color);
  --menu-active-color: var(--el-color-primary);
  --menu-hover-bg: var(--el-fill-color-light);
}
```

### 2. 暗色主题适配
```css
.dark .top-layout {
  --header-bg: #1f1f1f;
  --header-border: #333;
  --menu-hover-bg: #333;
}
```

## 使用示例

### 1. 基本使用
```vue
<template>
  <TopLayout />
</template>

<script setup>
import TopLayout from '@/components/Layout/TopLayout.vue'
</script>
```

### 2. 自定义配置
```javascript
// 自定义顶部布局配置
const topLayoutConfig = {
  showBreadcrumb: false,
  showTabs: true,
  headerHeight: 70,
  enableSearch: true,
  enableFullscreen: true
}

onMounted(() => {
  Object.assign(layoutStore, topLayoutConfig)
})
```

## 注意事项

1. **菜单数量**: 顶部菜单项不宜过多，建议不超过8个
2. **响应式**: 确保在不同屏幕尺寸下都有良好体验
3. **性能**: 大量菜单项时考虑虚拟化或分页
4. **可访问性**: 支持键盘导航和屏幕阅读器
5. **移动端**: 提供移动端友好的菜单交互

## 相关文档

- [LayoutContainer组件文档](./LayoutContainer.md)
- [AdminLayout组件文档](./AdminLayout.md)
- [MixLayout组件文档](./MixLayout.md)
- [TabsView组件文档](./TabsView.md)

---

*最后更新时间：2025-09-19*
