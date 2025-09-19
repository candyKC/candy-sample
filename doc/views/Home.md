# 首页组件文档

## 概述

首页组件是系统的主要入口页面，展示用户信息、系统公告、快捷操作等核心信息，为用户提供系统概览和快速导航功能。

**文件位置**: `src/views/Home.vue`

## 功能特性

### 核心功能
- **用户信息展示**: 显示当前登录用户的基本信息
- **系统公告**: 展示最新的系统公告和通知
- **快捷操作**: 提供常用功能的快速入口
- **数据统计**: 显示关键业务数据概览
- **响应式布局**: 适配不同屏幕尺寸

### 页面布局
```
┌─────────────────────────────────────────────────┐
│                   欢迎信息                        │
├─────────────┬───────────────────────────────────┤
│             │                                   │
│  用户信息卡片  │           系统公告                │
│             │                                   │
│   - 姓名     │    - 公告列表                      │
│   - 职位     │    - 发布时间                      │
│   - 手机     │    - 查看详情                      │
│   - 部门     │                                   │
│             │                                   │
└─────────────┴───────────────────────────────────┘
```

## 组件结构

### 模板结构
```vue
<template>
  <div class="home-container">
    <!-- 欢迎区域 -->
    <div class="welcome-section">
      <el-row :gutter="20">
        <!-- 欢迎信息 -->
        <el-col :span="24">
          <el-card class="welcome-card">
            <h2>欢迎回来，{{ info.realname }}！</h2>
            <p>今天是个美好的一天，开始您的工作吧！</p>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <el-row :gutter="20">
        <!-- 用户信息卡片 -->
        <el-col :md="24" :lg="5" :xl="4">
          <el-card shadow="hover" class="user-info-card">
            <template #header>
              <div class="user-card-header">
                <el-icon class="user-icon">
                  <User />
                </el-icon>
                <span>用户信息</span>
              </div>
            </template>
            
            <div class="user-profile">
              <!-- 用户信息项 -->
              <div class="user-info-item" v-for="item in userInfoItems" :key="item.key">
                <div class="user-info-icon">
                  <el-icon>
                    <component :is="item.icon" />
                  </el-icon>
                </div>
                <div class="user-info-content">
                  <div class="user-info-label">{{ item.label }}</div>
                  <div class="user-info-value">{{ item.value }}</div>
                </div>
              </div>
            </div>
          </el-card>
        </el-col>

        <!-- 系统公告 -->
        <el-col :md="24" :lg="19" :xl="20">
          <el-card shadow="hover" class="notice-card">
            <template #header>
              <div class="card-header">
                <el-icon class="card-icon">
                  <Bell />
                </el-icon>
                <span>系统公告</span>
                <el-button type="text" @click="showNoticeList">查看更多</el-button>
              </div>
            </template>
            
            <div class="notice-list">
              <div 
                v-for="(item, index) in notice1" 
                :key="index"
                class="notice-item"
                @click="handleViewNotice(item)"
              >
                <div class="item-content">
                  <div class="item-icon">
                    <el-icon>
                      <Document />
                    </el-icon>
                  </div>
                  <div class="item-info">
                    <div class="item-title">{{ item.title }}</div>
                    <div class="item-time">{{ item.addtime }}</div>
                  </div>
                </div>
                <div class="item-action">
                  <el-icon>
                    <ArrowRight />
                  </el-icon>
                </div>
              </div>
              
              <!-- 空状态 -->
              <div v-if="notice1.length === 0" class="empty-state">
                <el-empty description="暂无公告" />
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>

    <!-- 公告详情弹窗 -->
    <el-dialog 
      v-model="noticeDialogVisible" 
      :title="currentNotice.title"
      width="600px"
    >
      <div class="notice-content">
        <div class="notice-meta">
          <span>发布时间：{{ currentNotice.addtime }}</span>
        </div>
        <div class="notice-body" v-html="currentNotice.content"></div>
      </div>
    </el-dialog>

    <!-- 公告列表弹窗 -->
    <el-dialog 
      v-model="noticeListDialogVisible" 
      title="系统公告列表"
      width="800px"
    >
      <NoticeList @view-notice="handleViewNotice" />
    </el-dialog>
  </div>
</template>
```

