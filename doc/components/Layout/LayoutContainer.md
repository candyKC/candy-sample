# LayoutContainer.vue 布局容器组件文档

## 概述

LayoutContainer.vue是布局容器组件，负责管理不同布局模式的切换和渲染，是整个应用布局系统的核心组件。

**文件位置**: `src/components/Layout/LayoutContainer.vue`

## 组件功能

### 1. 布局模式管理
- 支持多种布局模式：Admin、Mix、Top
- 动态切换布局模式
- 响应式布局适配
- 布局状态持久化

### 2. 组件结构
```vue
<template>
  <div class="layout-container">
    <!-- 动态布局组件 -->
    <component 
      :is="currentLayoutComponent" 
      :key="layoutMode"
      @layout-change="handleLayoutChange"
    />
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { computed, watch } from 'vue'
import { useLayoutStore } from '@/stores/layout'
import AdminLayout from './AdminLayout.vue'
import MixLayout from './MixLayout.vue'
import TopLayout from './TopLayout.vue'

// 状态管理
const layoutStore = useLayoutStore()

// 布局组件映射
const layoutComponents = {
  admin: AdminLayout,
  mix: MixLayout,
  top: TopLayout
}

// 当前布局组件
const currentLayoutComponent = computed(() => {
  return layoutComponents[layoutStore.layoutMode] || AdminLayout
})

// 监听布局模式变化
watch(
  () => layoutStore.layoutMode,
  (newMode) => {
    handleLayoutModeChange(newMode)
  },
  { immediate: true }
)

// 处理布局模式变化
const handleLayoutModeChange = (mode) => {
  // 更新文档类名
  document.body.className = `layout-${mode}`
  
  // 触发布局变化事件
  emit('layout-mode-change', mode)
}

// 处理布局变化
const handleLayoutChange = (data) => {
  emit('layout-change', data)
}

const emit = defineEmits(['layout-mode-change', 'layout-change'])
</script>
```

## 布局模式详解

### 1. Admin布局模式
```javascript
// Admin布局特点
const adminLayoutConfig = {
  name: 'admin',
  description: '经典后台布局',
  features: [
    '左侧固定侧边栏',
    '顶部导航栏',
    '主内容区域',
    '面包屑导航',
    '标签页导航'
  ],
  适用场景: '传统管理后台系统'
}
```

### 2. Mix布局模式
```javascript
// Mix布局特点
const mixLayoutConfig = {
  name: 'mix',
  description: '混合布局模式',
  features: [
    '顶部一级菜单',
    '左侧二级菜单',
    '可折叠侧边栏',
    '响应式设计',
    '多级菜单支持'
  ],
  适用场景: '复杂的多模块系统'
}
```

### 3. Top布局模式
```javascript
// Top布局特点
const topLayoutConfig = {
  name: 'top',
  description: '顶部导航布局',
  features: [
    '顶部水平菜单',
    '无侧边栏',
    '简洁界面',
    '适合移动端',
    '快速导航'
  ],
  适用场景: '简单的应用或移动端'
}
```

## 响应式设计

### 1. 断点配置
```javascript
const breakpoints = {
  xs: 0,      // 超小屏幕
  sm: 576,    // 小屏幕
  md: 768,    // 中等屏幕
  lg: 992,    // 大屏幕
  xl: 1200,   // 超大屏幕
  xxl: 1600   // 超超大屏幕
}
```

### 2. 响应式处理
```javascript
const handleResponsive = () => {
  const width = window.innerWidth
  
  if (width < breakpoints.md) {
    // 移动端处理
    layoutStore.setDevice('mobile')
    layoutStore.setSidebarCollapse(true)
    
    // 强制使用适合移动端的布局
    if (layoutStore.layoutMode === 'admin') {
      layoutStore.setLayoutMode('top')
    }
  } else if (width < breakpoints.lg) {
    // 平板处理
    layoutStore.setDevice('tablet')
    layoutStore.setSidebarCollapse(true)
  } else {
    // 桌面端处理
    layoutStore.setDevice('desktop')
    layoutStore.setSidebarCollapse(false)
  }
}

// 监听窗口大小变化
window.addEventListener('resize', handleResponsive)
onMounted(() => {
  handleResponsive()
})
```

### 3. 移动端优化
```css
/* 移动端样式优化 */
@media (max-width: 768px) {
  .layout-container {
    /* 移动端布局调整 */
    .sidebar {
      position: fixed;
      z-index: 1000;
      transform: translateX(-100%);
      transition: transform 0.3s ease;
      
      &.open {
        transform: translateX(0);
      }
    }
    
    .main-content {
      margin-left: 0;
      padding: 10px;
    }
    
    .navbar {
      padding: 0 15px;
    }
  }
}
```

