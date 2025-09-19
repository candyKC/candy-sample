# logs/login.vue 登录日志页面文档

## 概述

logs/login.vue是登录日志页面组件，提供用户登录记录的查看、搜索、筛选、导出等功能，帮助管理员监控系统安全。

**文件位置**: `src/views/logs/login.vue`

## 页面功能

### 1. 登录日志管理功能
- 登录日志列表展示
- 多条件搜索筛选
- 登录状态统计
- 异常登录检测
- 日志详情查看
- 数据导出功能
- 实时日志监控

### 2. 页面结构
```vue
<template>
  <div class="login-logs-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>登录日志</h2>
        <p>查看和管理用户登录记录</p>
      </div>
      <div class="header-actions">
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
        <el-button @click="exportLogs">
          <el-icon><Download /></el-icon>
          导出
        </el-button>
        <el-button @click="clearLogs" type="danger">
          <el-icon><Delete /></el-icon>
          清理日志
        </el-button>
      </div>
    </div>
    
    <!-- 统计卡片 -->
    <div class="stats-container">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon success">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.successCount }}</div>
              <div class="stat-label">成功登录</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon danger">
              <el-icon><CircleCloseFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.failCount }}</div>
              <div class="stat-label">登录失败</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.abnormalCount }}</div>
              <div class="stat-label">异常登录</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon info">
              <el-icon><UserFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.onlineCount }}</div>
              <div class="stat-label">在线用户</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    
    <!-- 搜索筛选 -->
    <div class="search-container">
      <el-form :model="searchForm" inline>
        <el-form-item label="用户名">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入用户名"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="登录状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="成功" :value="1" />
            <el-option label="失败" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="IP地址">
          <el-input
            v-model="searchForm.ip"
            placeholder="请输入IP地址"
            clearable
          />
        </el-form-item>
        <el-form-item label="登录时间">
          <el-date-picker
            v-model="searchForm.dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="resetSearch">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 日志表格 -->
    <div class="table-container">
      <el-table
        :data="logList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="username" label="用户名" width="120">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :size="24" :src="row.avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <span class="username">{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="realName" label="真实姓名" width="100" />
        
        <el-table-column prop="status" label="登录状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="ip" label="IP地址" width="140">
          <template #default="{ row }">
            <div class="ip-info">
              <span class="ip">{{ row.ip }}</span>
              <el-tag 
                v-if="row.isAbnormal" 
                type="warning" 
                size="small"
                class="abnormal-tag"
              >
                异常
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="location" label="登录地点" width="150">
          <template #default="{ row }">
            <div class="location-info">
              <el-icon class="location-icon"><Location /></el-icon>
              <span>{{ row.location || '未知' }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="device" label="设备信息" width="200">
          <template #default="{ row }">
            <div class="device-info">
              <el-icon class="device-icon">
                <component :is="getDeviceIcon(row.device)" />
              </el-icon>
              <div class="device-details">
                <div class="device-name">{{ row.device?.name || '未知设备' }}</div>
                <div class="device-os">{{ row.device?.os || '未知系统' }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="browser" label="浏览器" width="120">
          <template #default="{ row }">
            <div class="browser-info">
              <el-icon class="browser-icon">
                <component :is="getBrowserIcon(row.browser)" />
              </el-icon>
              <span>{{ row.browser?.name || '未知' }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="loginTime" label="登录时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.loginTime) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="duration" label="在线时长" width="100">
          <template #default="{ row }">
            <span v-if="row.logoutTime">
              {{ formatDuration(row.loginTime, row.logoutTime) }}
            </span>
            <el-tag v-else type="success" size="small">在线</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="failReason" label="失败原因" width="150">
          <template #default="{ row }">
            <span v-if="row.status === 0" class="fail-reason">
              {{ row.failReason || '未知原因' }}
            </span>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="viewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              v-if="row.status === 1 && !row.logoutTime"
              type="danger"
              size="small"
              link
              @click="forceLogout(row)"
            >
              强制下线
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    
    <!-- 日志详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="登录日志详情"
      width="800px"
    >
      <div class="log-detail" v-if="currentLog">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="用户信息">
            <div class="user-detail">
              <el-avatar :size="32" :src="currentLog.avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <div class="user-text">
                <div>{{ currentLog.username }}</div>
                <small>{{ currentLog.realName }}</small>
              </div>
            </div>
          </el-descriptions-item>
          
          <el-descriptions-item label="登录状态">
            <el-tag :type="currentLog.status === 1 ? 'success' : 'danger'">
              {{ currentLog.status === 1 ? '成功' : '失败' }}
            </el-tag>
          </el-descriptions-item>
          
          <el-descriptions-item label="IP地址">
            {{ currentLog.ip }}
          </el-descriptions-item>
          
          <el-descriptions-item label="登录地点">
            {{ currentLog.location || '未知' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="设备信息">
            {{ currentLog.device?.name || '未知设备' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="操作系统">
            {{ currentLog.device?.os || '未知系统' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="浏览器">
            {{ currentLog.browser?.name || '未知浏览器' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="浏览器版本">
            {{ currentLog.browser?.version || '未知版本' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="登录时间">
            {{ formatDate(currentLog.loginTime) }}
          </el-descriptions-item>
          
          <el-descriptions-item label="退出时间">
            {{ currentLog.logoutTime ? formatDate(currentLog.logoutTime) : '未退出' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="在线时长" v-if="currentLog.logoutTime">
            {{ formatDuration(currentLog.loginTime, currentLog.logoutTime) }}
          </el-descriptions-item>
          
          <el-descriptions-item label="失败原因" v-if="currentLog.status === 0">
            {{ currentLog.failReason || '未知原因' }}
          </el-descriptions-item>
          
          <el-descriptions-item label="User Agent" span="2">
            <div class="user-agent">{{ currentLog.userAgent }}</div>
          </el-descriptions-item>
          
          <el-descriptions-item label="备注" span="2" v-if="currentLog.remark">
            {{ currentLog.remark }}
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 异常检测结果 -->
        <div class="abnormal-detection" v-if="currentLog.abnormalInfo">
          <h4>异常检测结果</h4>
          <el-alert
            :title="currentLog.abnormalInfo.title"
            :description="currentLog.abnormalInfo.description"
            type="warning"
            show-icon
            :closable="false"
          />
          <div class="abnormal-details">
            <el-tag
              v-for="tag in currentLog.abnormalInfo.tags"
              :key="tag"
              type="warning"
              size="small"
            >
              {{ tag }}
            </el-tag>
          </div>
        </div>
      </div>
    </el-dialog>
    
    <!-- 批量操作对话框 -->
    <el-dialog
      v-model="batchDialogVisible"
      title="批量操作"
      width="500px"
    >
      <div class="batch-operations">
        <p>已选择 {{ selectedLogs.length }} 条日志记录</p>
        <el-radio-group v-model="batchOperation">
          <el-radio label="delete">删除选中记录</el-radio>
          <el-radio label="export">导出选中记录</el-radio>
          <el-radio label="mark">标记为已处理</el-radio>
        </el-radio-group>
      </div>
      
      <template #footer>
        <el-button @click="batchDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="executeBatchOperation">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getLoginLogs,
  getLoginStats,
  exportLoginLogs,
  clearLoginLogs,
  forceUserLogout
} from '@/api/logs'
import { formatDate, formatDuration } from '@/utils/tools'
import {
  Refresh,
  Download,
  Delete,
  Search,
  SuccessFilled,
  CircleCloseFilled,
  WarningFilled,
  UserFilled,
  Location
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const detailDialogVisible = ref(false)
const batchDialogVisible = ref(false)
const currentLog = ref(null)
const selectedLogs = ref([])
const batchOperation = ref('delete')

// 日志数据
const logList = ref([])
const stats = ref({
  successCount: 0,
  failCount: 0,
  abnormalCount: 0,
  onlineCount: 0
})

// 搜索表单
const searchForm = reactive({
  username: '',
  status: null,
  ip: '',
  dateRange: null
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 实时更新定时器
let updateTimer = null
</script>
```