### 脚本逻辑
```javascript
<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { 
  ArrowRight, User, Avatar, Phone, 
  OfficeBuilding, Document, Bell 
} from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'
import { getNoticeList } from '@/api/setting'

// 状态管理
const userStore = useUserStore()

// 用户信息
const info = computed(() => userStore.employeeInfo)

// 弹窗状态
const noticeDialogVisible = ref(false)
const noticeListDialogVisible = ref(false)

// 当前查看的公告
const currentNotice = ref({
  title: '',
  content: '',
  addtime: ''
})

// 公告列表数据
const notice1 = ref([])

// 用户信息项配置
const userInfoItems = computed(() => [
  {
    key: 'realname',
    label: '姓名',
    value: info.value.realname,
    icon: 'User'
  },
  {
    key: 'role_name',
    label: '职位',
    value: info.value.role_name,
    icon: 'Avatar'
  },
  {
    key: 'mobile',
    label: '手机号码',
    value: info.value.mobile,
    icon: 'Phone'
  },
  {
    key: 'dpname',
    label: '所属部门',
    value: info.value.dpname,
    icon: 'OfficeBuilding'
  }
])

// 查看公告详情
const handleViewNotice = (notice) => {
  currentNotice.value = notice
  noticeDialogVisible.value = true
}

// 显示公告列表
const showNoticeList = () => {
  noticeListDialogVisible.value = true
}

// 加载公告列表
const loadNoticeList = async () => {
  try {
    const response = await getNoticeList({}, 1)
    if (response.status) {
      notice1.value = response.data.list || []
    } else {
      notice1.value = []
      ElMessage.error(response.msg || '获取公告列表失败')
    }
  } catch (error) {
    console.error('获取公告列表失败:', error)
    ElMessage.error('获取公告列表失败')
    notice1.value = []
  }
}

// 生命周期
onMounted(() => {
  loadNoticeList()
})
</script>
```

## 数据结构

### 用户信息 - UserInfo
```javascript
{
  id: number,           // 用户ID
  username: string,     // 用户名
  realname: string,     // 真实姓名
  mobile: string,       // 手机号码
  dpname: string,       // 部门名称
  role_name: string     // 角色名称
}
```

### 公告信息 - Notice
```javascript
{
  id: number,           // 公告ID
  title: string,        // 公告标题
  content: string,      // 公告内容（HTML格式）
  addtime: string,      // 发布时间
  status: number,       // 状态（1-发布，0-草稿）
  author: string        // 发布者
}
```

## 样式设计

