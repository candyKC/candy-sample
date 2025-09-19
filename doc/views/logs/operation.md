# logs/operation.vue 操作日志页面文档

## 概述

logs/operation.vue是操作日志页面组件，提供用户操作记录的查看、搜索、筛选、统计分析等功能，帮助管理员监控系统操作和审计。

**文件位置**: `src/views/logs/operation.vue`

## 页面功能

### 1. 操作日志管理功能
- 操作日志列表展示
- 多维度搜索筛选
- 操作统计分析
- 日志详情查看
- 数据导出功能
- 操作轨迹追踪
- 风险操作监控

### 2. 页面结构
```vue
<template>
  <div class="operation-logs-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>操作日志</h2>
        <p>查看和分析用户操作记录</p>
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
        <el-button @click="showAnalysis">
          <el-icon><DataAnalysis /></el-icon>
          统计分析
        </el-button>
      </div>
    </div>
    
    <!-- 统计概览 -->
    <div class="stats-overview">
      <el-row :gutter="20">
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon primary">
              <el-icon><Operation /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.totalCount }}</div>
              <div class="stat-label">总操作数</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon success">
              <el-icon><SuccessFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.successCount }}</div>
              <div class="stat-label">成功操作</div>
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
              <div class="stat-label">失败操作</div>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-card">
            <div class="stat-icon warning">
              <el-icon><WarningFilled /></el-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats.riskCount }}</div>
              <div class="stat-label">风险操作</div>
            </div>
          </div>
        </el-col>
      </el-row>
    </div>
    
    <!-- 搜索筛选 -->
    <div class="search-container">
      <el-form :model="searchForm" inline>
        <el-form-item label="操作用户">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入用户名"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="操作模块">
          <el-select
            v-model="searchForm.module"
            placeholder="请选择模块"
            clearable
          >
            <el-option
              v-for="module in moduleOptions"
              :key="module.value"
              :label="module.label"
              :value="module.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select
            v-model="searchForm.action"
            placeholder="请选择操作类型"
            clearable
          >
            <el-option
              v-for="action in actionOptions"
              :key="action.value"
              :label="action.label"
              :value="action.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="操作状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="成功" :value="1" />
            <el-option label="失败" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作时间">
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
    
    <!-- 操作日志表格 -->
    <div class="table-container">
      <el-table
        :data="logList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="username" label="操作用户" width="120">
          <template #default="{ row }">
            <div class="user-info">
              <el-avatar :size="24" :src="row.avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <span class="username">{{ row.username }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="module" label="操作模块" width="100">
          <template #default="{ row }">
            <el-tag :type="getModuleTagType(row.module)">
              {{ getModuleLabel(row.module) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="action" label="操作类型" width="100">
          <template #default="{ row }">
            <div class="action-info">
              <el-icon class="action-icon">
                <component :is="getActionIcon(row.action)" />
              </el-icon>
              <span>{{ getActionLabel(row.action) }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="target" label="操作对象" width="150">
          <template #default="{ row }">
            <div class="target-info">
              <span class="target-type">{{ row.targetType }}</span>
              <span class="target-name">{{ row.targetName }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="操作状态" width="100" align="center">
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
                v-if="row.isRisk" 
                type="warning" 
                size="small"
                class="risk-tag"
              >
                风险
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="location" label="操作地点" width="120">
          <template #default="{ row }">
            <div class="location-info">
              <el-icon class="location-icon"><Location /></el-icon>
              <span>{{ row.location || '未知' }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="duration" label="耗时" width="80" align="center">
          <template #default="{ row }">
            <span class="duration" :class="getDurationClass(row.duration)">
              {{ formatDuration(row.duration) }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column prop="operateTime" label="操作时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.operateTime) }}
          </template>
        </el-table-column>
        
        <el-table-column prop="description" label="操作描述" min-width="200">
          <template #default="{ row }">
            <div class="description">
              {{ row.description }}
              <el-button 
                v-if="row.hasDetail" 
                type="primary" 
                size="small" 
                link
                @click="viewDetail(row)"
              >
                查看详情
              </el-button>
            </div>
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
              v-if="row.canRevert"
              type="warning"
              size="small"
              link
              @click="revertOperation(row)"
            >
              回滚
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
    
    <!-- 操作详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="操作日志详情"
      width="900px"
    >
      <div class="log-detail" v-if="currentLog">
        <el-tabs v-model="activeTab">
          <el-tab-pane label="基本信息" name="basic">
            <el-descriptions :column="2" border>
              <el-descriptions-item label="操作用户">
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
              
              <el-descriptions-item label="操作状态">
                <el-tag :type="currentLog.status === 1 ? 'success' : 'danger'">
                  {{ currentLog.status === 1 ? '成功' : '失败' }}
                </el-tag>
              </el-descriptions-item>
              
              <el-descriptions-item label="操作模块">
                {{ getModuleLabel(currentLog.module) }}
              </el-descriptions-item>
              
              <el-descriptions-item label="操作类型">
                {{ getActionLabel(currentLog.action) }}
              </el-descriptions-item>
              
              <el-descriptions-item label="操作对象">
                {{ currentLog.targetType }}: {{ currentLog.targetName }}
              </el-descriptions-item>
              
              <el-descriptions-item label="操作耗时">
                {{ formatDuration(currentLog.duration) }}
              </el-descriptions-item>
              
              <el-descriptions-item label="IP地址">
                {{ currentLog.ip }}
              </el-descriptions-item>
              
              <el-descriptions-item label="操作地点">
                {{ currentLog.location || '未知' }}
              </el-descriptions-item>
              
              <el-descriptions-item label="操作时间">
                {{ formatDate(currentLog.operateTime) }}
              </el-descriptions-item>
              
              <el-descriptions-item label="失败原因" v-if="currentLog.status === 0">
                {{ currentLog.errorMessage || '未知错误' }}
              </el-descriptions-item>
              
              <el-descriptions-item label="操作描述" span="2">
                {{ currentLog.description }}
              </el-descriptions-item>
            </el-descriptions>
          </el-tab-pane>
          
          <el-tab-pane label="请求参数" name="request" v-if="currentLog.requestData">
            <div class="json-viewer">
              <pre>{{ formatJson(currentLog.requestData) }}</pre>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="响应数据" name="response" v-if="currentLog.responseData">
            <div class="json-viewer">
              <pre>{{ formatJson(currentLog.responseData) }}</pre>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="变更记录" name="changes" v-if="currentLog.changes">
            <div class="changes-viewer">
              <el-table :data="currentLog.changes" border>
                <el-table-column prop="field" label="字段" width="150" />
                <el-table-column prop="oldValue" label="原值" width="200">
                  <template #default="{ row }">
                    <span class="old-value">{{ row.oldValue || '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="newValue" label="新值" width="200">
                  <template #default="{ row }">
                    <span class="new-value">{{ row.newValue || '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column prop="fieldType" label="字段类型" width="100" />
              </el-table>
            </div>
          </el-tab-pane>
          
          <el-tab-pane label="风险分析" name="risk" v-if="currentLog.riskAnalysis">
            <div class="risk-analysis">
              <el-alert
                :title="currentLog.riskAnalysis.title"
                :description="currentLog.riskAnalysis.description"
                :type="currentLog.riskAnalysis.level"
                show-icon
                :closable="false"
              />
              <div class="risk-factors">
                <h4>风险因素</h4>
                <el-tag
                  v-for="factor in currentLog.riskAnalysis.factors"
                  :key="factor"
                  type="warning"
                  size="small"
                >
                  {{ factor }}
                </el-tag>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
    
    <!-- 统计分析对话框 -->
    <el-dialog
      v-model="analysisDialogVisible"
      title="操作统计分析"
      width="1000px"
    >
      <div class="analysis-content">
        <el-row :gutter="20">
          <el-col :span="12">
            <div class="chart-container">
              <h4>操作类型分布</h4>
              <div ref="actionChartRef" class="chart"></div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="chart-container">
              <h4>操作趋势</h4>
              <div ref="trendChartRef" class="chart"></div>
            </div>
          </el-col>
        </el-row>
        <el-row :gutter="20" style="margin-top: 20px;">
          <el-col :span="12">
            <div class="chart-container">
              <h4>用户操作排行</h4>
              <div ref="userChartRef" class="chart"></div>
            </div>
          </el-col>
          <el-col :span="12">
            <div class="chart-container">
              <h4>模块操作分布</h4>
              <div ref="moduleChartRef" class="chart"></div>
            </div>
          </el-col>
        </el-row>
      </div>
    </el-dialog>
  </div>
</template>
```

