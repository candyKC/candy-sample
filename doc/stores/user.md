# user.js 用户状态管理文档

## 概述

user.js是用户状态管理模块，使用Pinia管理用户信息、权限、角色等状态，提供用户认证和权限验证功能。

**文件位置**: `src/stores/user.js`

## 状态定义

### 1. 用户状态结构
```javascript
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useUserStore = defineStore('user', () => {
  // 用户基本信息
  const userInfo = ref({
    id: null,
    username: '',
    realname: '',
    email: '',
    mobile: '',
    avatar: '',
    gender: '',
    birthday: '',
    departmentId: null,
    departmentName: '',
    positionId: null,
    positionName: '',
    status: 1,
    lastLoginTime: '',
    createTime: ''
  })
  
  // 认证信息
  const token = ref('')
  const refreshToken = ref('')
  const tokenExpireTime = ref(null)
  
  // 权限信息
  const permissions = ref([])
  const roles = ref([])
  const menus = ref([])
  const buttonPermissions = ref([])
  const dataPermissions = ref({})
  
  // 用户偏好设置
  const preferences = ref({
    theme: 'default',
    language: 'zh-CN',
    fontSize: 'medium',
    layout: 'admin',
    sidebarCollapse: false
  })
  
  // 部门树信息
  const departmentTree = ref([])
  
  // 登录状态
  const isLoggedIn = computed(() => !!token.value)
  const isSuperAdmin = computed(() => roles.value.some(role => role.code === 'SUPER_ADMIN'))
  
  return {
    // 状态
    userInfo,
    token,
    refreshToken,
    tokenExpireTime,
    permissions,
    roles,
    menus,
    buttonPermissions,
    dataPermissions,
    preferences,
    departmentTree,
    
    // 计算属性
    isLoggedIn,
    isSuperAdmin
  }
})
```

## 核心方法

### 1. 用户登录
```javascript
// 用户登录
const login = async (loginData) => {
  try {
    const result = await loginApi(loginData)
    if (result.status) {
      // 保存认证信息
      token.value = result.data.token
      refreshToken.value = result.data.refreshToken
      tokenExpireTime.value = result.data.expireTime
      
      // 保存用户信息
      userInfo.value = result.data.employeeInfo
      
      // 保存到本地存储
      localStorage.setItem('token', token.value)
      localStorage.setItem('refreshToken', refreshToken.value)
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      
      // 获取用户权限
      await getUserPermissions()
      
      return result
    }
    throw new Error(result.msg || '登录失败')
  } catch (error) {
    console.error('登录失败:', error)
    throw error
  }
}

// 用户退出
const logout = async () => {
  try {
    // 调用退出接口
    await logoutApi()
  } catch (error) {
    console.error('退出登录失败:', error)
  } finally {
    // 清理状态
    clearUserData()
    
    // 跳转到登录页
    router.push('/login')
  }
}

// 清理用户数据
const clearUserData = () => {
  // 清理状态
  userInfo.value = {}
  token.value = ''
  refreshToken.value = ''
  tokenExpireTime.value = null
  permissions.value = []
  roles.value = []
  menus.value = []
  buttonPermissions.value = []
  dataPermissions.value = {}
  departmentTree.value = []
  
  // 清理本地存储
  localStorage.removeItem('token')
  localStorage.removeItem('refreshToken')
  localStorage.removeItem('userInfo')
  localStorage.removeItem('permissions')
  localStorage.removeItem('roles')
  localStorage.removeItem('menus')
}
```

