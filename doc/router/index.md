# index.js 路由配置文档

## 概述

index.js是Vue Router路由配置文件，定义了应用的路由结构、导航守卫、动态路由等功能。

**文件位置**: `src/router/index.js`

## 路由配置

### 1. 基础路由配置
```javascript
import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useTabsStore } from '@/stores/tabs'
import { ElMessage } from 'element-plus'

// 静态路由
const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: {
      title: '用户登录',
      hideInMenu: true,
      hideInTabs: true,
      requiresAuth: false
    }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: {
      title: '页面不存在',
      hideInMenu: true,
      hideInTabs: true,
      requiresAuth: false
    }
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/Forbidden.vue'),
    meta: {
      title: '权限不足',
      hideInMenu: true,
      hideInTabs: true,
      requiresAuth: false
    }
  },
  {
    path: '/redirect/:path(.*)',
    name: 'Redirect',
    component: () => import('@/views/Redirect.vue'),
    meta: {
      hideInMenu: true,
      hideInTabs: true,
      requiresAuth: true
    }
  }
]

// 异步路由（需要权限验证）
const asyncRoutes = [
  {
    path: '/',
    name: 'Layout',
    component: () => import('@/components/Layout/LayoutContainer.vue'),
    redirect: '/home',
    meta: {
      title: '首页',
      requiresAuth: true
    },
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/Home.vue'),
        meta: {
          title: '首页',
          icon: 'House',
          affix: true,
          requiresAuth: true
        }
      }
    ]
  },
  {
    path: '/system',
    name: 'System',
    component: () => import('@/components/Layout/LayoutContainer.vue'),
    meta: {
      title: '系统管理',
      icon: 'Setting',
      requiresAuth: true,
      permissions: ['system:view']
    },
    children: [
      {
        path: 'department',
        name: 'Department',
        component: () => import('@/views/department/index.vue'),
        meta: {
          title: '部门管理',
          icon: 'OfficeBuilding',
          requiresAuth: true,
          permissions: ['department:view']
        }
      },
      {
        path: 'role',
        name: 'Role',
        component: () => import('@/views/role/index.vue'),
        meta: {
          title: '角色管理',
          icon: 'UserFilled',
          requiresAuth: true,
          permissions: ['role:view']
        }
      },
      {
        path: 'menu',
        name: 'Menu',
        component: () => import('@/views/menu/index.vue'),
        meta: {
          title: '菜单管理',
          icon: 'Menu',
          requiresAuth: true,
          permissions: ['menu:view']
        }
      }
    ]
  },
  {
    path: '/logs',
    name: 'Logs',
    component: () => import('@/components/Layout/LayoutContainer.vue'),
    meta: {
      title: '日志管理',
      icon: 'Document',
      requiresAuth: true,
      permissions: ['logs:view']
    },
    children: [
      {
        path: 'login',
        name: 'LoginLog',
        component: () => import('@/views/logs/login.vue'),
        meta: {
          title: '登录日志',
          icon: 'Key',
          requiresAuth: true,
          permissions: ['logs:login:view']
        }
      },
      {
        path: 'operation',
        name: 'OperationLog',
        component: () => import('@/views/logs/operation.vue'),
        meta: {
          title: '操作日志',
          icon: 'EditPen',
          requiresAuth: true,
          permissions: ['logs:operation:view']
        }
      }
    ]
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('@/components/Layout/LayoutContainer.vue'),
    meta: {
      title: '系统设置',
      icon: 'Tools',
      requiresAuth: true,
      permissions: ['settings:view']
    },
    children: [
      {
        path: 'notice',
        name: 'Notice',
        component: () => import('@/views/sys/notice.vue'),
        meta: {
          title: '公告管理',
          icon: 'Bell',
          requiresAuth: true,
          permissions: ['notice:view']
        }
      },
      {
        path: 'config',
        name: 'Config',
        component: () => import('@/views/sys/setting.vue'),
        meta: {
          title: '系统配置',
          icon: 'Setting',
          requiresAuth: true,
          permissions: ['config:view']
        }
      }
    ]
  },
  {
    path: '/tools',
    name: 'Tools',
    component: () => import('@/components/Layout/LayoutContainer.vue'),
    meta: {
      title: '系统工具',
      icon: 'Suitcase',
      requiresAuth: true,
      permissions: ['tools:view']
    },
    children: [
      {
        path: 'clear-cache',
        name: 'ClearCache',
        component: () => import('@/views/ClearCache.vue'),
        meta: {
          title: '清理缓存',
          icon: 'Delete',
          requiresAuth: true,
          permissions: ['tools:cache:clear']
        }
      }
    ]
  }
]

// 创建路由实例
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoutes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    } else {
      return { top: 0 }
    }
  }
})
```