### 3. 脚本逻辑
```vue
<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import * as echarts from 'echarts'
import {
  getOperationLogs,
  getOperationStats,
  exportOperationLogs,
  revertOperationLog,
  getOperationAnalysis
} from '@/api/logs'
import { formatDate, formatDuration } from '@/utils/tools'
import {
  Refresh,
  Download,
  Search,
  DataAnalysis,
  Operation,
  SuccessFilled,
  CircleCloseFilled,
  WarningFilled,
  UserFilled,
  Location
} from '@element-plus/icons-vue'

// 响应式数据
const loading = ref(false)
const detailDialogVisible = ref(false)
const analysisDialogVisible = ref(false)
const currentLog = ref(null)
const activeTab = ref('basic')
const selectedLogs = ref([])

// 图表引用
const actionChartRef = ref(null)
const trendChartRef = ref(null)
const userChartRef = ref(null)
const moduleChartRef = ref(null)

// 日志数据
const logList = ref([])
const stats = ref({
  totalCount: 0,
  successCount: 0,
  failCount: 0,
  riskCount: 0
})

// 搜索表单
const searchForm = reactive({
  username: '',
  module: '',
  action: '',
  status: null,
  dateRange: null
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 选项数据
const moduleOptions = ref([
  { label: '用户管理', value: 'user' },
  { label: '角色管理', value: 'role' },
  { label: '部门管理', value: 'department' },
  { label: '菜单管理', value: 'menu' },
  { label: '系统设置', value: 'system' },
  { label: '日志管理', value: 'log' }
])

const actionOptions = ref([
  { label: '新增', value: 'create' },
  { label: '修改', value: 'update' },
  { label: '删除', value: 'delete' },
  { label: '查询', value: 'select' },
  { label: '导入', value: 'import' },
  { label: '导出', value: 'export' },
  { label: '登录', value: 'login' },
  { label: '退出', value: 'logout' }
])
</script>
```