### 2. 权限管理
```javascript
// 获取用户权限
const getUserPermissions = async () => {
  try {
    const result = await getUserPermissionsApi()
    if (result.status) {
      permissions.value = result.data.permissions || []
      roles.value = result.data.roles || []
      menus.value = result.data.menus || []
      buttonPermissions.value = result.data.buttonPermissions || []
      dataPermissions.value = result.data.dataPermissions || {}
      departmentTree.value = result.data.departmentTree || []
      
      // 缓存权限信息
      localStorage.setItem('permissions', JSON.stringify(permissions.value))
      localStorage.setItem('roles', JSON.stringify(roles.value))
      localStorage.setItem('menus', JSON.stringify(menus.value))
      
      return result.data
    }
    throw new Error(result.msg || '获取权限失败')
  } catch (error) {
    console.error('获取用户权限失败:', error)
    throw error
  }
}

// 检查权限
const hasPermission = (permission) => {
  if (!permission) return true
  if (isSuperAdmin.value) return true
  
  if (typeof permission === 'string') {
    return permissions.value.includes(permission)
  }
  
  if (Array.isArray(permission)) {
    return permission.some(p => permissions.value.includes(p))
  }
  
  return false
}

// 检查角色
const hasRole = (role) => {
  if (!role) return true
  if (isSuperAdmin.value) return true
  
  if (typeof role === 'string') {
    return roles.value.some(r => r.code === role)
  }
  
  if (Array.isArray(role)) {
    return role.some(r => roles.value.some(ur => ur.code === r))
  }
  
  return false
}

// 检查按钮权限
const hasButtonPermission = (buttonCode, menuPath = null) => {
  if (!buttonCode) return false
  if (isSuperAdmin.value) return true
  
  if (menuPath) {
    return buttonPermissions.value.some(bp => 
      bp.code === buttonCode && bp.menuPath === menuPath
    )
  } else {
    return buttonPermissions.value.some(bp => bp.code === buttonCode)
  }
}

// 检查数据权限
const hasDataPermission = (resource, action, data = null) => {
  if (!resource || !action) return false
  if (isSuperAdmin.value) return true
  
  const resourcePermissions = dataPermissions.value[resource]
  if (!resourcePermissions) return false
  
  const actionPermission = resourcePermissions[action]
  if (!actionPermission) return false
  
  // 如果没有数据对象，只检查基础权限
  if (!data) return true
  
  // 根据数据权限范围检查
  switch (actionPermission.scope) {
    case 'all':
      return true
    case 'dept':
      return data.departmentId === userInfo.value.departmentId
    case 'self':
      return data.createBy === userInfo.value.id || data.userId === userInfo.value.id
    case 'custom':
      return checkCustomDataPermission(data, actionPermission.rules)
    default:
      return false
  }
}
```

### 3. 用户信息管理
```javascript
// 获取用户信息
const getUserInfo = async () => {
  try {
    const result = await getUserInfoApi()
    if (result.status) {
      userInfo.value = result.data
      
      // 更新本地存储
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      
      return result.data
    }
    throw new Error(result.msg || '获取用户信息失败')
  } catch (error) {
    console.error('获取用户信息失败:', error)
    throw error
  }
}

// 更新用户信息
const updateUserInfo = async (data) => {
  try {
    const result = await updateUserInfoApi(data)
    if (result.status) {
      // 更新本地状态
      Object.assign(userInfo.value, data)
      
      // 更新本地存储
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      
      return result
    }
    throw new Error(result.msg || '更新用户信息失败')
  } catch (error) {
    console.error('更新用户信息失败:', error)
    throw error
  }
}

// 修改密码
const changePassword = async (passwordData) => {
  try {
    const result = await changePasswordApi(passwordData)
    if (result.status) {
      ElMessage.success('密码修改成功，请重新登录')
      
      // 清理登录状态
      await logout()
      
      return result
    }
    throw new Error(result.msg || '密码修改失败')
  } catch (error) {
    console.error('密码修改失败:', error)
    throw error
  }
}

// 上传头像
const uploadAvatar = async (file) => {
  try {
    const result = await uploadAvatarApi(file)
    if (result.status) {
      userInfo.value.avatar = result.data.url
      
      // 更新本地存储
      localStorage.setItem('userInfo', JSON.stringify(userInfo.value))
      
      return result
    }
    throw new Error(result.msg || '头像上传失败')
  } catch (error) {
    console.error('头像上传失败:', error)
    throw error
  }
}
```

