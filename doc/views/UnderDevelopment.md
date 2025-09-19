# UnderDevelopment.vue 开发中页面文档

## 概述

UnderDevelopment.vue是开发中页面组件，用于显示正在开发或维护中的功能页面，提供友好的用户提示和预期完成时间。

**文件位置**: `src/views/UnderDevelopment.vue`

## 页面功能

### 1. 开发状态展示
- 开发进度显示
- 预期完成时间
- 功能特性预览
- 开发团队信息
- 用户反馈收集
- 邮件通知订阅

### 2. 页面结构
```vue
<template>
  <div class="under-development-container">
    <!-- 主要内容区域 -->
    <div class="development-content">
      <div class="development-icon">
        <el-icon class="main-icon">
          <Tools />
        </el-icon>
      </div>
      
      <div class="development-info">
        <h1>功能开发中</h1>
        <p class="subtitle">我们正在努力开发这个功能，敬请期待！</p>
        
        <!-- 进度信息 -->
        <div class="progress-section">
          <div class="progress-header">
            <span class="progress-label">开发进度</span>
            <span class="progress-percentage">{{ developmentProgress }}%</span>
          </div>
          <el-progress
            :percentage="developmentProgress"
            :stroke-width="8"
            :show-text="false"
            color="#409EFF"
          />
        </div>
        
        <!-- 预期完成时间 -->
        <div class="completion-info">
          <el-icon class="time-icon"><Clock /></el-icon>
          <span>预计完成时间：{{ expectedCompletionDate }}</span>
        </div>
        
        <!-- 功能特性预览 -->
        <div class="features-preview" v-if="features.length > 0">
          <h3>即将推出的功能</h3>
          <ul class="features-list">
            <li v-for="feature in features" :key="feature.id" class="feature-item">
              <el-icon class="feature-icon"><Check /></el-icon>
              <span>{{ feature.name }}</span>
              <el-tag v-if="feature.status === 'completed'" type="success" size="small">已完成</el-tag>
              <el-tag v-else-if="feature.status === 'in-progress'" type="warning" size="small">开发中</el-tag>
              <el-tag v-else type="info" size="small">计划中</el-tag>
            </li>
          </ul>
        </div>
        
        <!-- 开发团队信息 -->
        <div class="team-info">
          <h3>开发团队</h3>
          <div class="team-members">
            <div v-for="member in teamMembers" :key="member.id" class="team-member">
              <el-avatar :size="40" :src="member.avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <div class="member-info">
                <div class="member-name">{{ member.name }}</div>
                <div class="member-role">{{ member.role }}</div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 用户反馈 -->
        <div class="feedback-section">
          <h3>有什么建议吗？</h3>
          <p>您的反馈对我们很重要，请告诉我们您希望看到的功能。</p>
          
          <el-form :model="feedbackForm" ref="feedbackFormRef" :rules="feedbackRules">
            <el-form-item prop="content">
              <el-input
                v-model="feedbackForm.content"
                type="textarea"
                :rows="4"
                placeholder="请输入您的建议或反馈..."
                maxlength="500"
                show-word-limit
              />
            </el-form-item>
            
            <el-form-item prop="contact">
              <el-input
                v-model="feedbackForm.contact"
                placeholder="您的邮箱或联系方式（可选）"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="primary" @click="submitFeedback" :loading="submittingFeedback">
                <el-icon><Message /></el-icon>
                提交反馈
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 邮件通知订阅 -->
        <div class="notification-section">
          <h3>获取更新通知</h3>
          <p>订阅邮件通知，第一时间了解功能上线信息。</p>
          
          <el-form :model="subscribeForm" ref="subscribeFormRef" :rules="subscribeRules" inline>
            <el-form-item prop="email">
              <el-input
                v-model="subscribeForm.email"
                placeholder="请输入您的邮箱地址"
                style="width: 250px;"
              />
            </el-form-item>
            
            <el-form-item>
              <el-button type="success" @click="subscribeNotification" :loading="subscribing">
                <el-icon><Bell /></el-icon>
                订阅通知
              </el-button>
            </el-form-item>
          </el-form>
        </div>
        
        <!-- 操作按钮 -->
        <div class="action-buttons">
          <el-button @click="goBack">
            <el-icon><ArrowLeft /></el-icon>
            返回上一页
          </el-button>
          
          <el-button type="primary" @click="goHome">
            <el-icon><HomeFilled /></el-icon>
            返回首页
          </el-button>
          
          <el-button type="info" @click="refreshPage">
            <el-icon><Refresh /></el-icon>
            刷新页面
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 侧边栏信息 -->
    <div class="sidebar-info">
      <el-card class="info-card">
        <template #header>
          <div class="card-header">
            <el-icon><InfoFilled /></el-icon>
            <span>开发信息</span>
          </div>
        </template>
        
        <div class="info-content">
          <div class="info-item">
            <span class="label">功能名称：</span>
            <span class="value">{{ featureName }}</span>
          </div>
          
          <div class="info-item">
            <span class="label">开发状态：</span>
            <el-tag :type="getStatusType(developmentStatus)">
              {{ getStatusLabel(developmentStatus) }}
            </el-tag>
          </div>
          
          <div class="info-item">
            <span class="label">开始时间：</span>
            <span class="value">{{ formatDate(startDate) }}</span>
          </div>
          
          <div class="info-item">
            <span class="label">预计完成：</span>
            <span class="value">{{ formatDate(expectedCompletionDate) }}</span>
          </div>
          
          <div class="info-item">
            <span class="label">优先级：</span>
            <el-tag :type="getPriorityType(priority)">
              {{ getPriorityLabel(priority) }}
            </el-tag>
          </div>
          
          <div class="info-item">
            <span class="label">版本：</span>
            <span class="value">{{ targetVersion }}</span>
          </div>
        </div>
      </el-card>
      
      <el-card class="changelog-card">
        <template #header>
          <div class="card-header">
            <el-icon><Document /></el-icon>
            <span>更新日志</span>
          </div>
        </template>
        
        <div class="changelog-content">
          <div v-for="log in changelog" :key="log.id" class="changelog-item">
            <div class="log-date">{{ formatDate(log.date) }}</div>
            <div class="log-content">{{ log.content }}</div>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  submitFeedback as submitFeedbackApi,
  subscribeNotification as subscribeNotificationApi,
  getDevelopmentInfo
} from '@/api/development'
import { formatDate } from '@/utils/tools'
import {
  Tools,
  Clock,
  Check,
  UserFilled,
  Message,
  Bell,
  ArrowLeft,
  HomeFilled,
  Refresh,
  InfoFilled,
  Document
} from '@element-plus/icons-vue'

const router = useRouter()

// 响应式数据
const feedbackFormRef = ref(null)
const subscribeFormRef = ref(null)
const submittingFeedback = ref(false)
const subscribing = ref(false)

// 开发信息
const featureName = ref('新功能模块')
const developmentStatus = ref('in-progress')
const developmentProgress = ref(65)
const startDate = ref('2025-01-01')
const expectedCompletionDate = ref('2025-03-15')
const priority = ref('high')
const targetVersion = ref('v2.1.0')

// 功能特性
const features = ref([
  {
    id: 1,
    name: '用户界面设计',
    status: 'completed'
  },
  {
    id: 2,
    name: '核心功能开发',
    status: 'in-progress'
  },
  {
    id: 3,
    name: '数据库设计',
    status: 'completed'
  },
  {
    id: 4,
    name: 'API接口开发',
    status: 'in-progress'
  },
  {
    id: 5,
    name: '单元测试',
    status: 'planned'
  },
  {
    id: 6,
    name: '集成测试',
    status: 'planned'
  }
])

// 开发团队
const teamMembers = ref([
  {
    id: 1,
    name: '张三',
    role: '前端开发工程师',
    avatar: '/avatars/zhangsan.jpg'
  },
  {
    id: 2,
    name: '李四',
    role: '后端开发工程师',
    avatar: '/avatars/lisi.jpg'
  },
  {
    id: 3,
    name: '王五',
    role: 'UI/UX设计师',
    avatar: '/avatars/wangwu.jpg'
  }
])

// 更新日志
const changelog = ref([
  {
    id: 1,
    date: '2025-01-15',
    content: '完成了用户界面的初步设计和原型制作'
  },
  {
    id: 2,
    date: '2025-01-20',
    content: '开始核心功能的开发工作'
  },
  {
    id: 3,
    date: '2025-02-01',
    content: '完成了数据库表结构设计'
  },
  {
    id: 4,
    date: '2025-02-10',
    content: '实现了基础的CRUD操作接口'
  }
])

// 反馈表单
const feedbackForm = reactive({
  content: '',
  contact: ''
})

// 订阅表单
const subscribeForm = reactive({
  email: ''
})

// 表单验证规则
const feedbackRules = {
  content: [
    { required: true, message: '请输入您的反馈内容', trigger: 'blur' },
    { min: 10, message: '反馈内容至少10个字符', trigger: 'blur' }
  ]
}

const subscribeRules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}
</script>
```

