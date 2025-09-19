# ClearCache.vue 清理缓存页面文档

## 概述

ClearCache.vue是清理缓存页面组件，提供系统缓存清理、临时文件清理、日志清理等功能，帮助管理员维护系统性能。

**文件位置**: `src/views/ClearCache.vue`

## 页面功能

### 1. 缓存清理功能
- 应用缓存清理
- 数据库缓存清理
- 文件缓存清理
- 图片缓存清理
- 临时文件清理
- 日志文件清理
- 会话缓存清理
- 浏览器缓存清理

### 2. 页面结构
```vue
<template>
  <div class="clear-cache-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>清理缓存</h2>
        <p>清理系统缓存和临时文件，优化系统性能</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="clearAllCache" :loading="clearingAll">
          <el-icon><Delete /></el-icon>
          清理所有缓存
        </el-button>
        <el-button @click="refreshCacheInfo">
          <el-icon><Refresh /></el-icon>
          刷新信息
        </el-button>
      </div>
    </div>
    
    <!-- 缓存统计 -->
    <div class="cache-stats">
      <el-row :gutter="20">
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><DataBoard /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatSize(cacheStats.totalSize) }}</div>
                <div class="stat-label">总缓存大小</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Files /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ cacheStats.fileCount }}</div>
                <div class="stat-label">缓存文件数</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Clock /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ formatDate(cacheStats.lastClearTime) }}</div>
                <div class="stat-label">上次清理时间</div>
              </div>
            </div>
          </el-card>
        </el-col>
        
        <el-col :span="6">
          <el-card class="stat-card">
            <div class="stat-content">
              <div class="stat-icon">
                <el-icon><Warning /></el-icon>
              </div>
              <div class="stat-info">
                <div class="stat-value">{{ cacheStats.expiredCount }}</div>
                <div class="stat-label">过期缓存数</div>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 缓存类型列表 -->
    <div class="cache-types">
      <el-row :gutter="20">
        <el-col :span="12" v-for="cacheType in cacheTypes" :key="cacheType.key">
          <el-card class="cache-type-card">
            <template #header>
              <div class="cache-type-header">
                <div class="type-info">
                  <el-icon class="type-icon">
                    <component :is="cacheType.icon" />
                  </el-icon>
                  <div>
                    <h4>{{ cacheType.name }}</h4>
                    <p>{{ cacheType.description }}</p>
                  </div>
                </div>
                <div class="type-actions">
                  <el-button
                    type="primary"
                    size="small"
                    @click="clearSpecificCache(cacheType.key)"
                    :loading="clearingTypes.includes(cacheType.key)"
                  >
                    清理
                  </el-button>
                </div>
              </div>
            </template>
            
            <div class="cache-type-content">
              <div class="cache-info">
                <div class="info-item">
                  <span class="label">缓存大小：</span>
                  <span class="value">{{ formatSize(cacheType.size) }}</span>
                </div>
                <div class="info-item">
                  <span class="label">文件数量：</span>
                  <span class="value">{{ cacheType.fileCount }}</span>
                </div>
                <div class="info-item">
                  <span class="label">最后更新：</span>
                  <span class="value">{{ formatDate(cacheType.lastModified) }}</span>
                </div>
                <div class="info-item">
                  <span class="label">状态：</span>
                  <el-tag :type="getCacheStatusType(cacheType.status)">
                    {{ getCacheStatusLabel(cacheType.status) }}
                  </el-tag>
                </div>
              </div>
              
              <!-- 进度条 -->
              <div class="cache-progress" v-if="clearingTypes.includes(cacheType.key)">
                <el-progress
                  :percentage="getProgress(cacheType.key)"
                  :status="getProgressStatus(cacheType.key)"
                />
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </div>
    
    <!-- 清理历史 -->
    <div class="clear-history">
      <el-card>
        <template #header>
          <div class="history-header">
            <h3>清理历史</h3>
            <el-button size="small" @click="loadClearHistory">
              <el-icon><Refresh /></el-icon>
              刷新
            </el-button>
          </div>
        </template>
        
        <el-table :data="clearHistory" v-loading="historyLoading">
          <el-table-column prop="type" label="清理类型" width="120">
            <template #default="{ row }">
              <el-tag>{{ getCacheTypeLabel(row.type) }}</el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="size" label="清理大小" width="120">
            <template #default="{ row }">
              {{ formatSize(row.size) }}
            </template>
          </el-table-column>
          
          <el-table-column prop="fileCount" label="文件数量" width="100" align="center" />
          
          <el-table-column prop="duration" label="耗时" width="100">
            <template #default="{ row }">
              {{ row.duration }}ms
            </template>
          </el-table-column>
          
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'success' ? 'success' : 'danger'">
                {{ row.status === 'success' ? '成功' : '失败' }}
              </el-tag>
            </template>
          </el-table-column>
          
          <el-table-column prop="operator" label="操作人" width="120" />
          
          <el-table-column prop="createTime" label="清理时间" width="160">
            <template #default="{ row }">
              {{ formatDate(row.createTime) }}
            </template>
          </el-table-column>
          
          <el-table-column prop="remark" label="备注" min-width="200" />
        </el-table>
        
        <!-- 分页 -->
        <div class="pagination-container">
          <el-pagination
            v-model:current-page="historyPagination.page"
            v-model:page-size="historyPagination.size"
            :total="historyPagination.total"
            :page-sizes="[10, 20, 50]"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleHistorySizeChange"
            @current-change="handleHistoryCurrentChange"
          />
        </div>
      </el-card>
    </div>
    
    <!-- 清理确认对话框 -->
    <el-dialog
      v-model="confirmDialogVisible"
      title="清理确认"
      width="500px"
    >
      <div class="confirm-content">
        <el-icon class="warning-icon"><WarningFilled /></el-icon>
        <div class="confirm-text">
          <h4>确定要清理{{ currentCacheType?.name }}吗？</h4>
          <p>此操作将删除所有相关缓存文件，可能会影响系统性能，请谨慎操作。</p>
          <div class="cache-details" v-if="currentCacheType">
            <p>缓存大小：{{ formatSize(currentCacheType.size) }}</p>
            <p>文件数量：{{ currentCacheType.fileCount }}</p>
          </div>
        </div>
      </div>
      
      <template #footer>
        <el-button @click="confirmDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmClearCache" :loading="confirming">
          确定清理
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 清理进度对话框 -->
    <el-dialog
      v-model="progressDialogVisible"
      title="清理进度"
      width="600px"
      :close-on-click-modal="false"
      :close-on-press-escape="false"
    >
      <div class="progress-content">
        <div class="current-task">
          <h4>正在清理：{{ currentTask }}</h4>
          <el-progress
            :percentage="overallProgress"
            :status="overallStatus"
            :stroke-width="8"
          />
        </div>
        
        <div class="task-list">
          <div
            v-for="task in progressTasks"
            :key="task.key"
            class="task-item"
            :class="{ active: task.status === 'running' }"
          >
            <el-icon class="task-icon">
              <component :is="getTaskIcon(task.status)" />
            </el-icon>
            <span class="task-name">{{ task.name }}</span>
            <span class="task-status">{{ getTaskStatusLabel(task.status) }}</span>
          </div>
        </div>
      </div>
      
      <template #footer>
        <el-button
          @click="cancelClearCache"
          :disabled="overallStatus === 'success'"
        >
          {{ overallStatus === 'success' ? '关闭' : '取消' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getCacheStats,
  getCacheTypes,
  clearCache,
  clearAllCache as clearAllCacheApi,
  getClearHistory
} from '@/api/cache'
import { formatDate, formatSize } from '@/utils/tools'
import {
  Delete,
  Refresh,
  DataBoard,
  Files,
  Clock,
  Warning,
  WarningFilled,
  Check,
  Close,
  Loading
} from '@element-plus/icons-vue'

// 响应式数据
const clearingAll = ref(false)
const clearingTypes = ref([])
const historyLoading = ref(false)
const confirmDialogVisible = ref(false)
const progressDialogVisible = ref(false)
const confirming = ref(false)

// 数据
const cacheStats = ref({
  totalSize: 0,
  fileCount: 0,
  lastClearTime: null,
  expiredCount: 0
})

const cacheTypes = ref([
  {
    key: 'app',
    name: '应用缓存',
    description: '应用程序运行时产生的缓存数据',
    icon: 'DataBoard',
    size: 0,
    fileCount: 0,
    lastModified: null,
    status: 'normal'
  },
  {
    key: 'database',
    name: '数据库缓存',
    description: '数据库查询结果缓存',
    icon: 'Coin',
    size: 0,
    fileCount: 0,
    lastModified: null,
    status: 'normal'
  },
  {
    key: 'file',
    name: '文件缓存',
    description: '文件系统缓存和临时文件',
    icon: 'Files',
    size: 0,
    fileCount: 0,
    lastModified: null,
    status: 'normal'
  },
  {
    key: 'image',
    name: '图片缓存',
    description: '图片缩略图和处理后的图片缓存',
    icon: 'Picture',
    size: 0,
    fileCount: 0,
    lastModified: null,
    status: 'normal'
  },
  {
    key: 'log',
    name: '日志文件',
    description: '系统运行日志和错误日志',
    icon: 'Document',
    size: 0,
    fileCount: 0,
    lastModified: null,
    status: 'normal'
  },
  {
    key: 'session',
    name: '会话缓存',
    description: '用户会话和临时数据',
    icon: 'User',
    size: 0,
    fileCount: 0,
    lastModified: null,
    status: 'normal'
  }
])

const clearHistory = ref([])
const currentCacheType = ref(null)
const currentTask = ref('')
const overallProgress = ref(0)
const overallStatus = ref('')
const progressTasks = ref([])

// 分页数据
const historyPagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 清理进度
const clearProgress = ref({})
</script>
```