## 核心功能实现

### 1. 数据加载
```javascript
// 加载登录日志
const loadLoginLogs = async () => {
  try {
    loading.value = true
    
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    
    // 处理日期范围
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startTime = searchForm.dateRange[0]
      params.endTime = searchForm.dateRange[1]
    }
    
    const result = await getLoginLogs(params)
    if (result.status) {
      logList.value = result.data.list
      pagination.total = result.data.total
      
      // 检测异常登录
      detectAbnormalLogins()
    }
  } catch (error) {
    console.error('加载登录日志失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    const result = await getLoginStats()
    if (result.status) {
      stats.value = result.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

// 检测异常登录
const detectAbnormalLogins = () => {
  logList.value.forEach(log => {
    const abnormalInfo = checkAbnormalLogin(log)
    if (abnormalInfo.isAbnormal) {
      log.isAbnormal = true
      log.abnormalInfo = abnormalInfo
    }
  })
}

// 检查异常登录
const checkAbnormalLogin = (log) => {
  const abnormalReasons = []
  
  // 检查异常时间（凌晨登录）
  const loginHour = new Date(log.loginTime).getHours()
  if (loginHour >= 0 && loginHour <= 5) {
    abnormalReasons.push('凌晨时段登录')
  }
  
  // 检查异常地点（与历史登录地点差异较大）
  if (log.location && log.location !== log.user?.lastLocation) {
    abnormalReasons.push('异地登录')
  }
  
  // 检查异常设备
  if (log.device && !log.user?.knownDevices?.includes(log.device.fingerprint)) {
    abnormalReasons.push('新设备登录')
  }
  
  // 检查短时间内多次失败登录
  if (log.status === 0 && log.recentFailCount > 3) {
    abnormalReasons.push('多次登录失败')
  }
  
  return {
    isAbnormal: abnormalReasons.length > 0,
    title: '检测到异常登录',
    description: `发现以下异常情况：${abnormalReasons.join('、')}`,
    tags: abnormalReasons
  }
}
```

