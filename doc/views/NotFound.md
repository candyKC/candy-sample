# NotFound.vue 404错误页面文档

## 概述

NotFound.vue是404错误页面组件，当用户访问不存在的页面时显示，提供友好的错误提示和导航选项。

**文件位置**: `src/views/NotFound.vue`

## 页面功能

### 1. 错误提示
- 显示404错误信息
- 提供友好的错误说明
- 显示访问的错误路径
- 提供返回首页按钮
- 自动倒计时跳转

### 2. 页面结构
```vue
<template>
  <div class="not-found-container">
    <!-- 错误图标和信息 -->
    <div class="error-content">
      <div class="error-image">
        <img src="/images/404.svg" alt="404" />
      </div>
      
      <div class="error-info">
        <h1 class="error-code">404</h1>
        <h2 class="error-title">页面不存在</h2>
        <p class="error-description">
          抱歉，您访问的页面不存在或已被删除
        </p>
        
        <!-- 错误路径 -->
        <div class="error-path" v-if="errorPath">
          <span class="path-label">访问路径：</span>
          <code class="path-value">{{ errorPath }}</code>
        </div>
        
        <!-- 可能的原因 -->
        <div class="error-reasons">
          <h3>可能的原因：</h3>
          <ul>
            <li>页面地址输入错误</li>
            <li>页面已被移动或删除</li>
            <li>您没有访问该页面的权限</li>
            <li>服务器配置问题</li>
          </ul>
        </div>
        
        <!-- 操作按钮 -->
        <div class="error-actions">
          <el-button type="primary" @click="goHome">
            <el-icon><House /></el-icon>
            返回首页
          </el-button>
          
          <el-button @click="goBack">
            <el-icon><Back /></el-icon>
            返回上页
          </el-button>
          
          <el-button @click="refresh">
            <el-icon><Refresh /></el-icon>
            刷新页面
          </el-button>
          
          <el-button @click="reportError">
            <el-icon><Warning /></el-icon>
            报告问题
          </el-button>
        </div>
        
        <!-- 自动跳转倒计时 -->
        <div class="auto-redirect" v-if="showCountdown">
          <p>
            {{ countdown }} 秒后自动跳转到首页
            <el-button type="text" @click="cancelRedirect">取消</el-button>
          </p>
          <el-progress 
            :percentage="progressPercentage" 
            :show-text="false"
            :stroke-width="4"
          />
        </div>
      </div>
    </div>
    
    <!-- 推荐页面 -->
    <div class="recommended-pages" v-if="recommendedPages.length > 0">
      <h3>您可能想访问：</h3>
      <div class="page-grid">
        <div 
          v-for="page in recommendedPages" 
          :key="page.path"
          class="page-card"
          @click="goToPage(page.path)"
        >
          <div class="page-icon">
            <el-icon>
              <component :is="page.icon" />
            </el-icon>
          </div>
          <div class="page-info">
            <h4>{{ page.title }}</h4>
            <p>{{ page.description }}</p>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 搜索建议 -->
    <div class="search-suggestion">
      <h3>或者搜索您需要的内容：</h3>
      <el-input
        v-model="searchKeyword"
        placeholder="搜索页面、功能..."
        size="large"
        @keyup.enter="handleSearch"
      >
        <template #append>
          <el-button @click="handleSearch">
            <el-icon><Search /></el-icon>
          </el-button>
        </template>
      </el-input>
      
      <!-- 搜索结果 -->
      <div class="search-results" v-if="searchResults.length > 0">
        <h4>搜索结果：</h4>
        <ul>
          <li 
            v-for="result in searchResults" 
            :key="result.path"
            @click="goToPage(result.path)"
          >
            <el-icon>
              <component :is="result.icon" />
            </el-icon>
            <span>{{ result.title }}</span>
            <small>{{ result.path }}</small>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { ElMessage } from 'element-plus'
import {
  House,
  Back,
  Refresh,
  Warning,
  Search
} from '@element-plus/icons-vue'

// 路由和状态管理
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

// 响应式数据
const searchKeyword = ref('')
const searchResults = ref([])
const countdown = ref(10)
const showCountdown = ref(true)
const countdownTimer = ref(null)

// 错误路径
const errorPath = computed(() => route.fullPath)

// 倒计时进度百分比
const progressPercentage = computed(() => {
  return ((10 - countdown.value) / 10) * 100
})

// 推荐页面
const recommendedPages = ref([
  {
    path: '/',
    title: '首页',
    description: '系统首页和概览',
    icon: 'House'
  },
  {
    path: '/system/department',
    title: '部门管理',
    description: '管理组织架构',
    icon: 'OfficeBuilding'
  },
  {
    path: '/system/role',
    title: '角色管理',
    description: '配置用户角色',
    icon: 'UserFilled'
  },
  {
    path: '/logs/login',
    title: '登录日志',
    description: '查看登录记录',
    icon: 'Key'
  }
])
</script>
```

