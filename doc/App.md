# App.vue 根组件文档

## 概述

App.vue是Vue应用的根组件，负责整个应用的布局结构、全局状态管理和路由渲染。

**文件位置**: `src/App.vue`

## 组件结构

### 模板结构
```vue
<template>
  <div id="app">
    <!-- 路由视图容器 -->
    <router-view />
  </div>
</template>
```

### 脚本逻辑
```vue
<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { useLayoutStore } from '@/stores/layout'

// 状态管理
const userStore = useUserStore()
const layoutStore = useLayoutStore()

// 组件挂载时的初始化逻辑
onMounted(() => {
  // 初始化应用
  initApp()
})

// 组件卸载时的清理逻辑
onUnmounted(() => {
  // 清理资源
  cleanup()
})

// 初始化应用
const initApp = () => {
  // 检查用户登录状态
  checkAuthStatus()
  
  // 初始化主题
  initTheme()
  
  // 初始化字体大小
  initFontSize()
  
  // 监听窗口大小变化
  handleResize()
}
</script>
```

### 样式定义
```vue
<style>
/* 全局样式重置 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

/* 应用根容器 */
#app {
  font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', '微软雅黑', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  height: 100vh;
  overflow: hidden;
}

/* 响应式布局 */
@media (max-width: 768px) {
  #app {
    overflow: auto;
  }
}
</style>
```

## 核心功能

### 1. 应用初始化
```javascript
const initApp = async () => {
  try {
    // 1. 检查用户认证状态
    await checkAuthStatus()
    
    // 2. 加载用户配置
    await loadUserConfig()
    
    // 3. 初始化主题系统
    await initTheme()
    
    // 4. 初始化字体大小
    initFontSize()
    
    // 5. 设置响应式监听
    setupResponsiveListener()
    
    // 6. 初始化全局事件监听
    setupGlobalListeners()
    
  } catch (error) {
    console.error('应用初始化失败:', error)
    handleInitError(error)
  }
}
```

### 2. 用户认证检查
```javascript
const checkAuthStatus = async () => {
  const token = localStorage.getItem('token')
  
  if (token) {
    try {
      // 验证token有效性
      const userInfo = await userStore.getUserInfo()
      if (userInfo) {
        // 用户已登录，加载用户数据
        await loadUserData()
      } else {
        // token无效，清理登录状态
        clearAuthData()
      }
    } catch (error) {
      console.error('用户认证检查失败:', error)
      clearAuthData()
    }
  } else {
    // 未登录状态
    handleNotLoggedIn()
  }
}
```

### 3. 主题系统初始化
```javascript
const initTheme = async () => {
  try {
    // 获取用户主题偏好
    const themePreference = await getUserThemePreference()
    
    if (themePreference) {
      // 应用用户选择的主题
      await applyTheme(themePreference.themeCode)
    } else {
      // 应用默认主题
      await applyTheme('default')
    }
    
    // 监听系统主题变化（暗色/亮色模式）
    setupThemeListener()
    
  } catch (error) {
    console.error('主题初始化失败:', error)
    // 降级到默认主题
    applyDefaultTheme()
  }
}
```

### 4. 字体大小初始化
```javascript
const initFontSize = () => {
  try {
    // 从localStorage获取用户字体大小偏好
    const savedFontSize = localStorage.getItem('fontSize')
    
    if (savedFontSize) {
      // 应用保存的字体大小
      applyFontSize(savedFontSize)
    } else {
      // 使用默认字体大小
      applyFontSize('medium')
    }
    
  } catch (error) {
    console.error('字体大小初始化失败:', error)
    // 使用默认字体大小
    applyFontSize('medium')
  }
}
```

### 5. 响应式监听
```javascript
const setupResponsiveListener = () => {
  const handleResize = () => {
    const width = window.innerWidth
    
    // 更新布局状态
    if (width < 768) {
      layoutStore.setDevice('mobile')
      layoutStore.setSidebarCollapse(true)
    } else if (width < 1024) {
      layoutStore.setDevice('tablet')
    } else {
      layoutStore.setDevice('desktop')
    }
  }
  
  // 初始检查
  handleResize()
  
  // 监听窗口大小变化
  window.addEventListener('resize', handleResize)
  
  // 组件卸载时移除监听器
  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
  })
}
```

### 6. 全局事件监听
```javascript
const setupGlobalListeners = () => {
  // 监听键盘快捷键
  const handleKeydown = (event) => {
    // Ctrl+K 打开搜索
    if (event.ctrlKey && event.key === 'k') {
      event.preventDefault()
      openGlobalSearch()
    }
    
    // Esc 关闭模态框
    if (event.key === 'Escape') {
      closeModals()
    }
  }
  
  // 监听网络状态变化
  const handleOnline = () => {
    ElMessage.success('网络连接已恢复')
  }
  
  const handleOffline = () => {
    ElMessage.warning('网络连接已断开')
  }
  
  // 添加事件监听器
  document.addEventListener('keydown', handleKeydown)
  window.addEventListener('online', handleOnline)
  window.addEventListener('offline', handleOffline)
  
  // 组件卸载时移除监听器
  onUnmounted(() => {
    document.removeEventListener('keydown', handleKeydown)
    window.removeEventListener('online', handleOnline)
    window.removeEventListener('offline', handleOffline)
  })
}
```