## 导航守卫

### 1. 全局前置守卫
```javascript
// 全局前置守卫
router.beforeEach(async (to, from, next) => {
  // 显示加载进度条
  NProgress.start()
  
  const userStore = useUserStore()
  const hasToken = userStore.token
  
  // 设置页面标题
  document.title = getPageTitle(to.meta.title)
  
  if (hasToken) {
    if (to.path === '/login') {
      // 已登录用户访问登录页，重定向到首页
      next({ path: '/' })
      NProgress.done()
    } else {
      // 检查用户信息是否存在
      const hasUserInfo = userStore.userInfo && userStore.userInfo.id
      
      if (hasUserInfo) {
        // 检查路由权限
        if (await hasRoutePermission(to)) {
          next()
        } else {
          next({ path: '/403' })
          NProgress.done()
        }
      } else {
        try {
          // 获取用户信息和权限
          await userStore.getUserInfo()
          await userStore.getUserPermissions()
          
          // 生成动态路由
          const accessRoutes = await generateRoutes()
          
          // 添加动态路由
          accessRoutes.forEach(route => {
            router.addRoute(route)
          })
          
          // 重新导航到目标路由
          next({ ...to, replace: true })
        } catch (error) {
          console.error('获取用户信息失败:', error)
          
          // 清除token并重定向到登录页
          userStore.logout()
          next(`/login?redirect=${to.path}`)
          NProgress.done()
        }
      }
    }
  } else {
    // 未登录
    if (whiteList.includes(to.path)) {
      // 在免登录白名单中，直接进入
      next()
    } else {
      // 重定向到登录页
      next(`/login?redirect=${to.path}`)
      NProgress.done()
    }
  }
})

// 免登录白名单
const whiteList = ['/login', '/404', '/403']

// 获取页面标题
const getPageTitle = (pageTitle) => {
  const title = import.meta.env.VITE_APP_NAME || '管理系统'
  if (pageTitle) {
    return `${pageTitle} - ${title}`
  }
  return title
}
```

### 2. 权限验证
```javascript
// 检查路由权限
const hasRoutePermission = async (route) => {
  const userStore = useUserStore()
  
  // 不需要权限验证的路由
  if (!route.meta?.requiresAuth) {
    return true
  }
  
  // 超级管理员拥有所有权限
  if (userStore.isSuperAdmin) {
    return true
  }
  
  // 检查路由权限
  const routePermissions = route.meta?.permissions
  if (routePermissions && routePermissions.length > 0) {
    return userStore.hasPermission(routePermissions)
  }
  
  // 检查角色权限
  const routeRoles = route.meta?.roles
  if (routeRoles && routeRoles.length > 0) {
    return userStore.hasRole(routeRoles)
  }
  
  return true
}

// 生成动态路由
const generateRoutes = async () => {
  const userStore = useUserStore()
  
  // 过滤有权限的路由
  const accessRoutes = filterAsyncRoutes(asyncRoutes, userStore)
  
  // 添加404路由（必须在最后）
  accessRoutes.push({
    path: '/:pathMatch(.*)*',
    redirect: '/404',
    meta: { hideInMenu: true, hideInTabs: true }
  })
  
  return accessRoutes
}

// 过滤异步路由
const filterAsyncRoutes = (routes, userStore) => {
  const res = []
  
  routes.forEach(route => {
    const tmp = { ...route }
    
    if (hasPermission(tmp, userStore)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, userStore)
      }
      res.push(tmp)
    }
  })
  
  return res
}

// 检查单个路由权限
const hasPermission = (route, userStore) => {
  // 超级管理员拥有所有权限
  if (userStore.isSuperAdmin) {
    return true
  }
  
  // 检查权限
  if (route.meta?.permissions) {
    return userStore.hasPermission(route.meta.permissions)
  }
  
  // 检查角色
  if (route.meta?.roles) {
    return userStore.hasRole(route.meta.roles)
  }
  
  return true
}
```