## 核心功能实现

### 1. 数据加载
```javascript
// 加载缓存统计信息
const loadCacheStats = async () => {
  try {
    const result = await getCacheStats()
    if (result.status) {
      cacheStats.value = result.data
    }
  } catch (error) {
    console.error('加载缓存统计失败:', error)
  }
}

// 加载缓存类型信息
const loadCacheTypes = async () => {
  try {
    const result = await getCacheTypes()
    if (result.status) {
      cacheTypes.value = result.data
    }
  } catch (error) {
    console.error('加载缓存类型失败:', error)
  }
}

// 刷新缓存信息
const refreshCacheInfo = async () => {
  await Promise.all([
    loadCacheStats(),
    loadCacheTypes()
  ])
  ElMessage.success('缓存信息已刷新')
}
```

### 2. 缓存清理
```javascript
// 清理特定类型缓存
const clearSpecificCache = (cacheKey) => {
  const cacheType = cacheTypes.value.find(type => type.key === cacheKey)
  if (!cacheType) return
  
  currentCacheType.value = cacheType
  confirmDialogVisible.value = true
}

// 确认清理缓存
const confirmClearCache = async () => {
  if (!currentCacheType.value) return
  
  try {
    confirming.value = true
    
    const result = await clearCache(currentCacheType.value.key)
    if (result.status) {
      ElMessage.success(`${currentCacheType.value.name}清理成功`)
      confirmDialogVisible.value = false
      
      // 刷新数据
      await refreshCacheInfo()
      await loadClearHistory()
    } else {
      ElMessage.error(result.msg || '清理失败')
    }
  } catch (error) {
    console.error('清理缓存失败:', error)
    ElMessage.error('清理失败')
  } finally {
    confirming.value = false
  }
}

// 清理所有缓存
const clearAllCache = () => {
  ElMessageBox.confirm(
    '确定要清理所有缓存吗？此操作可能需要较长时间，请耐心等待。',
    '清理确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      clearingAll.value = true
      progressDialogVisible.value = true
      
      // 初始化进度任务
      progressTasks.value = cacheTypes.value.map(type => ({
        key: type.key,
        name: type.name,
        status: 'pending'
      }))
      
      overallProgress.value = 0
      overallStatus.value = 'active'
      
      const result = await clearAllCacheApi()
      if (result.status) {
        overallProgress.value = 100
        overallStatus.value = 'success'
        currentTask.value = '清理完成'
        
        ElMessage.success('所有缓存清理成功')
        
        // 刷新数据
        await refreshCacheInfo()
        await loadClearHistory()
      } else {
        overallStatus.value = 'exception'
        ElMessage.error(result.msg || '清理失败')
      }
    } catch (error) {
      console.error('清理所有缓存失败:', error)
      overallStatus.value = 'exception'
      ElMessage.error('清理失败')
    } finally {
      clearingAll.value = false
    }
  }).catch(() => {
    // 用户取消
  })
}

// 取消清理
const cancelClearCache = () => {
  if (overallStatus.value === 'success') {
    progressDialogVisible.value = false
  } else {
    ElMessageBox.confirm(
      '确定要取消清理操作吗？',
      '取消确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '继续清理',
        type: 'warning'
      }
    ).then(() => {
      progressDialogVisible.value = false
      clearingAll.value = false
    }).catch(() => {
      // 继续清理
    })
  }
}
```