## 布局切换动画

### 1. 切换动画配置
```vue
<template>
  <div class="layout-container">
    <transition 
      :name="transitionName" 
      mode="out-in"
      @before-enter="onBeforeEnter"
      @enter="onEnter"
      @leave="onLeave"
    >
      <component 
        :is="currentLayoutComponent" 
        :key="layoutMode"
      />
    </transition>
  </div>
</template>

<script setup>
const transitionName = computed(() => {
  return `layout-${layoutStore.layoutTransition}`
})

const onBeforeEnter = (el) => {
  el.style.opacity = '0'
  el.style.transform = 'translateY(20px)'
}

const onEnter = (el, done) => {
  el.offsetHeight // 触发重排
  el.style.transition = 'all 0.3s ease'
  el.style.opacity = '1'
  el.style.transform = 'translateY(0)'
  setTimeout(done, 300)
}

const onLeave = (el, done) => {
  el.style.transition = 'all 0.3s ease'
  el.style.opacity = '0'
  el.style.transform = 'translateY(-20px)'
  setTimeout(done, 300)
}
</script>
```

### 2. 动画样式定义
```css
/* 布局切换动画 */
.layout-fade-enter-active,
.layout-fade-leave-active {
  transition: opacity 0.3s ease;
}

.layout-fade-enter-from,
.layout-fade-leave-to {
  opacity: 0;
}

.layout-slide-enter-active,
.layout-slide-leave-active {
  transition: all 0.3s ease;
}

.layout-slide-enter-from {
  transform: translateX(100%);
}

.layout-slide-leave-to {
  transform: translateX(-100%);
}
```

## 布局状态管理

### 1. 布局状态
```javascript
// 布局相关状态
const layoutState = {
  layoutMode: 'admin',           // 布局模式
  sidebarCollapse: false,        // 侧边栏折叠状态
  sidebarWidth: 200,            // 侧边栏宽度
  headerHeight: 60,             // 头部高度
  footerHeight: 40,             // 底部高度
  device: 'desktop',            // 设备类型
  layoutTransition: 'fade',     // 切换动画
  fixedHeader: true,            // 固定头部
  fixedSidebar: true,           // 固定侧边栏
  showBreadcrumb: true,         // 显示面包屑
  showTabs: true,               // 显示标签页
  showFooter: false             // 显示底部
}
```

### 2. 布局配置持久化
```javascript
// 保存布局配置
const saveLayoutConfig = () => {
  const config = {
    layoutMode: layoutStore.layoutMode,
    sidebarCollapse: layoutStore.sidebarCollapse,
    sidebarWidth: layoutStore.sidebarWidth,
    fixedHeader: layoutStore.fixedHeader,
    fixedSidebar: layoutStore.fixedSidebar,
    showBreadcrumb: layoutStore.showBreadcrumb,
    showTabs: layoutStore.showTabs,
    showFooter: layoutStore.showFooter
  }
  
  localStorage.setItem('layoutConfig', JSON.stringify(config))
}

// 加载布局配置
const loadLayoutConfig = () => {
  try {
    const config = localStorage.getItem('layoutConfig')
    if (config) {
      const parsedConfig = JSON.parse(config)
      Object.keys(parsedConfig).forEach(key => {
        if (layoutStore[key] !== undefined) {
          layoutStore[key] = parsedConfig[key]
        }
      })
    }
  } catch (error) {
    console.error('加载布局配置失败:', error)
  }
}
```

## 性能优化

### 1. 组件懒加载
```javascript
// 布局组件懒加载
const layoutComponents = {
  admin: defineAsyncComponent(() => import('./AdminLayout.vue')),
  mix: defineAsyncComponent(() => import('./MixLayout.vue')),
  top: defineAsyncComponent(() => import('./TopLayout.vue'))
}
```

### 2. 缓存优化
```vue
<template>
  <div class="layout-container">
    <keep-alive :include="cachedLayouts">
      <component 
        :is="currentLayoutComponent" 
        :key="layoutMode"
      />
    </keep-alive>
  </div>
</template>

<script setup>
// 需要缓存的布局组件
const cachedLayouts = computed(() => {
  return layoutStore.cacheLayouts ? ['AdminLayout', 'MixLayout'] : []
})
</script>
```

### 3. 防抖处理
```javascript
import { debounce } from 'lodash-es'

// 防抖处理窗口大小变化
const debouncedResize = debounce(handleResponsive, 200)
window.addEventListener('resize', debouncedResize)
```

## 事件系统