## 核心功能实现

### 1. 数据加载
```javascript
// 加载开发信息
const loadDevelopmentInfo = async () => {
  try {
    const result = await getDevelopmentInfo()
    if (result.status) {
      const info = result.data
      featureName.value = info.featureName
      developmentStatus.value = info.status
      developmentProgress.value = info.progress
      startDate.value = info.startDate
      expectedCompletionDate.value = info.expectedCompletionDate
      priority.value = info.priority
      targetVersion.value = info.targetVersion
      
      if (info.features) {
        features.value = info.features
      }
      
      if (info.teamMembers) {
        teamMembers.value = info.teamMembers
      }
      
      if (info.changelog) {
        changelog.value = info.changelog
      }
    }
  } catch (error) {
    console.error('加载开发信息失败:', error)
  }
}
```

### 2. 反馈提交
```javascript
// 提交反馈
const submitFeedback = async () => {
  if (!feedbackFormRef.value) return
  
  try {
    await feedbackFormRef.value.validate()
    
    submittingFeedback.value = true
    
    const result = await submitFeedbackApi({
      content: feedbackForm.content,
      contact: feedbackForm.contact,
      featureName: featureName.value,
      page: router.currentRoute.value.path
    })
    
    if (result.status) {
      ElMessage.success('反馈提交成功，感谢您的建议！')
      
      // 重置表单
      feedbackForm.content = ''
      feedbackForm.contact = ''
      feedbackFormRef.value.clearValidate()
    } else {
      ElMessage.error(result.msg || '反馈提交失败')
    }
  } catch (error) {
    if (error.fields) {
      // 表单验证错误
      console.log('表单验证失败:', error.fields)
    } else {
      console.error('提交反馈失败:', error)
      ElMessage.error('提交失败')
    }
  } finally {
    submittingFeedback.value = false
  }
}
```