### 4. 用户偏好设置
```javascript
// 获取用户偏好设置
const getUserPreferences = async () => {
  try {
    const result = await getUserPreferencesApi()
    if (result.status) {
      preferences.value = { ...preferences.value, ...result.data }
      
      // 应用偏好设置
      applyPreferences(preferences.value)
      
      return result.data
    }
  } catch (error) {
    console.error('获取用户偏好设置失败:', error)
  }
}

// 保存用户偏好设置
const saveUserPreferences = async (newPreferences) => {
  try {
    const result = await saveUserPreferencesApi(newPreferences)
    if (result.status) {
      preferences.value = { ...preferences.value, ...newPreferences }
      
      // 应用偏好设置
      applyPreferences(preferences.value)
      
      return result
    }
    throw new Error(result.msg || '保存偏好设置失败')
  } catch (error) {
    console.error('保存用户偏好设置失败:', error)
    throw error
  }
}

// 应用偏好设置
const applyPreferences = (prefs) => {
  // 应用主题
  if (prefs.theme) {
    document.documentElement.setAttribute('data-theme', prefs.theme)
  }
  
  // 应用字体大小
  if (prefs.fontSize) {
    document.documentElement.setAttribute('data-font-size', prefs.fontSize)
  }
  
  // 应用语言
  if (prefs.language) {
    // 设置i18n语言
    // i18n.global.locale = prefs.language
  }
}
```

### 5. Token管理
```javascript
// 刷新Token
const refreshAccessToken = async () => {
  try {
    const result = await refreshTokenApi(refreshToken.value)
    if (result.status) {
      token.value = result.data.token
      tokenExpireTime.value = result.data.expireTime
      
      // 更新本地存储
      localStorage.setItem('token', token.value)
      
      return result.data.token
    }
    throw new Error(result.msg || 'Token刷新失败')
  } catch (error) {
    console.error('Token刷新失败:', error)
    
    // Token刷新失败，清理登录状态
    clearUserData()
    router.push('/login')
    
    throw error
  }
}

// 检查Token是否过期
const isTokenExpired = () => {
  if (!tokenExpireTime.value) return false
  return Date.now() > tokenExpireTime.value
}

// 自动刷新Token
const autoRefreshToken = () => {
  if (!refreshToken.value) return
  
  // 在Token过期前5分钟自动刷新
  const refreshTime = tokenExpireTime.value - 5 * 60 * 1000
  const now = Date.now()
  
  if (now >= refreshTime) {
    refreshAccessToken()
  } else {
    // 设置定时器
    setTimeout(() => {
      refreshAccessToken()
    }, refreshTime - now)
  }
}
```

### 6. 状态持久化
```javascript
// 从本地存储恢复状态
const restoreFromStorage = () => {
  try {
    // 恢复Token
    const savedToken = localStorage.getItem('token')
    if (savedToken) {
      token.value = savedToken
    }
    
    const savedRefreshToken = localStorage.getItem('refreshToken')
    if (savedRefreshToken) {
      refreshToken.value = savedRefreshToken
    }
    
    // 恢复用户信息
    const savedUserInfo = localStorage.getItem('userInfo')
    if (savedUserInfo) {
      userInfo.value = JSON.parse(savedUserInfo)
    }
    
    // 恢复权限信息
    const savedPermissions = localStorage.getItem('permissions')
    if (savedPermissions) {
      permissions.value = JSON.parse(savedPermissions)
    }
    
    const savedRoles = localStorage.getItem('roles')
    if (savedRoles) {
      roles.value = JSON.parse(savedRoles)
    }
    
    const savedMenus = localStorage.getItem('menus')
    if (savedMenus) {
      menus.value = JSON.parse(savedMenus)
    }
    
    // 如果有Token但没有用户信息，重新获取
    if (token.value && !userInfo.value.id) {
      getUserInfo()
      getUserPermissions()
    }
    
  } catch (error) {
    console.error('恢复用户状态失败:', error)
    clearUserData()
  }
}

// 清理过期数据
const cleanExpiredData = () => {
  if (isTokenExpired()) {
    clearUserData()
  }
}
```

## 组合式API

### 1. useUser组合函数
```javascript
// 用户相关的组合式API
export const useUser = () => {
  const userStore = useUserStore()
  
  return {
    // 状态
    userInfo: computed(() => userStore.userInfo),
    isLoggedIn: computed(() => userStore.isLoggedIn),
    isSuperAdmin: computed(() => userStore.isSuperAdmin),
    permissions: computed(() => userStore.permissions),
    roles: computed(() => userStore.roles),
    
    // 方法
    login: userStore.login,
    logout: userStore.logout,
    getUserInfo: userStore.getUserInfo,
    updateUserInfo: userStore.updateUserInfo,
    changePassword: userStore.changePassword,
    uploadAvatar: userStore.uploadAvatar,
    
    // 权限检查
    hasPermission: userStore.hasPermission,
    hasRole: userStore.hasRole,
    hasButtonPermission: userStore.hasButtonPermission,
    hasDataPermission: userStore.hasDataPermission
  }
}
```