## 核心功能实现

### 1. 数据加载和处理
```javascript
// 加载操作日志
const loadOperationLogs = async () => {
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
    
    const result = await getOperationLogs(params)
    if (result.status) {
      logList.value = result.data.list
      pagination.total = result.data.total
      
      // 分析风险操作
      analyzeRiskOperations()
    }
  } catch (error) {
    console.error('加载操作日志失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 加载统计数据
const loadStats = async () => {
  try {
    const result = await getOperationStats()
    if (result.status) {
      stats.value = result.data
    }
  } catch (error) {
    console.error('加载统计数据失败:', error)
  }
}

// 分析风险操作
const analyzeRiskOperations = () => {
  logList.value.forEach(log => {
    const riskInfo = analyzeOperationRisk(log)
    if (riskInfo.isRisk) {
      log.isRisk = true
      log.riskAnalysis = riskInfo
    }
  })
}

// 操作风险分析
const analyzeOperationRisk = (log) => {
  const riskFactors = []
  let riskLevel = 'info'
  
  // 检查敏感操作
  const sensitiveActions = ['delete', 'export', 'import']
  if (sensitiveActions.includes(log.action)) {
    riskFactors.push('敏感操作')
    riskLevel = 'warning'
  }
  
  // 检查批量操作
  if (log.description && log.description.includes('批量')) {
    riskFactors.push('批量操作')
    riskLevel = 'warning'
  }
  
  // 检查异常时间
  const operateHour = new Date(log.operateTime).getHours()
  if (operateHour < 6 || operateHour > 22) {
    riskFactors.push('异常时间操作')
    riskLevel = 'warning'
  }
  
  // 检查异常IP
  if (log.ip && !log.user?.trustedIps?.includes(log.ip)) {
    riskFactors.push('异常IP操作')
    riskLevel = 'danger'
  }
  
  // 检查操作频率
  if (log.operationCount > 100) {
    riskFactors.push('高频操作')
    riskLevel = 'danger'
  }
  
  return {
    isRisk: riskFactors.length > 0,
    level: riskLevel,
    title: '检测到风险操作',
    description: `发现以下风险因素：${riskFactors.join('、')}`,
    factors: riskFactors
  }
}
```

