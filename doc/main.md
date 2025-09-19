# main.js 应用入口文档

## 概述

main.js是Vue应用的入口文件，负责创建Vue应用实例、配置全局插件、注册全局组件和启动应用。

**文件位置**: `src/main.js`

## 核心功能

### 1. 应用创建和配置
```javascript
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'

// 创建Vue应用实例
const app = createApp(App)

// 配置状态管理
const pinia = createPinia()
app.use(pinia)

// 配置路由
app.use(router)
```

### 2. Element Plus集成
```javascript
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'

// 配置Element Plus
app.use(ElementPlus, {
  locale: zhCn,
  size: 'default',
  zIndex: 3000
})
```

### 3. 全局样式导入
```javascript
// 导入全局样式
import '@/styles/common.css'
import '@/styles/theme.css'
import '@/styles/responsive.css'

// 导入字体文件
import '@/assets/fonts/index.css'
```

### 4. 全局组件注册
```javascript
// 导入并注册全局组件
import WangEditor from '@/components/common/WangEditor.vue'
import Watermark from '@/components/common/Watermark.vue'

// 注册全局组件
app.component('WangEditor', WangEditor)
app.component('Watermark', Watermark)
```

### 5. 全局指令注册
```javascript
// 权限指令
app.directive('auth', {
  mounted(el, binding) {
    const { value } = binding
    const userStore = useUserStore()
    
    if (!userStore.hasPermission(value)) {
      el.style.display = 'none'
    }
  },
  updated(el, binding) {
    const { value } = binding
    const userStore = useUserStore()
    
    if (!userStore.hasPermission(value)) {
      el.style.display = 'none'
    } else {
      el.style.display = ''
    }
  }
})

// 防抖指令
app.directive('debounce', {
  mounted(el, binding) {
    let timer = null
    el.addEventListener('click', () => {
      if (timer) clearTimeout(timer)
      timer = setTimeout(() => {
        binding.value()
      }, binding.arg || 300)
    })
  }
})

// 节流指令
app.directive('throttle', {
  mounted(el, binding) {
    let timer = null
    el.addEventListener('click', () => {
      if (timer) return
      timer = setTimeout(() => {
        binding.value()
        timer = null
      }, binding.arg || 300)
    })
  }
})
```

### 6. 全局属性配置
```javascript
// 全局属性
app.config.globalProperties.$http = request
app.config.globalProperties.$message = ElMessage
app.config.globalProperties.$confirm = ElMessageBox.confirm
app.config.globalProperties.$loading = ElLoading.service

// 全局常量
app.config.globalProperties.$constants = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
  APP_NAME: import.meta.env.VITE_APP_NAME,
  APP_VERSION: import.meta.env.VITE_APP_VERSION
}
```

### 7. 开发环境配置
```javascript
// 开发环境特殊配置
if (import.meta.env.DEV) {
  // 启用Vue DevTools
  app.config.devtools = true
  
  // 显示性能信息
  app.config.performance = true
  
  // 开发环境错误处理
  app.config.errorHandler = (err, instance, info) => {
    console.error('Vue Error:', err)
    console.error('Component:', instance)
    console.error('Info:', info)
  }
  
  // 开发环境警告处理
  app.config.warnHandler = (msg, instance, trace) => {
    console.warn('Vue Warning:', msg)
    console.warn('Trace:', trace)
  }
}
```

### 8. 生产环境配置
```javascript
// 生产环境配置
if (import.meta.env.PROD) {
  // 禁用开发工具
  app.config.devtools = false
  app.config.performance = false
  
  // 生产环境错误处理
  app.config.errorHandler = (err, instance, info) => {
    // 发送错误报告到监控系统
    reportError(err, info)
    
    // 显示用户友好的错误信息
    ElMessage.error('系统出现异常，请刷新页面重试')
  }
}
```

## 插件集成

### 1. 图标库集成
```javascript
// Element Plus图标
import * as ElementPlusIconsVue from '@element-plus/icons-vue'

// 注册所有图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}
```

