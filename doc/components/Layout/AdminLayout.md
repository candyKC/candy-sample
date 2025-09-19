# AdminLayout 管理员布局组件

## 概述

AdminLayout是系统的管理员布局组件，提供了经典的左侧边栏+右侧内容区域的布局方式，适用于传统的后台管理系统界面。

**文件位置**: `src/components/Layout/AdminLayout.vue`

## 功能特性

### 核心功能
- **侧边栏导航**: 左侧可折叠的导航菜单
- **顶部工具栏**: 包含刷新、布局切换、主题切换、字体大小调整等功能
- **标签页管理**: 支持多标签页切换和管理
- **响应式设计**: 适配不同屏幕尺寸
- **水印功能**: 可选的页面水印显示

### 布局结构
```
┌─────────────────────────────────────┐
│              Header                 │
│  [Logo] [Menu] [Tools] [User]      │
├─────────┬───────────────────────────┤
│         │        TabsView           │
│ Sidebar ├───────────────────────────┤
│         │                           │
│         │        Content            │
│         │      (router-view)        │
│         │                           │
└─────────┴───────────────────────────┘
```

## 组件结构

### 模板结构
```vue
<template>
  <div class="admin-layout">
    <!-- 顶部导航栏 -->
    <header class="layout-header">
      <!-- Logo区域 -->
      <div class="logo">
        <img :src="logoUrl" alt="Logo" />
      </div>
      
      <!-- 工具栏 -->
      <div class="header-tools">
        <el-button @click="refreshPage">刷新</el-button>
        <LayoutSwitch />
        <ThemeSwitch />
        <FontSizeSwitch />
        <!-- 用户信息下拉菜单 -->
        <UserDropdown />
      </div>
    </header>

    <!-- 主体内容区 -->
    <div class="layout-main">
      <!-- 侧边栏 -->
      <aside class="layout-sidebar">
        <SidebarMenu />
      </aside>
      
      <!-- 内容区域 -->
      <main class="layout-content">
        <TabsView />
        <div class="page-content">
          <router-view />
        </div>
      </main>
    </div>

    <!-- 水印组件 -->
    <Watermark v-if="showWatermark" />
  </div>
</template>
```

### 脚本逻辑
```javascript
<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useLayoutStore } from '@/stores/layout'

// 组件导入
import TabsView from './TabsView.vue'
import LayoutSwitch from '@/components/common/LayoutSwitch.vue'
import ThemeSwitch from '@/components/common/ThemeSwitch.vue'
import FontSizeSwitch from '@/components/common/FontSizeSwitch.vue'
import Watermark from '@/components/common/Watermark.vue'

// 状态管理
const userStore = useUserStore()
const layoutStore = useLayoutStore()
const router = useRouter()

// 计算属性
const logoUrl = computed(() => userStore.init_option?.logo || '/logo.png')
const showWatermark = computed(() => layoutStore.showWatermark)

// 页面刷新
const refreshPage = () => {
  window.location.reload()
}

// 生命周期
onMounted(() => {
  // 初始化布局设置
  layoutStore.initLayout()
})
</script>
```

## 样式设计

### 主要样式类
```scss
.admin-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--theme-bg-primary);
}

.layout-header {
  height: 60px;
  background: var(--theme-header-bg);
  border-bottom: 1px solid var(--theme-border-light);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 1000;
}

.layout-main {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.layout-sidebar {
  width: 240px;
  background: var(--theme-sidebar-bg);
  border-right: 1px solid var(--theme-border-light);
  transition: width 0.3s ease;
}

.layout-sidebar.collapsed {
  width: 64px;
}

.layout-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-content {
  flex: 1;
  padding: 20px;
  overflow: auto;
  background: var(--theme-bg-secondary);
}
```

### 响应式设计
```scss
// 平板设备
@media (max-width: 768px) {
  .layout-sidebar {
    position: fixed;
    left: -240px;
    top: 60px;
    height: calc(100vh - 60px);
    z-index: 999;
    transition: left 0.3s ease;
  }
  
  .layout-sidebar.mobile-show {
    left: 0;
  }
  
  .layout-content {
    margin-left: 0;
  }
}

// 手机设备
@media (max-width: 480px) {
  .layout-header {
    padding: 0 10px;
  }
  
  .page-content {
    padding: 10px;
  }
}
```

## 配置选项

### 布局配置
```javascript
// 在 stores/layout.js 中配置
const layoutConfig = {
  sidebarCollapsed: false,    // 侧边栏是否折叠
  showWatermark: true,        // 是否显示水印
  headerHeight: 60,           // 顶部栏高度
  sidebarWidth: 240,          // 侧边栏宽度
  collapsedWidth: 64          // 折叠后宽度
}
```

### 主题变量
```css
:root {
  --theme-header-bg: #ffffff;
  --theme-sidebar-bg: #f5f7fa;
  --theme-bg-primary: #ffffff;
  --theme-bg-secondary: #f5f7fa;
  --theme-border-light: #e4e7ed;
  --theme-text-primary: #303133;
  --theme-text-secondary: #606266;
}
```

## 使用方法

### 基本使用
```vue
<template>
  <AdminLayout>
    <!-- 页面内容会自动渲染在这里 -->
  </AdminLayout>
</template>

<script setup>
import AdminLayout from '@/components/Layout/AdminLayout.vue'
</script>
```

### 路由配置
```javascript
// router/index.js
{
  path: '/admin',
  component: AdminLayout,
  children: [
    {
      path: 'dashboard',
      component: () => import('@/views/Dashboard.vue')
    }
  ]
}
```

## 事件处理

### 侧边栏折叠
```javascript
const toggleSidebar = () => {
  layoutStore.toggleSidebar()
}
```

### 页面刷新
```javascript
const refreshPage = () => {
  // 刷新当前页面
  window.location.reload()
}
```

## 注意事项

1. **性能优化**: 大量菜单项时注意虚拟滚动
2. **权限控制**: 菜单项需要根据用户权限动态显示
3. **响应式**: 移动端需要特殊处理侧边栏显示
4. **主题适配**: 确保所有组件都支持主题切换
5. **无障碍**: 添加适当的ARIA标签和键盘导航

## 相关组件

- [TabsView](./TabsView.md) - 标签页视图
- [LayoutSwitch](../common/LayoutSwitch.md) - 布局切换
- [ThemeSwitch](../common/ThemeSwitch.md) - 主题切换
- [FontSizeSwitch](../common/FontSizeSwitch.md) - 字体大小切换
- [Watermark](../common/Watermark.md) - 水印组件

---

*最后更新时间：2025-09-19*