## 页面功能实现

### 1. 导航操作
```javascript
// 返回首页
const goHome = () => {
  router.push('/')
}

// 返回上一页
const goBack = () => {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}

// 刷新页面
const refresh = () => {
  window.location.reload()
}

// 跳转到指定页面
const goToPage = (path) => {
  // 检查用户是否有权限访问该页面
  if (hasPagePermission(path)) {
    router.push(path)
  } else {
    ElMessage.warning('您没有访问该页面的权限')
  }
}

// 检查页面权限
const hasPagePermission = (path) => {
  // 根据路径查找对应的路由配置
  const route = router.getRoutes().find(r => r.path === path)
  if (!route || !route.meta?.permissions) {
    return true
  }
  
  return userStore.hasPermission(route.meta.permissions)
}
```

### 2. 自动跳转倒计时
```javascript
// 开始倒计时
const startCountdown = () => {
  countdownTimer.value = setInterval(() => {
    countdown.value--
    
    if (countdown.value <= 0) {
      clearInterval(countdownTimer.value)
      goHome()
    }
  }, 1000)
}

// 取消自动跳转
const cancelRedirect = () => {
  showCountdown.value = false
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
    countdownTimer.value = null
  }
}

// 组件挂载时开始倒计时
onMounted(() => {
  // 延迟3秒开始倒计时，给用户时间阅读信息
  setTimeout(() => {
    if (showCountdown.value) {
      startCountdown()
    }
  }, 3000)
})

// 组件卸载时清理定时器
onUnmounted(() => {
  if (countdownTimer.value) {
    clearInterval(countdownTimer.value)
  }
})
```

### 3. 搜索功能
```javascript
// 处理搜索
const handleSearch = () => {
  if (!searchKeyword.value.trim()) {
    ElMessage.warning('请输入搜索关键词')
    return
  }
  
  // 搜索路由
  searchResults.value = searchRoutes(searchKeyword.value)
  
  if (searchResults.value.length === 0) {
    ElMessage.info('未找到相关页面')
  }
}

// 搜索路由
const searchRoutes = (keyword) => {
  const routes = router.getRoutes()
  const results = []
  
  routes.forEach(route => {
    if (route.meta?.hideInMenu || !route.meta?.title) {
      return
    }
    
    const title = route.meta.title.toLowerCase()
    const path = route.path.toLowerCase()
    const searchKey = keyword.toLowerCase()
    
    if (title.includes(searchKey) || path.includes(searchKey)) {
      // 检查权限
      if (hasPagePermission(route.path)) {
        results.push({
          path: route.path,
          title: route.meta.title,
          icon: route.meta.icon || 'Document'
        })
      }
    }
  })
  
  return results.slice(0, 10) // 限制结果数量
}
```

### 4. 错误报告
```javascript
// 报告错误
const reportError = () => {
  ElMessageBox.prompt('请描述您遇到的问题', '问题反馈', {
    confirmButtonText: '提交',
    cancelButtonText: '取消',
    inputType: 'textarea',
    inputPlaceholder: '请详细描述问题...'
  }).then(({ value }) => {
    if (value) {
      submitErrorReport(value)
    }
  }).catch(() => {
    // 用户取消
  })
}

// 提交错误报告
const submitErrorReport = async (description) => {
  try {
    const errorReport = {
      type: '404错误',
      path: errorPath.value,
      description,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString(),
      userId: userStore.userInfo?.id
    }
    
    // 发送错误报告到服务器
    // await submitErrorReportApi(errorReport)
    
    ElMessage.success('问题反馈已提交，感谢您的反馈！')
  } catch (error) {
    console.error('提交错误报告失败:', error)
    ElMessage.error('提交失败，请稍后重试')
  }
}
```

### 5. 页面统计
```javascript
// 记录404错误
const record404Error = () => {
  const errorInfo = {
    path: errorPath.value,
    referrer: document.referrer,
    userAgent: navigator.userAgent,
    timestamp: Date.now(),
    userId: userStore.userInfo?.id
  }
  
  // 发送统计信息
  // send404Stats(errorInfo)
}

// 组件挂载时记录错误
onMounted(() => {
  record404Error()
})
```

## 样式定义

### 1. 基础样式
```css
.not-found-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}

.error-content {
  text-align: center;
  max-width: 600px;
  margin-bottom: 60px;
}

.error-image {
  margin-bottom: 30px;
  
  img {
    width: 300px;
    height: 200px;
    object-fit: contain;
  }
}

.error-code {
  font-size: 120px;
  font-weight: bold;
  color: #409EFF;
  margin: 0;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1);
}

.error-title {
  font-size: 32px;
  color: #333;
  margin: 20px 0 10px 0;
}

.error-description {
  font-size: 16px;
  color: #666;
  margin-bottom: 30px;
  line-height: 1.6;
}
```