### 2. 国际化集成
```javascript
import { createI18n } from 'vue-i18n'
import zhCN from '@/locales/zh-CN.json'
import enUS from '@/locales/en-US.json'

const i18n = createI18n({
  legacy: false,
  locale: 'zh-CN',
  fallbackLocale: 'en-US',
  messages: {
    'zh-CN': zhCN,
    'en-US': enUS
  }
})

app.use(i18n)
```

### 3. 权限控制集成
```javascript
import { setupPermission } from '@/utils/permission'

// 设置权限控制
setupPermission(app, router)
```

### 4. Mock数据集成
```javascript
// 开发环境启用Mock
if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true') {
  import('@/mock').then(({ setupMock }) => {
    setupMock()
    console.log('Mock数据已启用')
  })
}
```

## 应用启动流程

### 1. 预启动检查
```javascript
const preStartupCheck = async () => {
  try {
    // 检查浏览器兼容性
    checkBrowserCompatibility()
    
    // 检查必要的环境变量
    checkEnvironmentVariables()
    
    // 检查网络连接
    await checkNetworkConnection()
    
    return true
  } catch (error) {
    console.error('预启动检查失败:', error)
    showStartupError(error)
    return false
  }
}
```

### 2. 应用初始化
```javascript
const initializeApp = async () => {
  try {
    // 初始化用户认证
    await initializeAuth()
    
    // 初始化主题系统
    await initializeTheme()
    
    // 初始化字体大小
    initializeFontSize()
    
    // 初始化全局配置
    await initializeGlobalConfig()
    
    console.log('应用初始化完成')
  } catch (error) {
    console.error('应用初始化失败:', error)
    throw error
  }
}
```

### 3. 应用挂载
```javascript
const mountApp = async () => {
  try {
    // 预启动检查
    const checkPassed = await preStartupCheck()
    if (!checkPassed) return
    
    // 应用初始化
    await initializeApp()
    
    // 挂载应用
    app.mount('#app')
    
    console.log('应用启动成功')
    
    // 启动后处理
    postStartupTasks()
    
  } catch (error) {
    console.error('应用启动失败:', error)
    showStartupError(error)
  }
}

// 启动应用
mountApp()
```

### 4. 启动后任务
```javascript
const postStartupTasks = () => {
  // 注册Service Worker
  registerServiceWorker()
  
  // 启动性能监控
  startPerformanceMonitoring()
  
  // 启动错误监控
  startErrorMonitoring()
  
  // 预加载关键资源
  preloadCriticalResources()
  
  // 检查应用更新
  checkForUpdates()
}
```

## 错误处理机制

### 1. 全局错误处理
```javascript
// Vue错误处理
app.config.errorHandler = (err, instance, info) => {
  console.error('Vue Error:', err)
  
  // 错误分类处理
  if (err.name === 'ChunkLoadError') {
    // 代码分割加载错误
    handleChunkLoadError(err)
  } else if (err.name === 'NetworkError') {
    // 网络错误
    handleNetworkError(err)
  } else {
    // 其他错误
    handleGenericError(err, info)
  }
}

// 未捕获的Promise错误
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled Promise Rejection:', event.reason)
  
  // 发送错误报告
  reportError(event.reason, 'unhandledrejection')
  
  // 阻止默认的错误处理
  event.preventDefault()
})

// 全局JavaScript错误
window.addEventListener('error', (event) => {
  console.error('Global Error:', event.error)
  
  // 发送错误报告
  reportError(event.error, 'global')
})
```

### 2. 资源加载错误处理
```javascript
const handleChunkLoadError = (error) => {
  ElMessageBox.confirm(
    '检测到应用有更新，是否刷新页面？',
    '应用更新',
    {
      confirmButtonText: '刷新',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(() => {
    window.location.reload()
  }).catch(() => {
    // 用户取消刷新
  })
}
```

### 3. 网络错误处理
```javascript
const handleNetworkError = (error) => {
  ElMessage.error('网络连接异常，请检查网络设置')
  
  // 尝试重新连接
  setTimeout(() => {
    checkNetworkConnection()
  }, 5000)
}
```

## 性能优化

### 1. 代码分割
```javascript
// 路由级别的代码分割
const routes = [
  {
    path: '/dashboard',
    component: () => import(
      /* webpackChunkName: "dashboard" */ 
      '@/views/Dashboard.vue'
    )
  }
]
```