### 3. 清理历史
```javascript
// 加载清理历史
const loadClearHistory = async () => {
  try {
    historyLoading.value = true
    
    const params = {
      page: historyPagination.page,
      size: historyPagination.size
    }
    
    const result = await getClearHistory(params)
    if (result.status) {
      clearHistory.value = result.data.list
      historyPagination.total = result.data.total
    }
  } catch (error) {
    console.error('加载清理历史失败:', error)
    ElMessage.error('加载历史数据失败')
  } finally {
    historyLoading.value = false
  }
}

// 历史分页处理
const handleHistorySizeChange = (size) => {
  historyPagination.size = size
  historyPagination.page = 1
  loadClearHistory()
}

const handleHistoryCurrentChange = (page) => {
  historyPagination.page = page
  loadClearHistory()
}
```

### 4. 工具函数
```javascript
// 获取缓存状态类型
const getCacheStatusType = (status) => {
  const statusMap = {
    normal: 'success',
    warning: 'warning',
    error: 'danger'
  }
  return statusMap[status] || 'info'
}

// 获取缓存状态标签
const getCacheStatusLabel = (status) => {
  const statusMap = {
    normal: '正常',
    warning: '警告',
    error: '错误'
  }
  return statusMap[status] || '未知'
}

// 获取缓存类型标签
const getCacheTypeLabel = (type) => {
  const cacheType = cacheTypes.value.find(item => item.key === type)
  return cacheType ? cacheType.name : type
}

// 获取进度
const getProgress = (cacheKey) => {
  return clearProgress.value[cacheKey] || 0
}

// 获取进度状态
const getProgressStatus = (cacheKey) => {
  const progress = clearProgress.value[cacheKey] || 0
  if (progress === 100) return 'success'
  if (progress > 0) return 'active'
  return ''
}

// 获取任务图标
const getTaskIcon = (status) => {
  const iconMap = {
    pending: 'Clock',
    running: 'Loading',
    success: 'Check',
    error: 'Close'
  }
  return iconMap[status] || 'Clock'
}

// 获取任务状态标签
const getTaskStatusLabel = (status) => {
  const statusMap = {
    pending: '等待中',
    running: '清理中',
    success: '已完成',
    error: '失败'
  }
  return statusMap[status] || '未知'
}
```