### 1. 布局事件
```javascript
// 布局事件定义
const layoutEvents = {
  'layout-mode-change': '布局模式变化',
  'sidebar-toggle': '侧边栏切换',
  'sidebar-resize': '侧边栏大小调整',
  'header-height-change': '头部高度变化',
  'device-change': '设备类型变化'
}

// 事件发射
const emit = defineEmits(Object.keys(layoutEvents))

// 事件处理
const handleSidebarToggle = (collapsed) => {
  layoutStore.setSidebarCollapse(collapsed)
  emit('sidebar-toggle', collapsed)
}
```

### 2. 全局事件监听
```javascript
// 监听全局布局事件
const setupGlobalListeners = () => {
  // 监听键盘快捷键
  document.addEventListener('keydown', (e) => {
    // Ctrl + B 切换侧边栏
    if (e.ctrlKey && e.key === 'b') {
      e.preventDefault()
      handleSidebarToggle(!layoutStore.sidebarCollapse)
    }
    
    // Ctrl + Shift + L 切换布局模式
    if (e.ctrlKey && e.shiftKey && e.key === 'L') {
      e.preventDefault()
      switchNextLayout()
    }
  })
}

// 切换到下一个布局模式
const switchNextLayout = () => {
  const modes = ['admin', 'mix', 'top']
  const currentIndex = modes.indexOf(layoutStore.layoutMode)
  const nextIndex = (currentIndex + 1) % modes.length
  layoutStore.setLayoutMode(modes[nextIndex])
}
```

## 主题集成

### 1. 主题变量
```css
.layout-container {
  /* 布局相关CSS变量 */
  --layout-sidebar-width: 200px;
  --layout-sidebar-collapsed-width: 64px;
  --layout-header-height: 60px;
  --layout-footer-height: 40px;
  --layout-transition-duration: 0.3s;
  
  /* 主题色彩变量 */
  --layout-bg-color: var(--el-bg-color);
  --layout-border-color: var(--el-border-color);
  --layout-text-color: var(--el-text-color-primary);
}
```

### 2. 暗色主题适配
```css
.dark .layout-container {
  --layout-bg-color: #1a1a1a;
  --layout-border-color: #333;
  --layout-text-color: #fff;
}
```

## 使用示例

### 1. 基本使用
```vue
<template>
  <LayoutContainer 
    @layout-mode-change="handleLayoutModeChange"
    @sidebar-toggle="handleSidebarToggle"
  />
</template>

<script setup>
import LayoutContainer from '@/components/Layout/LayoutContainer.vue'

const handleLayoutModeChange = (mode) => {
  console.log('布局模式变化:', mode)
}

const handleSidebarToggle = (collapsed) => {
  console.log('侧边栏状态:', collapsed)
}
</script>
```

### 2. 自定义配置
```javascript
// 自定义布局配置
const customLayoutConfig = {
  layoutMode: 'mix',
  sidebarWidth: 240,
  headerHeight: 70,
  fixedHeader: true,
  showBreadcrumb: true,
  showTabs: true
}

// 应用配置
onMounted(() => {
  Object.keys(customLayoutConfig).forEach(key => {
    layoutStore[key] = customLayoutConfig[key]
  })
})
```

## 测试用例

### 1. 组件测试
```javascript
import { mount } from '@vue/test-utils'
import LayoutContainer from '@/components/Layout/LayoutContainer.vue'

describe('LayoutContainer', () => {
  test('默认渲染Admin布局', () => {
    const wrapper = mount(LayoutContainer)
    expect(wrapper.findComponent({ name: 'AdminLayout' }).exists()).toBe(true)
  })
  
  test('布局模式切换', async () => {
    const wrapper = mount(LayoutContainer)
    
    // 切换到Mix布局
    await wrapper.vm.layoutStore.setLayoutMode('mix')
    expect(wrapper.findComponent({ name: 'MixLayout' }).exists()).toBe(true)
  })
})
```

### 2. 响应式测试
```javascript
describe('响应式布局', () => {
  test('移动端自动折叠侧边栏', () => {
    // 模拟移动端屏幕
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 500
    })
    
    const wrapper = mount(LayoutContainer)
    wrapper.vm.handleResponsive()
    
    expect(wrapper.vm.layoutStore.sidebarCollapse).toBe(true)
    expect(wrapper.vm.layoutStore.device).toBe('mobile')
  })
})
```

## 注意事项

1. **性能考虑**: 布局切换时避免不必要的重渲染
2. **内存管理**: 及时清理事件监听器
3. **兼容性**: 确保在不同浏览器下正常工作
4. **可访问性**: 支持键盘导航和屏幕阅读器
5. **响应式**: 在不同设备上提供良好的用户体验

## 相关文档

- [AdminLayout组件文档](./AdminLayout.md)
- [MixLayout组件文档](./MixLayout.md)
- [TopLayout组件文档](./TopLayout.md)
- [布局状态管理文档](../../stores/layout.md)

---

*最后更新时间：2025-09-19*