### 3. 邮件订阅
```javascript
// 订阅通知
const subscribeNotification = async () => {
  if (!subscribeFormRef.value) return
  
  try {
    await subscribeFormRef.value.validate()
    
    subscribing.value = true
    
    const result = await subscribeNotificationApi({
      email: subscribeForm.email,
      featureName: featureName.value,
      type: 'development-update'
    })
    
    if (result.status) {
      ElMessage.success('订阅成功！我们会在功能上线时通知您。')
      
      // 重置表单
      subscribeForm.email = ''
      subscribeFormRef.value.clearValidate()
    } else {
      ElMessage.error(result.msg || '订阅失败')
    }
  } catch (error) {
    if (error.fields) {
      // 表单验证错误
      console.log('表单验证失败:', error.fields)
    } else {
      console.error('订阅通知失败:', error)
      ElMessage.error('订阅失败')
    }
  } finally {
    subscribing.value = false
  }
}
```

### 4. 页面导航
```javascript
// 返回上一页
const goBack = () => {
  if (window.history.length > 1) {
    router.go(-1)
  } else {
    router.push('/')
  }
}

// 返回首页
const goHome = () => {
  router.push('/')
}

// 刷新页面
const refreshPage = () => {
  window.location.reload()
}
```

### 5. 工具函数
```javascript
// 获取状态类型
const getStatusType = (status) => {
  const statusMap = {
    'planned': 'info',
    'in-progress': 'warning',
    'testing': 'primary',
    'completed': 'success',
    'paused': 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取状态标签
const getStatusLabel = (status) => {
  const statusMap = {
    'planned': '计划中',
    'in-progress': '开发中',
    'testing': '测试中',
    'completed': '已完成',
    'paused': '已暂停'
  }
  return statusMap[status] || '未知'
}

// 获取优先级类型
const getPriorityType = (priority) => {
  const priorityMap = {
    'low': 'info',
    'medium': 'warning',
    'high': 'danger'
  }
  return priorityMap[priority] || 'info'
}

// 获取优先级标签
const getPriorityLabel = (priority) => {
  const priorityMap = {
    'low': '低',
    'medium': '中',
    'high': '高'
  }
  return priorityMap[priority] || '未知'
}
```

## 样式定义