### 3. 全局后置守卫
```javascript
// 全局后置守卫
router.afterEach((to, from) => {
  // 隐藏加载进度条
  NProgress.done()
  
  // 添加到标签页
  const tabsStore = useTabsStore()
  if (to.name && !to.meta?.hideInTabs) {
    tabsStore.addView(to)
  }
  
  // 记录页面访问
  recordPageVisit(to)
  
  // 埋点统计
  if (typeof gtag !== 'undefined') {
    gtag('config', 'GA_MEASUREMENT_ID', {
      page_path: to.path,
      page_title: to.meta?.title || to.name
    })
  }
})

// 记录页面访问
const recordPageVisit = (route) => {
  const visitData = {
    path: route.path,
    name: route.name,
    title: route.meta?.title,
    timestamp: Date.now(),
    userAgent: navigator.userAgent
  }
  
  // 发送访问统计
  // sendPageVisitStats(visitData)
}
```

### 4. 路由错误处理
```javascript
// 路由错误处理
router.onError((error) => {
  console.error('路由错误:', error)
  
  // 记录错误日志
  const errorInfo = {
    message: error.message,
    stack: error.stack,
    timestamp: Date.now(),
    url: window.location.href
  }
  
  // 发送错误报告
  // sendErrorReport(errorInfo)
  
  // 显示错误提示
  ElMessage.error('页面加载失败，请刷新重试')
})
```

## 动态路由

### 1. 路由懒加载
```javascript
// 路由懒加载配置
const lazyLoad = (view) => {
  return () => import(`@/views/${view}.vue`)
}

// 批量导入视图组件
const importViews = () => {
  const modules = import.meta.glob('@/views/**/*.vue')
  const views = {}
  
  Object.keys(modules).forEach(path => {
    const name = path.replace(/^.*\/([^/]+)\.vue$/, '$1')
    views[name] = modules[path]
  })
  
  return views
}

// 动态生成路由组件
const generateRouteComponent = (componentPath) => {
  if (componentPath.startsWith('Layout/')) {
    return () => import(`@/components/${componentPath}.vue`)
  } else {
    return () => import(`@/views/${componentPath}.vue`)
  }
}
```

### 2. 路由元信息
```javascript
// 路由元信息配置
const routeMetaConfig = {
  // 基础配置
  title: '',              // 页面标题
  icon: '',               // 菜单图标
  
  // 权限配置
  requiresAuth: true,     // 是否需要登录
  permissions: [],        // 需要的权限
  roles: [],              // 需要的角色
  
  // 显示配置
  hideInMenu: false,      // 是否在菜单中隐藏
  hideInTabs: false,      // 是否在标签页中隐藏
  hideInBreadcrumb: false, // 是否在面包屑中隐藏
  
  // 缓存配置
  noCache: false,         // 是否不缓存
  affix: false,           // 是否固定标签页
  
  // 其他配置
  activeMenu: '',         // 激活的菜单路径
  redirect: '',           // 重定向路径
  alwaysShow: false,      // 是否总是显示根菜单
  
  // 页面配置
  fullscreen: false,      // 是否全屏显示
  hiddenHeaderContent: false, // 是否隐藏头部内容
  
  // SEO配置
  keywords: '',           // 页面关键词
  description: ''         // 页面描述
}
```