### 2. useAuth组合函数
```javascript
// 认证相关的组合式API
export const useAuth = () => {
  const userStore = useUserStore()
  const router = useRouter()
  
  const checkAuth = () => {
    if (!userStore.isLoggedIn) {
      router.push('/login')
      return false
    }
    return true
  }
  
  const requireAuth = (callback) => {
    if (checkAuth()) {
      callback()
    }
  }
  
  const requirePermission = (permission, callback) => {
    if (checkAuth() && userStore.hasPermission(permission)) {
      callback()
    } else {
      ElMessage.error('权限不足')
    }
  }
  
  return {
    checkAuth,
    requireAuth,
    requirePermission,
    isLoggedIn: computed(() => userStore.isLoggedIn),
    userInfo: computed(() => userStore.userInfo)
  }
}
```

## 错误处理

### 1. 认证错误处理
```javascript
// 处理认证错误
const handleAuthError = (error) => {
  if (error.code === 401) {
    // Token过期或无效
    ElMessage.error('登录已过期，请重新登录')
    clearUserData()
    router.push('/login')
  } else if (error.code === 403) {
    // 权限不足
    ElMessage.error('权限不足，无法访问')
  } else {
    // 其他错误
    ElMessage.error(error.message || '认证失败')
  }
}
```

### 2. 网络错误处理
```javascript
// 处理网络错误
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

## 使用示例

### 1. 在组件中使用
```vue
<template>
  <div>
    <div v-if="isLoggedIn">
      <h1>欢迎，{{ userInfo.realname }}</h1>
      <el-button v-if="hasPermission('user:add')" @click="addUser">
        新增用户
      </el-button>
    </div>
    <div v-else>
      <el-button @click="goLogin">去登录</el-button>
    </div>
  </div>
</template>

<script setup>
import { useUser } from '@/stores/user'

const {
  userInfo,
  isLoggedIn,
  hasPermission,
  login,
  logout
} = useUser()

const addUser = () => {
  if (hasPermission('user:add')) {
    // 执行新增用户操作
  }
}

const goLogin = () => {
  router.push('/login')
}
</script>
```

### 2. 在路由守卫中使用
```javascript
import { useUserStore } from '@/stores/user'

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  
  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next('/login')
  } else if (to.meta.permissions && !userStore.hasPermission(to.meta.permissions)) {
    next('/403')
  } else {
    next()
  }
})
```

## 测试用例

### 1. 状态测试
```javascript
import { setActivePinia, createPinia } from 'pinia'
import { useUserStore } from '@/stores/user'

describe('用户状态管理', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })
  
  test('初始状态', () => {
    const userStore = useUserStore()
    expect(userStore.isLoggedIn).toBe(false)
    expect(userStore.userInfo).toEqual({})
  })
  
  test('登录成功', async () => {
    const userStore = useUserStore()
    const loginData = {
      username: 'admin',
      password: '123456'
    }
    
    await userStore.login(loginData)
    expect(userStore.isLoggedIn).toBe(true)
  })
})
```

### 2. 权限测试
```javascript
describe('权限检查', () => {
  test('权限检查', () => {
    const userStore = useUserStore()
    userStore.permissions = ['user:add', 'user:edit']
    
    expect(userStore.hasPermission('user:add')).toBe(true)
    expect(userStore.hasPermission('user:delete')).toBe(false)
    expect(userStore.hasPermission(['user:add', 'user:edit'])).toBe(true)
  })
})
```

## 注意事项

1. **安全性**: 敏感信息不要存储在前端状态中
2. **性能**: 合理使用计算属性，避免不必要的计算
3. **持久化**: 重要状态需要持久化到本地存储
4. **错误处理**: 完善的错误处理机制
5. **Token管理**: 自动刷新Token，处理过期情况

## 相关文档

- [认证API文档](../api/auth.md)
- [权限验证工具文档](../common/isAuth.md)
- [路由配置文档](../router/index.md)

---

*最后更新时间：2025-09-19*