### 2. 错误路径样式
```css
.error-path {
  background: #f8f9fa;
  border: 1px solid #e9ecef;
  border-radius: 6px;
  padding: 15px;
  margin: 20px 0;
  text-align: left;
}

.path-label {
  font-weight: 500;
  color: #495057;
}

.path-value {
  background: #e9ecef;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: 'Courier New', monospace;
  color: #e83e8c;
  word-break: break-all;
}
```

### 3. 错误原因样式
```css
.error-reasons {
  text-align: left;
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 6px;
  padding: 20px;
  margin: 20px 0;
  
  h3 {
    margin: 0 0 15px 0;
    color: #856404;
    font-size: 16px;
  }
  
  ul {
    margin: 0;
    padding-left: 20px;
    
    li {
      color: #856404;
      margin-bottom: 8px;
      line-height: 1.5;
    }
  }
}
```

### 4. 操作按钮样式
```css
.error-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  flex-wrap: wrap;
  margin: 30px 0;
  
  .el-button {
    min-width: 120px;
  }
}

@media (max-width: 768px) {
  .error-actions {
    flex-direction: column;
    align-items: center;
    
    .el-button {
      width: 200px;
    }
  }
}
```

### 5. 自动跳转样式
```css
.auto-redirect {
  background: #d1ecf1;
  border: 1px solid #bee5eb;
  border-radius: 6px;
  padding: 20px;
  margin-top: 30px;
  
  p {
    margin: 0 0 15px 0;
    color: #0c5460;
    font-size: 14px;
  }
  
  .el-button--text {
    color: #007bff;
    padding: 0;
    margin-left: 8px;
  }
}
```

### 6. 推荐页面样式
```css
.recommended-pages {
  max-width: 800px;
  margin-bottom: 40px;
  
  h3 {
    text-align: center;
    color: #333;
    margin-bottom: 30px;
  }
}

.page-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.page-card {
  background: white;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  }
}

.page-icon {
  text-align: center;
  margin-bottom: 15px;
  
  .el-icon {
    font-size: 32px;
    color: #409EFF;
  }
}

.page-info {
  text-align: center;
  
  h4 {
    margin: 0 0 8px 0;
    color: #333;
    font-size: 16px;
  }
  
  p {
    margin: 0;
    color: #666;
    font-size: 14px;
    line-height: 1.4;
  }
}
```

### 7. 搜索建议样式
```css
.search-suggestion {
  max-width: 500px;
  
  h3 {
    text-align: center;
    color: #333;
    margin-bottom: 20px;
  }
}

.search-results {
  margin-top: 20px;
  
  h4 {
    color: #333;
    margin-bottom: 15px;
  }
  
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
    background: white;
    border-radius: 6px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  }
  
  li {
    display: flex;
    align-items: center;
    padding: 12px 16px;
    border-bottom: 1px solid #f0f0f0;
    cursor: pointer;
    transition: background-color 0.2s ease;
    
    &:hover {
      background: #f8f9fa;
    }
    
    &:last-child {
      border-bottom: none;
    }
    
    .el-icon {
      margin-right: 12px;
      color: #409EFF;
    }
    
    span {
      flex: 1;
      color: #333;
    }
    
    small {
      color: #999;
      font-size: 12px;
    }
  }
}
```

## 响应式设计

### 1. 移动端适配
```css
@media (max-width: 768px) {
  .not-found-container {
    padding: 20px 15px;
  }
  
  .error-image img {
    width: 200px;
    height: 133px;
  }
  
  .error-code {
    font-size: 80px;
  }
  
  .error-title {
    font-size: 24px;
  }
  
  .page-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .error-code {
    font-size: 60px;
  }
  
  .error-title {
    font-size: 20px;
  }
  
  .error-description {
    font-size: 14px;
  }
}
```

## 使用示例

### 1. 路由配置
```javascript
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
}

// 捕获所有未匹配的路由
{
  path: '/:pathMatch(.*)*',
  redirect: '/404'
}
```

### 2. 自定义404页面
```vue
<script setup>
// 自定义推荐页面
const customRecommendedPages = [
  {
    path: '/dashboard',
    title: '仪表盘',
    description: '数据概览',
    icon: 'DataBoard'
  }
]
</script>
```

## 注意事项

1. **用户体验**: 提供友好的错误提示和导航选项
2. **SEO优化**: 设置正确的HTTP状态码
3. **错误统计**: 记录404错误用于分析
4. **权限检查**: 推荐页面需要检查用户权限
5. **响应式**: 适配不同设备的显示效果

## 相关文档

- [路由配置文档](../router/index.md)
- [用户状态管理文档](../stores/user.md)
- [403权限不足页面文档](./Forbidden.md)

---

*最后更新时间：2025-09-19*