### 3. 面包屑导航
```javascript
// 生成面包屑导航
const generateBreadcrumb = (route) => {
  const matched = route.matched.filter(item => item.meta && item.meta.title)
  const breadcrumbList = []
  
  matched.forEach(item => {
    if (!item.meta?.hideInBreadcrumb) {
      breadcrumbList.push({
        path: item.path,
        name: item.name,
        title: item.meta.title,
        icon: item.meta.icon
      })
    }
  })
  
  return breadcrumbList
}

// 面包屑导航组合函数
export const useBreadcrumb = () => {
  const route = useRoute()
  
  const breadcrumbList = computed(() => {
    return generateBreadcrumb(route)
  })
  
  return {
    breadcrumbList
  }
}
```

## 路由工具函数

### 1. 路由跳转
```javascript
// 路由跳转工具
export const routerPush = (path, query = {}) => {
  if (typeof path === 'string') {
    return router.push({ path, query })
  } else {
    return router.push(path)
  }
}

// 路由替换
export const routerReplace = (path, query = {}) => {
  if (typeof path === 'string') {
    return router.replace({ path, query })
  } else {
    return router.replace(path)
  }
}

// 路由返回
export const routerBack = () => {
  return router.back()
}

// 路由前进
export const routerForward = () => {
  return router.forward()
}

// 路由跳转到指定历史记录
export const routerGo = (delta) => {
  return router.go(delta)
}
```

### 2. 路由查询
```javascript
// 查找路由
export const findRoute = (name) => {
  return router.getRoutes().find(route => route.name === name)
}

// 检查路由是否存在
export const hasRoute = (name) => {
  return router.hasRoute(name)
}

// 获取所有路由
export const getAllRoutes = () => {
  return router.getRoutes()
}

// 获取当前路由
export const getCurrentRoute = () => {
  return router.currentRoute.value
}
```

### 3. 路由监听
```javascript
// 监听路由变化
export const watchRoute = (callback) => {
  return router.afterEach(callback)
}

// 监听路由错误
export const watchRouteError = (callback) => {
  return router.onError(callback)
}
```

## 使用示例

### 1. 基本路由跳转
```vue
<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

// 跳转到指定路由
const goToPage = (path) => {
  router.push(path)
}

// 带参数跳转
const goToDetail = (id) => {
  router.push({
    name: 'Detail',
    params: { id },
    query: { tab: 'info' }
  })
}
</script>
```

### 2. 权限路由使用
```vue
<script setup>
import { computed } from 'vue'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

// 检查页面权限
const hasPagePermission = computed(() => {
  return userStore.hasPermission(['user:view'])
})

// 检查按钮权限
const hasAddPermission = computed(() => {
  return userStore.hasPermission(['user:add'])
})
</script>

<template>
  <div v-if="hasPagePermission">
    <el-button v-if="hasAddPermission" @click="addUser">
      新增用户
    </el-button>
  </div>
</template>
```

### 3. 面包屑导航使用
```vue
<script setup>
import { useBreadcrumb } from '@/router'

const { breadcrumbList } = useBreadcrumb()
</script>

<template>
  <el-breadcrumb separator="/">
    <el-breadcrumb-item
      v-for="item in breadcrumbList"
      :key="item.path"
      :to="item.path"
    >
      <el-icon v-if="item.icon">
        <component :is="item.icon" />
      </el-icon>
      {{ item.title }}
    </el-breadcrumb-item>
  </el-breadcrumb>
</template>
```

## 注意事项

1. **权限控制**: 确保路由权限验证的安全性
2. **性能优化**: 合理使用路由懒加载
3. **用户体验**: 提供清晰的导航和错误处理
4. **SEO优化**: 设置合适的页面标题和元信息
5. **可维护性**: 保持路由结构的清晰和一致

## 相关文档

- [用户状态管理文档](../stores/user.md)
- [标签页状态管理文档](../stores/tabs.md)
- [动态路由工具文档](../utils/dynamicRoutes.md)

---

*最后更新时间：2025-09-19*