### 2. 组件懒加载
```javascript
// 异步组件
const AsyncComponent = defineAsyncComponent({
  loader: () => import('@/components/HeavyComponent.vue'),
  loadingComponent: LoadingComponent,
  errorComponent: ErrorComponent,
  delay: 200,
  timeout: 3000
})
```

### 3. 资源预加载
```javascript
const preloadCriticalResources = () => {
  // 预加载关键API
  const criticalAPIs = [
    '/api/user/info',
    '/api/menu/user-menus'
  ]
  
  criticalAPIs.forEach(url => {
    fetch(url).catch(() => {
      // 预加载失败不影响主流程
    })
  })
  
  // 预加载关键组件
  import('@/components/Layout/AdminLayout.vue')
  import('@/views/Dashboard.vue')
}
```

## 开发工具集成

### 1. Vue DevTools
```javascript
if (import.meta.env.DEV) {
  // 确保Vue DevTools可以检测到应用
  app.config.devtools = true
  
  // 添加调试信息
  window.__VUE_APP__ = app
  window.__VUE_ROUTER__ = router
}
```

### 2. 热重载配置
```javascript
if (import.meta.hot) {
  // 热重载时保持状态
  import.meta.hot.accept()
  
  // 状态保持
  import.meta.hot.dispose(() => {
    // 清理副作用
  })
}
```

### 3. 调试工具
```javascript
if (import.meta.env.DEV) {
  // 全局调试方法
  window.$debug = {
    app,
    router,
    store: pinia,
    version: import.meta.env.VITE_APP_VERSION
  }
}
```

## 环境配置

### 1. 环境变量处理
```javascript
const config = {
  apiBaseURL: import.meta.env.VITE_API_BASE_URL,
  appName: import.meta.env.VITE_APP_NAME,
  appVersion: import.meta.env.VITE_APP_VERSION,
  useMock: import.meta.env.VITE_USE_MOCK === 'true',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD
}

// 验证必要的环境变量
const requiredEnvVars = ['VITE_API_BASE_URL', 'VITE_APP_NAME']
requiredEnvVars.forEach(varName => {
  if (!import.meta.env[varName]) {
    console.error(`缺少必要的环境变量: ${varName}`)
  }
})
```

### 2. 构建信息
```javascript
// 添加构建信息
console.log(`
应用名称: ${import.meta.env.VITE_APP_NAME}
应用版本: ${import.meta.env.VITE_APP_VERSION}
构建时间: ${import.meta.env.VITE_BUILD_TIME}
构建环境: ${import.meta.env.MODE}
`)
```

## 测试配置

### 1. 测试环境设置
```javascript
if (import.meta.env.MODE === 'test') {
  // 测试环境特殊配置
  app.config.errorHandler = (err) => {
    throw err // 在测试中抛出错误
  }
  
  // 禁用一些生产环境功能
  app.config.performance = false
}
```

### 2. 测试工具集成
```javascript
// 为测试暴露应用实例
if (import.meta.env.MODE === 'test') {
  window.__app__ = app
  window.__router__ = router
}
```

## 部署配置

### 1. PWA配置
```javascript
// 注册Service Worker
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered: ', registration)
      })
      .catch(registrationError => {
        console.log('SW registration failed: ', registrationError)
      })
  })
}
```

### 2. 监控集成
```javascript
if (import.meta.env.PROD) {
  // 性能监控
  import('@/utils/performance').then(({ setupPerformanceMonitoring }) => {
    setupPerformanceMonitoring()
  })
  
  // 错误监控
  import('@/utils/errorTracking').then(({ setupErrorTracking }) => {
    setupErrorTracking()
  })
}
```

## 注意事项

1. **启动顺序**: 确保插件按正确顺序加载
2. **错误处理**: 设置完善的错误处理机制
3. **性能监控**: 监控应用启动性能
4. **兼容性**: 确保在目标浏览器中正常运行
5. **安全性**: 避免在客户端暴露敏感信息

## 相关文档

- [App.vue文档](./App.md)
- [路由配置文档](./router/index.md)
- [状态管理文档](./stores/user.md)
- [工具函数文档](./utils/request.md)

---

*最后更新时间：2025-09-19*