## 状态管理集成

### 用户状态管理
```javascript
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 监听用户状态变化
watch(() => userStore.isLoggedIn, (newValue) => {
  if (!newValue) {
    // 用户退出登录，清理数据
    clearUserData()
    // 跳转到登录页
    router.push('/login')
  }
})
```

### 布局状态管理
```javascript
import { useLayoutStore } from '@/stores/layout'

const layoutStore = useLayoutStore()

// 监听布局变化
watch(() => layoutStore.sidebarCollapse, (newValue) => {
  // 侧边栏折叠状态变化时的处理
  handleSidebarToggle(newValue)
})
```

## 错误处理

### 全局错误处理
```javascript
const handleGlobalError = (error, instance, info) => {
  console.error('全局错误:', error)
  console.error('错误信息:', info)
  
  // 发送错误报告
  reportError(error, info)
  
  // 显示用户友好的错误信息
  ElMessage.error('系统出现异常，请刷新页面重试')
}

// 注册全局错误处理器
app.config.errorHandler = handleGlobalError
```

### 网络错误处理
```javascript
const handleNetworkError = (error) => {
  if (error.code === 'NETWORK_ERROR') {
    ElMessage.error('网络连接失败，请检查网络设置')
  } else if (error.code === 'TIMEOUT') {
    ElMessage.error('请求超时，请稍后重试')
  } else {
    ElMessage.error('网络请求失败')
  }
}
```

## 性能优化

### 1. 懒加载路由
```javascript
// 路由组件懒加载
const routes = [
  {
    path: '/dashboard',
    component: () => import('@/views/Dashboard.vue')
  }
]
```

### 2. 组件缓存
```vue
<template>
  <router-view v-slot="{ Component }">
    <keep-alive :include="cachedViews">
      <component :is="Component" />
    </keep-alive>
  </router-view>
</template>
```

### 3. 资源预加载
```javascript
const preloadResources = () => {
  // 预加载关键资源
  const criticalResources = [
    '/api/user/info',
    '/api/menu/user-menus'
  ]
  
  criticalResources.forEach(url => {
    fetch(url).catch(() => {
      // 预加载失败不影响主流程
    })
  })
}
```

## 开发调试

### 开发环境配置
```javascript
if (process.env.NODE_ENV === 'development') {
  // 开发环境特有配置
  console.log('应用运行在开发模式')
  
  // 启用Vue DevTools
  app.config.devtools = true
  
  // 显示性能信息
  app.config.performance = true
}
```

### 调试工具集成
```javascript
// 集成调试工具
if (process.env.NODE_ENV === 'development') {
  // 添加全局调试方法
  window.$app = app
  window.$router = router
  window.$store = { user: userStore, layout: layoutStore }
}
```

## 测试支持

### 单元测试
```javascript
// App.vue 测试用例
import { mount } from '@vue/test-utils'
import App from '@/App.vue'

describe('App.vue', () => {
  test('应用正常渲染', () => {
    const wrapper = mount(App)
    expect(wrapper.find('#app').exists()).toBe(true)
  })
  
  test('路由视图存在', () => {
    const wrapper = mount(App)
    expect(wrapper.find('router-view').exists()).toBe(true)
  })
})
```

### E2E测试
```javascript
// E2E测试场景
describe('应用启动流程', () => {
  test('用户可以正常访问应用', () => {
    cy.visit('/')
    cy.get('#app').should('be.visible')
  })
  
  test('未登录用户重定向到登录页', () => {
    cy.visit('/dashboard')
    cy.url().should('include', '/login')
  })
})
```

## 部署配置

### 生产环境优化
```javascript
if (process.env.NODE_ENV === 'production') {
  // 生产环境配置
  app.config.devtools = false
  app.config.performance = false
  
  // 启用错误监控
  setupErrorMonitoring()
  
  // 启用性能监控
  setupPerformanceMonitoring()
}
```

### PWA支持
```javascript
// 注册Service Worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
    .then(registration => {
      console.log('SW注册成功:', registration)
    })
    .catch(error => {
      console.log('SW注册失败:', error)
    })
}
```

## 注意事项

1. **内存管理**: 及时清理事件监听器和定时器
2. **错误边界**: 设置合适的错误处理机制
3. **性能监控**: 监控应用启动时间和运行性能
4. **兼容性**: 确保在不同浏览器下正常运行
5. **安全性**: 防止XSS攻击和其他安全漏洞

## 相关文档

- [路由配置文档](./router/index.md)
- [状态管理文档](./stores/user.md)
- [主题系统文档](./utils/theme.md)
- [布局组件文档](./components/Layout/AdminLayout.md)

---

*最后更新时间：2025-09-19*