## 样式定义

### 1. 页面布局样式
```css
.clear-cache-container {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--el-border-color);
}

.header-title h2 {
  margin: 0 0 8px 0;
  color: var(--el-text-color-primary);
}

.header-title p {
  margin: 0;
  color: var(--el-text-color-regular);
  font-size: 14px;
}

.header-actions {
  display: flex;
  gap: 12px;
}
```

### 2. 统计卡片样式
```css
.cache-stats {
  margin-bottom: 20px;
}

.stat-card {
  .stat-content {
    display: flex;
    align-items: center;
    gap: 16px;
    
    .stat-icon {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      background: var(--el-color-primary-light-9);
      display: flex;
      align-items: center;
      justify-content: center;
      
      .el-icon {
        font-size: 24px;
        color: var(--el-color-primary);
      }
    }
    
    .stat-info {
      flex: 1;
      
      .stat-value {
        font-size: 20px;
        font-weight: bold;
        color: var(--el-text-color-primary);
        margin-bottom: 4px;
      }
      
      .stat-label {
        font-size: 14px;
        color: var(--el-text-color-secondary);
      }
    }
  }
}
```

### 3. 缓存类型卡片样式
```css
.cache-types {
  margin-bottom: 20px;
}

.cache-type-card {
  .cache-type-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    
    .type-info {
      display: flex;
      align-items: center;
      gap: 12px;
      
      .type-icon {
        font-size: 20px;
        color: var(--el-color-primary);
      }
      
      h4 {
        margin: 0 0 4px 0;
        color: var(--el-text-color-primary);
      }
      
      p {
        margin: 0;
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
  }
  
  .cache-type-content {
    .cache-info {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin-bottom: 16px;
      
      .info-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        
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
    
    .cache-progress {
      margin-top: 12px;
    }
  }
}
```