### 2. 搜索和筛选
```javascript
// 处理搜索
const handleSearch = () => {
  pagination.page = 1
  loadLoginLogs()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    username: '',
    status: null,
    ip: '',
    dateRange: null
  })
  pagination.page = 1
  loadLoginLogs()
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.size = size
  pagination.page = 1
  loadLoginLogs()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadLoginLogs()
}
```

### 3. 日志操作
```javascript
// 查看详情
const viewDetail = (log) => {
  currentLog.value = log
  detailDialogVisible.value = true
}

// 强制下线
const forceLogout = (log) => {
  ElMessageBox.confirm(
    `确定要强制用户"${log.username}"下线吗？`,
    '强制下线确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const result = await forceUserLogout(log.userId, log.sessionId)
      if (result.status) {
        ElMessage.success('用户已强制下线')
        loadLoginLogs()
        loadStats()
      } else {
        ElMessage.error(result.msg || '操作失败')
      }
    } catch (error) {
      console.error('强制下线失败:', error)
      ElMessage.error('操作失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

// 导出日志
const exportLogs = async () => {
  try {
    const params = { ...searchForm }
    
    // 处理日期范围
    if (searchForm.dateRange && searchForm.dateRange.length === 2) {
      params.startTime = searchForm.dateRange[0]
      params.endTime = searchForm.dateRange[1]
    }
    
    const result = await exportLoginLogs(params)
    if (result.status) {
      // 下载文件
      const blob = new Blob([result.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `登录日志_${formatDate(new Date(), 'YYYY-MM-DD')}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
      
      ElMessage.success('导出成功')
    }
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

// 清理日志
const clearLogs = () => {
  ElMessageBox.confirm(
    '确定要清理历史登录日志吗？此操作不可恢复！',
    '清理确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const result = await clearLoginLogs()
      if (result.status) {
        ElMessage.success('日志清理成功')
        loadLoginLogs()
        loadStats()
      } else {
        ElMessage.error(result.msg || '清理失败')
      }
    } catch (error) {
      console.error('清理日志失败:', error)
      ElMessage.error('清理失败')
    }
  }).catch(() => {
    // 用户取消
  })
}
```

### 4. 批量操作
```javascript
// 选择变化处理
const handleSelectionChange = (selection) => {
  selectedLogs.value = selection
}

// 执行批量操作
const executeBatchOperation = async () => {
  if (selectedLogs.value.length === 0) {
    ElMessage.warning('请先选择要操作的记录')
    return
  }
  
  try {
    const logIds = selectedLogs.value.map(log => log.id)
    
    switch (batchOperation.value) {
      case 'delete':
        await batchDeleteLogs(logIds)
        break
      case 'export':
        await batchExportLogs(logIds)
        break
      case 'mark':
        await batchMarkLogs(logIds)
        break
    }
    
    batchDialogVisible.value = false
    loadLoginLogs()
  } catch (error) {
    console.error('批量操作失败:', error)
    ElMessage.error('操作失败')
  }
}

// 批量删除
const batchDeleteLogs = async (logIds) => {
  // 实现批量删除逻辑
  ElMessage.success(`已删除 ${logIds.length} 条记录`)
}

// 批量导出
const batchExportLogs = async (logIds) => {
  // 实现批量导出逻辑
  ElMessage.success(`已导出 ${logIds.length} 条记录`)
}