### 1. 页面布局样式
```css
.under-development-container {
  display: flex;
  min-height: calc(100vh - 120px);
  padding: 20px;
  gap: 20px;
}

.development-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 20px;
}

.development-icon {
  margin-bottom: 30px;
  
  .main-icon {
    font-size: 80px;
    color: var(--el-color-primary);
    animation: rotate 3s linear infinite;
  }
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.development-info {
  max-width: 600px;
  
  h1 {
    font-size: 32px;
    color: var(--el-text-color-primary);
    margin: 0 0 12px 0;
  }
  
  .subtitle {
    font-size: 16px;
    color: var(--el-text-color-secondary);
    margin: 0 0 40px 0;
  }
}
```

### 2. 进度样式
```css
.progress-section {
  margin-bottom: 30px;
  text-align: left;
  
  .progress-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    
    .progress-label {
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
    
    .progress-percentage {
      font-weight: bold;
      color: var(--el-color-primary);
    }
  }
}

.completion-info {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-bottom: 40px;
  padding: 12px 20px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;
  
  .time-icon {
    color: var(--el-color-primary);
  }
  
  span {
    color: var(--el-text-color-primary);
    font-weight: 500;
  }
}
```

### 3. 功能特性样式
```css
.features-preview {
  margin-bottom: 40px;
  text-align: left;
  
  h3 {
    margin: 0 0 20px 0;
    color: var(--el-text-color-primary);
  }
  
  .features-list {
    list-style: none;
    padding: 0;
    margin: 0;
    
    .feature-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      border-bottom: 1px solid var(--el-border-color-lighter);
      
      &:last-child {
        border-bottom: none;
      }
      
      .feature-icon {
        color: var(--el-color-success);
      }
      
      span {
        flex: 1;
        color: var(--el-text-color-primary);
      }
    }
  }
}
```

### 4. 团队信息样式
```css
.team-info {
  margin-bottom: 40px;
  text-align: left;
  
  h3 {
    margin: 0 0 20px 0;
    color: var(--el-text-color-primary);
  }
  
  .team-members {
    display: flex;
    gap: 20px;
    justify-content: center;
    
    .team-member {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      
      .member-info {
        text-align: center;
        
        .member-name {
          font-weight: 500;
          color: var(--el-text-color-primary);
          margin-bottom: 4px;
        }
        
        .member-role {
          font-size: 12px;
          color: var(--el-text-color-secondary);
        }
      }
    }
  }
}
```

### 5. 侧边栏样式
```css
.sidebar-info {
  width: 300px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.info-card,
.changelog-card {
  .card-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 600;
  }
}

.info-content {
  .info-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    
    &:last-child {
      margin-bottom: 0;
    }
    
    .label {
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }
    
    .value {
      font-weight: 500;
      color: var(--el-text-color-primary);
    }
  }
}

.changelog-content {
  max-height: 300px;
  overflow-y: auto;
  
  .changelog-item {
    margin-bottom: 16px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--el-border-color-lighter);
    
    &:last-child {
      margin-bottom: 0;
      padding-bottom: 0;
      border-bottom: none;
    }
    
    .log-date {
      font-size: 12px;
      color: var(--el-text-color-secondary);
      margin-bottom: 4px;
    }
    
    .log-content {
      font-size: 14px;
      color: var(--el-text-color-primary);
      line-height: 1.4;
    }
  }
}
```

### 6. 响应式设计
```css
@media (max-width: 768px) {
  .under-development-container {
    flex-direction: column;
  }
  
  .sidebar-info {
    width: 100%;
  }
  
  .team-members {
    flex-direction: column;
    align-items: center;
  }
  
  .action-buttons {
    flex-direction: column;
    gap: 12px;
    
    .el-button {
      width: 100%;
    }
  }
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  loadDevelopmentInfo()
})
```

## 使用示例

### 1. 路由配置
```javascript
{
  path: 'under-development',
  name: 'UnderDevelopment',
  component: () => import('@/views/UnderDevelopment.vue'),
  meta: {
    title: '开发中',
    hideInMenu: true
  }
}
```

### 2. 动态路由跳转
```javascript
// 在需要显示开发中页面的地方
router.push({
  name: 'UnderDevelopment',
  query: {
    feature: '用户管理',
    from: router.currentRoute.value.path
  }
})
```

## 注意事项

1. **信息准确性**: 确保开发进度和时间信息的准确性
2. **用户体验**: 提供友好的用户提示和替代方案
3. **反馈收集**: 及时处理用户反馈和建议
4. **通知管理**: 合理管理邮件通知订阅
5. **页面更新**: 定期更新开发进度和信息

## 相关文档

- [开发管理API文档](../api/development.md)
- [用户反馈系统文档](../components/common/Feedback.md)
- [邮件通知系统文档](../utils/notification.md)

---

*最后更新时间：2025-09-19*