### 4. 对话框样式
```css
.confirm-content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
  
  .warning-icon {
    font-size: 24px;
    color: var(--el-color-warning);
    margin-top: 4px;
  }
  
  .confirm-text {
    flex: 1;
    
    h4 {
      margin: 0 0 8px 0;
      color: var(--el-text-color-primary);
    }
    
    p {
      margin: 0 0 12px 0;
      color: var(--el-text-color-regular);
      line-height: 1.5;
    }
    
    .cache-details {
      padding: 12px;
      background: var(--el-fill-color-lighter);
      border-radius: 6px;
      
      p {
        margin: 0 0 4px 0;
        font-size: 14px;
        color: var(--el-text-color-secondary);
        
        &:last-child {
          margin-bottom: 0;
        }
      }
    }
  }
}

.progress-content {
  .current-task {
    margin-bottom: 20px;
    
    h4 {
      margin: 0 0 12px 0;
      color: var(--el-text-color-primary);
    }
  }
  
  .task-list {
    max-height: 300px;
    overflow-y: auto;
    
    .task-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 12px;
      border-radius: 6px;
      transition: background-color 0.2s ease;
      
      &.active {
        background: var(--el-color-primary-light-9);
      }
      
      .task-icon {
        font-size: 16px;
        color: var(--el-text-color-secondary);
      }
      
      .task-name {
        flex: 1;
        color: var(--el-text-color-primary);
      }
      
      .task-status {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
  }
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  loadCacheStats()
  loadCacheTypes()
  loadClearHistory()
})
```

## 使用示例

### 1. 路由配置
```javascript
{
  path: 'clear-cache',
  name: 'ClearCache',
  component: () => import('@/views/ClearCache.vue'),
  meta: {
    title: '清理缓存',
    icon: 'Delete',
    requiresAuth: true,
    permissions: ['cache:clear']
  }
}
```

### 2. API接口调用
```javascript
// 获取缓存统计
const stats = await getCacheStats()

// 清理特定缓存
const result = await clearCache('app')

// 清理所有缓存
const allResult = await clearAllCacheApi()
```

## 注意事项

1. **权限控制**: 只有管理员才能执行缓存清理操作
2. **操作确认**: 清理操作前必须进行确认，避免误操作
3. **性能影响**: 清理缓存可能会暂时影响系统性能
4. **数据备份**: 重要缓存清理前应考虑备份
5. **定期清理**: 建议定期清理过期和无用缓存

## 相关文档

- [缓存管理API文档](../api/cache.md)
- [系统设置页面文档](./sys/setting.md)
- [系统监控文档](../utils/monitor.md)

---

*最后更新时间：2025-09-19*