### 主要样式类
```scss
.home-container {
  padding: 20px;
  background: var(--theme-bg-secondary);
  min-height: calc(100vh - 120px);
}

.welcome-section {
  margin-bottom: 20px;
}

.welcome-card {
  background: linear-gradient(135deg, var(--theme-primary) 0%, #667eea 100%);
  color: white;
  border: none;
  
  h2 {
    margin: 0 0 10px 0;
    font-size: 24px;
    font-weight: 600;
  }
  
  p {
    margin: 0;
    opacity: 0.9;
    font-size: 14px;
  }
}

.user-info-card {
  height: fit-content;
  
  .user-info-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 0;
    border-bottom: 1px solid var(--theme-border-light);
    transition: all 0.3s ease;
    
    &:last-child {
      border-bottom: none;
    }
    
    &:hover {
      background: var(--theme-bg-secondary);
      transform: translateX(5px);
    }
  }
  
  .user-info-icon {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: var(--theme-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    flex-shrink: 0;
  }
  
  .user-info-content {
    flex: 1;
  }
  
  .user-info-label {
    font-size: 12px;
    color: var(--theme-text-secondary);
    margin-bottom: 4px;
  }
  
  .user-info-value {
    font-size: 14px;
    color: var(--theme-text-primary);
    font-weight: 500;
  }
}

.notice-card {
  .notice-list {
    max-height: 400px;
    overflow-y: auto;
  }
  
  .notice-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 15px 0;
    border-bottom: 1px solid var(--theme-border-light);
    cursor: pointer;
    transition: all 0.3s ease;
    
    &:last-child {
      border-bottom: none;
    }
    
    &:hover {
      background: var(--theme-bg-secondary);
      transform: translateX(5px);
    }
  }
  
  .item-content {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
  }
  
  .item-icon {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    background: var(--theme-primary);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
  }
  
  .item-title {
    font-size: 14px;
    color: var(--theme-text-primary);
    font-weight: 500;
    margin-bottom: 4px;
  }
  
  .item-time {
    font-size: 12px;
    color: var(--theme-text-secondary);
  }
  
  .item-action {
    color: var(--theme-text-secondary);
    transition: color 0.3s ease;
  }
  
  .notice-item:hover .item-action {
    color: var(--theme-primary);
  }
}

.empty-state {
  padding: 40px 0;
  text-align: center;
}
```

### 响应式设计
```scss
@media (max-width: 768px) {
  .home-container {
    padding: 10px;
  }
  
  .welcome-card h2 {
    font-size: 20px;
  }
  
  .user-info-item {
    padding: 10px 0;
  }
  
  .notice-item {
    padding: 12px 0;
  }
}

@media (max-width: 480px) {
  .item-content {
    gap: 8px;
  }
  
  .item-icon {
    width: 32px;
    height: 32px;
  }
  
  .item-title {
    font-size: 13px;
  }
  
  .item-time {
    font-size: 11px;
  }
}
```

## 功能实现

### 公告加载
```javascript
const loadNoticeList = async () => {
  try {
    const response = await getNoticeList({}, 1)
    if (response.status) {
      notice1.value = response.data.list || []
    } else {
      ElMessage.error(response.msg || '获取公告列表失败')
    }
  } catch (error) {
    console.error('获取公告列表失败:', error)
    ElMessage.error('网络请求失败')
  }
}
```

### 公告查看
```javascript
const handleViewNotice = (notice) => {
  currentNotice.value = {
    title: notice.title,
    content: notice.content,
    addtime: notice.addtime
  }
  noticeDialogVisible.value = true
}
```

## 性能优化

### 数据缓存
```javascript
// 缓存公告数据，避免重复请求
const cacheKey = 'home_notice_cache'
const cacheTime = 5 * 60 * 1000 // 5分钟

const getCachedNotice = () => {
  const cached = localStorage.getItem(cacheKey)
  if (cached) {
    const { data, timestamp } = JSON.parse(cached)
    if (Date.now() - timestamp < cacheTime) {
      return data
    }
  }
  return null
}

const setCachedNotice = (data) => {
  localStorage.setItem(cacheKey, JSON.stringify({
    data,
    timestamp: Date.now()
  }))
}
```

### 懒加载
```javascript
// 公告内容懒加载
const loadNoticeContent = async (noticeId) => {
  if (!noticeContentCache[noticeId]) {
    const response = await getNoticeDetail(noticeId)
    noticeContentCache[noticeId] = response.data
  }
  return noticeContentCache[noticeId]
}
```

## 注意事项

1. **数据安全**: 用户信息展示需要脱敏处理
2. **性能优化**: 大量公告时考虑分页加载
3. **错误处理**: 网络请求失败时的友好提示
4. **响应式**: 移动端布局适配
5. **无障碍**: 添加适当的ARIA标签

## 相关组件

- [用户状态管理](../stores/user.md)
- [公告API](../api/setting.md)
- [布局组件](../components/Layout/)

---

*最后更新时间：2025-09-19*