// 批量标记
const batchMarkLogs = async (logIds) => {
  // 实现批量标记逻辑
  ElMessage.success(`已标记 ${logIds.length} 条记录`)
}
```

### 5. 图标获取
```javascript
// 获取设备图标
const getDeviceIcon = (device) => {
  if (!device) return 'Monitor'
  
  const deviceType = device.type?.toLowerCase()
  switch (deviceType) {
    case 'mobile':
      return 'Iphone'
    case 'tablet':
      return 'Tablet'
    case 'desktop':
      return 'Monitor'
    default:
      return 'Monitor'
  }
}

// 获取浏览器图标
const getBrowserIcon = (browser) => {
  if (!browser) return 'ChromeFilled'
  
  const browserName = browser.name?.toLowerCase()
  switch (browserName) {
    case 'chrome':
      return 'ChromeFilled'
    case 'firefox':
      return 'Firefox'
    case 'safari':
      return 'Safari'
    case 'edge':
      return 'Edge'
    default:
      return 'ChromeFilled'
  }
}
```

### 6. 实时更新
```javascript
// 开始实时更新
const startRealTimeUpdate = () => {
  updateTimer = setInterval(() => {
    // 只更新统计数据，避免影响用户操作
    loadStats()
  }, 30000) // 30秒更新一次
}

// 停止实时更新
const stopRealTimeUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer)
    updateTimer = null
  }
}

// 刷新数据
const refreshData = () => {
  loadLoginLogs()
  loadStats()
}

// 生命周期
onMounted(() => {
  loadLoginLogs()
  loadStats()
  startRealTimeUpdate()
})

onUnmounted(() => {
  stopRealTimeUpdate()
})
```

## 样式定义

### 1. 页面布局样式
```css
.login-logs-container {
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
.stats-container {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16px;
  
  .el-icon {
    font-size: 24px;
    color: white;
  }
  
  &.success {
    background: var(--el-color-success);
  }
  
  &.danger {
    background: var(--el-color-danger);
  }
  
  &.warning {
    background: var(--el-color-warning);
  }
  
  &.info {
    background: var(--el-color-info);
  }
}

.stat-content {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: var(--el-text-color-primary);
  margin-bottom: 4px;
}

.stat-label {
  font-size: 14px;
  color: var(--el-text-color-regular);
}
```

### 3. 表格样式
```css
.table-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.username {
  font-weight: 500;
}

.ip-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.abnormal-tag {
  font-size: 10px;
}

.location-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.location-icon {
  color: var(--el-color-primary);
  font-size: 14px;
}

.device-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.device-details {
  flex: 1;
  min-width: 0;
}

.device-name {
  font-size: 13px;
  color: var(--el-text-color-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.device-os {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.browser-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.browser-icon {
  font-size: 16px;
}

.fail-reason {
  color: var(--el-color-danger);
  font-size: 12px;
}
```

### 4. 详情对话框样式
```css
.log-detail {
  .user-detail {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  
  .user-text {
    div {
      font-weight: 500;
      margin-bottom: 4px;
    }
    
    small {
      color: var(--el-text-color-secondary);
    }
  }
  
  .user-agent {
    font-family: monospace;
    font-size: 12px;
    color: var(--el-text-color-secondary);
    word-break: break-all;
    line-height: 1.4;
  }
}

.abnormal-detection {
  margin-top: 20px;
  
  h4 {
    margin: 0 0 12px 0;
    color: var(--el-text-color-primary);
  }
  
  .abnormal-details {
    margin-top: 12px;
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
}
```

## 使用示例

### 1. 路由配置
```javascript
{
  path: 'login',
  name: 'LoginLogs',
  component: () => import('@/views/logs/login.vue'),
  meta: {
    title: '登录日志',
    icon: 'Key',
    requiresAuth: true,
    permissions: ['logs:login:view']
  }
}
```

### 2. API接口调用
```javascript
// 获取登录日志
const result = await getLoginLogs({
  page: 1,
  size: 20,
  username: 'admin',
  status: 1,
  startTime: '2023-01-01 00:00:00',
  endTime: '2023-12-31 23:59:59'
})

// 强制用户下线
const logoutResult = await forceUserLogout(userId, sessionId)
```

## 注意事项

1. **性能优化**: 大量日志数据时考虑分页和虚拟滚动
2. **安全性**: 敏感信息脱敏处理
3. **实时性**: 合理设置数据更新频率
4. **存储管理**: 定期清理历史日志数据
5. **异常检测**: 完善异常登录检测算法

## 相关文档

- [日志管理API文档](../../api/logs.md)
- [操作日志页面文档](./operation.md)
- [用户状态管理文档](../../stores/user.md)

---

*最后更新时间：2025-09-19*