### 2. 工具函数
```javascript
// 获取模块标签类型
const getModuleTagType = (module) => {
  const typeMap = {
    user: 'primary',
    role: 'success',
    department: 'info',
    menu: 'warning',
    system: 'danger',
    log: 'default'
  }
  return typeMap[module] || 'default'
}

// 获取模块标签
const getModuleLabel = (module) => {
  const option = moduleOptions.value.find(opt => opt.value === module)
  return option ? option.label : module
}

// 获取操作图标
const getActionIcon = (action) => {
  const iconMap = {
    create: 'Plus',
    update: 'Edit',
    delete: 'Delete',
    select: 'Search',
    import: 'Upload',
    export: 'Download',
    login: 'Key',
    logout: 'SwitchButton'
  }
  return iconMap[action] || 'Operation'
}

// 获取操作标签
const getActionLabel = (action) => {
  const option = actionOptions.value.find(opt => opt.value === action)
  return option ? option.label : action
}

// 获取耗时样式类
const getDurationClass = (duration) => {
  if (duration < 1000) return 'duration-fast'
  if (duration < 5000) return 'duration-normal'
  return 'duration-slow'
}

// 格式化耗时
const formatDuration = (duration) => {
  if (duration < 1000) return `${duration}ms`
  return `${(duration / 1000).toFixed(2)}s`
}

// 格式化JSON
const formatJson = (data) => {
  try {
    return JSON.stringify(data, null, 2)
  } catch (error) {
    return String(data)
  }
}
```

### 3. 操作功能
```javascript
// 查看详情
const viewDetail = (log) => {
  currentLog.value = log
  activeTab.value = 'basic'
  detailDialogVisible.value = true
}

// 回滚操作
const revertOperation = (log) => {
  ElMessageBox.confirm(
    `确定要回滚操作"${log.description}"吗？此操作不可撤销！`,
    '回滚确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const result = await revertOperationLog(log.id)
      if (result.status) {
        ElMessage.success('操作回滚成功')
        loadOperationLogs()
      } else {
        ElMessage.error(result.msg || '回滚失败')
      }
    } catch (error) {
      console.error('回滚操作失败:', error)
      ElMessage.error('回滚失败')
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
    
    const result = await exportOperationLogs(params)
    if (result.status) {
      // 下载文件
      const blob = new Blob([result.data], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `操作日志_${formatDate(new Date(), 'YYYY-MM-DD')}.xlsx`
      link.click()
      window.URL.revokeObjectURL(url)
      
      ElMessage.success('导出成功')
    }
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}
```

### 4. 统计分析
```javascript
// 显示统计分析
const showAnalysis = async () => {
  analysisDialogVisible.value = true
  
  // 等待对话框渲染完成
  await nextTick()
  
  // 加载分析数据并渲染图表
  loadAnalysisData()
}

// 加载分析数据
const loadAnalysisData = async () => {
  try {
    const result = await getOperationAnalysis()
    if (result.status) {
      const data = result.data
      
      // 渲染各种图表
      renderActionChart(data.actionStats)
      renderTrendChart(data.trendStats)
      renderUserChart(data.userStats)
      renderModuleChart(data.moduleStats)
    }
  } catch (error) {
    console.error('加载分析数据失败:', error)
  }
}

// 渲染操作类型分布图
const renderActionChart = (data) => {
  const chart = echarts.init(actionChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item',
      formatter: '{a} <br/>{b}: {c} ({d}%)'
    },
    series: [{
      name: '操作类型',
      type: 'pie',
      radius: '70%',
      data: data.map(item => ({
        name: getActionLabel(item.action),
        value: item.count
      })),
      emphasis: {
        itemStyle: {
          shadowBlur: 10,
          shadowOffsetX: 0,
          shadowColor: 'rgba(0, 0, 0, 0.5)'
        }
      }
    }]
  }
  
  chart.setOption(option)
}

// 渲染操作趋势图
const renderTrendChart = (data) => {
  const chart = echarts.init(trendChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: data.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [{
      name: '操作次数',
      type: 'line',
      data: data.map(item => item.count),
      smooth: true,
      areaStyle: {}
    }]
  }
  
  chart.setOption(option)
}

// 渲染用户操作排行图
const renderUserChart = (data) => {
  const chart = echarts.init(userChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'axis',
      axisPointer: {
        type: 'shadow'
      }
    },
    xAxis: {
      type: 'value'
    },
    yAxis: {
      type: 'category',
      data: data.map(item => item.username)
    },
    series: [{
      name: '操作次数',
      type: 'bar',
      data: data.map(item => item.count)
    }]
  }
  
  chart.setOption(option)
}

// 渲染模块操作分布图
const renderModuleChart = (data) => {
  const chart = echarts.init(moduleChartRef.value)
  
  const option = {
    tooltip: {
      trigger: 'item'
    },
    series: [{
      name: '模块操作',
      type: 'pie',
      radius: ['40%', '70%'],
      data: data.map(item => ({
        name: getModuleLabel(item.module),
        value: item.count
      }))
    }]
  }
  
  chart.setOption(option)
}
```

### 5. 搜索和分页
```javascript
// 处理搜索
const handleSearch = () => {
  pagination.page = 1
  loadOperationLogs()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    username: '',
    module: '',
    action: '',
    status: null,
    dateRange: null
  })
  pagination.page = 1
  loadOperationLogs()
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.size = size
  pagination.page = 1
  loadOperationLogs()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadOperationLogs()
}

// 选择变化处理
const handleSelectionChange = (selection) => {
  selectedLogs.value = selection
}

// 刷新数据
const refreshData = () => {
  loadOperationLogs()
  loadStats()
}
```

## 样式定义

### 1. 页面布局样式
```css
.operation-logs-container {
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
.stats-overview {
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
  
  &.primary {
    background: var(--el-color-primary);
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

.action-info {
  display: flex;
  align-items: center;
  gap: 4px;
}

.action-icon {
  font-size: 14px;
  color: var(--el-color-primary);
}

.target-info {
  .target-type {
    font-size: 12px;
    color: var(--el-text-color-secondary);
    display: block;
  }
  
  .target-name {
    font-weight: 500;
  }
}

.ip-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.risk-tag {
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

.duration {
  font-family: monospace;
  
  &.duration-fast {
    color: var(--el-color-success);
  }
  
  &.duration-normal {
    color: var(--el-color-warning);
  }
  
  &.duration-slow {
    color: var(--el-color-danger);
  }
}

.description {
  line-height: 1.4;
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
}

.json-viewer {
  pre {
    background: var(--el-fill-color-lighter);
    padding: 16px;
    border-radius: 6px;
    font-size: 12px;
    line-height: 1.4;
    overflow-x: auto;
    max-height: 400px;
  }
}

.changes-viewer {
  .old-value {
    color: var(--el-color-danger);
    text-decoration: line-through;
  }
  
  .new-value {
    color: var(--el-color-success);
    font-weight: 500;
  }
}

.risk-analysis {
  .risk-factors {
    margin-top: 16px;
    
    h4 {
      margin: 0 0 12px 0;
      color: var(--el-text-color-primary);
    }
    
    .el-tag {
      margin-right: 8px;
      margin-bottom: 8px;
    }
  }
}
```

### 5. 统计分析样式
```css
.analysis-content {
  .chart-container {
    background: white;
    border-radius: 8px;
    padding: 16px;
    
    h4 {
      margin: 0 0 16px 0;
      color: var(--el-text-color-primary);
      text-align: center;
    }
    
    .chart {
      height: 300px;
    }
  }
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  loadOperationLogs()
  loadStats()
})
```

## 使用示例

### 1. 路由配置
```javascript
{
  path: 'operation',
  name: 'OperationLogs',
  component: () => import('@/views/logs/operation.vue'),
  meta: {
    title: '操作日志',
    icon: 'Operation',
    requiresAuth: true,
    permissions: ['logs:operation:view']
  }
}
```

### 2. API接口调用
```javascript
// 获取操作日志
const result = await getOperationLogs({
  page: 1,
  size: 20,
  username: 'admin',
  module: 'user',
  action: 'create',
  status: 1
})

// 回滚操作
const revertResult = await revertOperationLog(logId)
```

## 注意事项

1. **性能优化**: 大量日志数据时考虑分页和索引优化
2. **安全性**: 敏感操作数据脱敏处理
3. **存储管理**: 定期归档和清理历史日志
4. **审计合规**: 确保日志记录符合审计要求
5. **实时监控**: 关键操作实时告警和通知

## 相关文档

- [日志管理API文档](../../api/logs.md)
- [登录日志页面文档](./login.md)
- [用户状态管理文档](../../stores/user.md)

---

*最后更新时间：2025-09-19*
