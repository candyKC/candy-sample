# sys/notice.vue 公告管理页面文档

## 概述

sys/notice.vue是公告管理页面组件，提供系统公告的发布、编辑、删除、查看等功能，支持富文本编辑和多种公告类型。

**文件位置**: `src/views/sys/notice.vue`

## 页面功能

### 1. 公告管理功能
- 公告列表展示
- 新增公告
- 编辑公告内容
- 删除公告
- 公告搜索和筛选
- 公告发布/撤回
- 公告置顶管理
- 阅读统计

### 2. 页面结构
```vue
<template>
  <div class="notice-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>公告管理</h2>
        <p>发布和管理系统公告信息</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          发布公告
        </el-button>
        <el-button @click="refreshData">
          <el-icon><Refresh /></el-icon>
          刷新
        </el-button>
      </div>
    </div>
    
    <!-- 搜索筛选 -->
    <div class="search-container">
      <el-form :model="searchForm" inline>
        <el-form-item label="公告标题">
          <el-input
            v-model="searchForm.title"
            placeholder="请输入公告标题"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="公告类型">
          <el-select
            v-model="searchForm.type"
            placeholder="请选择类型"
            clearable
          >
            <el-option label="系统公告" :value="1" />
            <el-option label="维护通知" :value="2" />
            <el-option label="功能更新" :value="3" />
            <el-option label="重要通知" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
          >
            <el-option label="已发布" :value="1" />
            <el-option label="草稿" :value="0" />
            <el-option label="已撤回" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布时间">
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
    
    <!-- 公告表格 -->
    <div class="table-container">
      <el-table
        :data="noticeList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="title" label="公告标题" min-width="200">
          <template #default="{ row }">
            <div class="notice-title">
              <el-icon v-if="row.isTop" class="top-icon">
                <Top />
              </el-icon>
              <el-link type="primary" @click="viewNotice(row)">
                {{ row.title }}
              </el-link>
              <el-tag v-if="row.isUrgent" type="danger" size="small">紧急</el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="type" label="公告类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getTypeTagType(row.type)">
              {{ getTypeLabel(row.type) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="author" label="发布人" width="100">
          <template #default="{ row }">
            <div class="author-info">
              <el-avatar :size="24" :src="row.author?.avatar">
                <el-icon><UserFilled /></el-icon>
              </el-avatar>
              <span>{{ row.author?.name }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="readCount" label="阅读量" width="100" align="center">
          <template #default="{ row }">
            <el-link type="info" @click="viewReadStats(row)">
              {{ row.readCount || 0 }}
            </el-link>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="publishTime" label="发布时间" width="160">
          <template #default="{ row }">
            {{ row.publishTime ? formatDate(row.publishTime) : '-' }}
          </template>
        </el-table-column>
        
        <el-table-column prop="expireTime" label="过期时间" width="160">
          <template #default="{ row }">
            <span :class="{ 'expired': isExpired(row.expireTime) }">
              {{ row.expireTime ? formatDate(row.expireTime) : '永久有效' }}
            </span>
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              link
              @click="viewNotice(row)"
            >
              查看
            </el-button>
            <el-button
              type="primary"
              size="small"
              link
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 0"
              type="success"
              size="small"
              link
              @click="publishNotice(row)"
            >
              发布
            </el-button>
            <el-button
              v-if="row.status === 1"
              type="warning"
              size="small"
              link
              @click="withdrawNotice(row)"
            >
              撤回
            </el-button>
            <el-button
              type="info"
              size="small"
              link
              @click="toggleTop(row)"
            >
              {{ row.isTop ? '取消置顶' : '置顶' }}
            </el-button>
            <el-button
              type="danger"
              size="small"
              link
              @click="handleDelete(row)"
            >
              删除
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
    
    <!-- 公告表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="900px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="公告标题" prop="title">
              <el-input
                v-model="formData.title"
                placeholder="请输入公告标题"
                maxlength="100"
                show-word-limit
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="公告类型" prop="type">
              <el-select
                v-model="formData.type"
                placeholder="请选择公告类型"
                style="width: 100%;"
              >
                <el-option label="系统公告" :value="1" />
                <el-option label="维护通知" :value="2" />
                <el-option label="功能更新" :value="3" />
                <el-option label="重要通知" :value="4" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="发布时间" prop="publishTime">
              <el-date-picker
                v-model="formData.publishTime"
                type="datetime"
                placeholder="请选择发布时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="过期时间" prop="expireTime">
              <el-date-picker
                v-model="formData.expireTime"
                type="datetime"
                placeholder="请选择过期时间"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DD HH:mm:ss"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="是否置顶">
              <el-switch
                v-model="formData.isTop"
                active-text="置顶"
                inactive-text="不置顶"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否紧急">
              <el-switch
                v-model="formData.isUrgent"
                active-text="紧急"
                inactive-text="普通"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="公告内容" prop="content">
          <div class="editor-container">
            <WangEditor
              v-model="formData.content"
              :height="300"
              placeholder="请输入公告内容"
            />
          </div>
        </el-form-item>
        
        <el-form-item label="附件">
          <el-upload
            v-model:file-list="formData.attachments"
            :action="uploadUrl"
            :headers="uploadHeaders"
            multiple
            :limit="5"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :before-upload="beforeUpload"
          >
            <el-button type="primary">
              <el-icon><Upload /></el-icon>
              上传附件
            </el-button>
            <template #tip>
              <div class="el-upload__tip">
                支持上传图片、文档等文件，单个文件不超过10MB，最多5个文件
              </div>
            </template>
          </el-upload>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button @click="saveDraft" :loading="draftLoading">
          保存草稿
        </el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          {{ formData.id ? '更新' : '发布' }}
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 公告详情对话框 -->
    <el-dialog
      v-model="detailDialogVisible"
      title="公告详情"
      width="800px"
    >
      <div class="notice-detail" v-if="currentNotice">
        <div class="detail-header">
          <h3>{{ currentNotice.title }}</h3>
          <div class="detail-meta">
            <el-tag :type="getTypeTagType(currentNotice.type)">
              {{ getTypeLabel(currentNotice.type) }}
            </el-tag>
            <span class="author">发布人：{{ currentNotice.author?.name }}</span>
            <span class="time">发布时间：{{ formatDate(currentNotice.publishTime) }}</span>
            <span class="read-count">阅读量：{{ currentNotice.readCount }}</span>
          </div>
        </div>
        
        <div class="detail-content" v-html="currentNotice.content"></div>
        
        <div class="detail-attachments" v-if="currentNotice.attachments?.length">
          <h4>附件</h4>
          <div class="attachment-list">
            <div
              v-for="file in currentNotice.attachments"
              :key="file.id"
              class="attachment-item"
              @click="downloadFile(file)"
            >
              <el-icon class="file-icon">
                <Document />
              </el-icon>
              <span class="file-name">{{ file.name }}</span>
              <span class="file-size">{{ formatFileSize(file.size) }}</span>
            </div>
          </div>
        </div>
      </div>
    </el-dialog>
    
    <!-- 阅读统计对话框 -->
    <el-dialog
      v-model="statsDialogVisible"
      title="阅读统计"
      width="800px"
    >
      <div class="read-stats" v-if="readStats">
        <div class="stats-summary">
          <el-row :gutter="20">
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ readStats.totalRead }}</div>
                <div class="stat-label">总阅读量</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ readStats.todayRead }}</div>
                <div class="stat-label">今日阅读</div>
              </div>
            </el-col>
            <el-col :span="8">
              <div class="stat-item">
                <div class="stat-value">{{ readStats.uniqueRead }}</div>
                <div class="stat-label">独立访客</div>
              </div>
            </el-col>
          </el-row>
        </div>
        
        <div class="stats-chart">
          <div ref="readChartRef" style="height: 300px;"></div>
        </div>
        
        <div class="stats-table">
          <h4>阅读记录</h4>
          <el-table :data="readStats.records" max-height="300">
            <el-table-column prop="username" label="用户" />
            <el-table-column prop="readTime" label="阅读时间">
              <template #default="{ row }">
                {{ formatDate(row.readTime) }}
              </template>
            </el-table-column>
            <el-table-column prop="ip" label="IP地址" />
            <el-table-column prop="device" label="设备" />
          </el-table>
        </div>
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
  getNoticeList,
  createNotice,
  updateNotice,
  deleteNotice,
  publishNotice as publishNoticeApi,
  withdrawNotice as withdrawNoticeApi,
  toggleNoticeTop,
  getNoticeReadStats
} from '@/api/notice'
import { formatDate, formatFileSize } from '@/utils/tools'
import WangEditor from '@/components/common/WangEditor.vue'
import {
  Plus,
  Search,
  Refresh,
  Top,
  UserFilled,
  Document,
  Upload
} from '@element-plus/icons-vue'

// 响应式数据
const formRef = ref(null)
const readChartRef = ref(null)
const loading = ref(false)
const submitLoading = ref(false)
const draftLoading = ref(false)
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const statsDialogVisible = ref(false)

// 数据
const noticeList = ref([])
const currentNotice = ref(null)
const readStats = ref(null)
const selectedNotices = ref([])

// 搜索表单
const searchForm = reactive({
  title: '',
  type: null,
  status: null,
  dateRange: null
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 表单数据
const formData = reactive({
  id: null,
  title: '',
  type: 1,
  content: '',
  publishTime: null,
  expireTime: null,
  isTop: false,
  isUrgent: false,
  attachments: []
})

// 上传配置
const uploadUrl = computed(() => '/api/upload')
const uploadHeaders = computed(() => ({
  'Authorization': `Bearer ${localStorage.getItem('token')}`
}))

// 对话框标题
const dialogTitle = computed(() => {
  return formData.id ? '编辑公告' : '发布公告'
})
</script>
```

## 核心功能实现

### 1. 数据加载
```javascript
// 加载公告列表
const loadNoticeList = async () => {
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
    
    const result = await getNoticeList(params)
    if (result.status) {
      noticeList.value = result.data.list
      pagination.total = result.data.total
    }
  } catch (error) {
    console.error('加载公告列表失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}
```

### 2. 公告操作
```javascript
// 新增公告
const handleAdd = () => {
  resetForm()
  formData.publishTime = new Date().toISOString().slice(0, 19).replace('T', ' ')
  dialogVisible.value = true
}

// 编辑公告
const handleEdit = (row) => {
  Object.assign(formData, {
    id: row.id,
    title: row.title,
    type: row.type,
    content: row.content,
    publishTime: row.publishTime,
    expireTime: row.expireTime,
    isTop: row.isTop,
    isUrgent: row.isUrgent,
    attachments: row.attachments || []
  })
  
  dialogVisible.value = true
}

// 发布公告
const publishNotice = (row) => {
  ElMessageBox.confirm(
    `确定要发布公告"${row.title}"吗？`,
    '发布确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'info'
    }
  ).then(async () => {
    try {
      const result = await publishNoticeApi(row.id)
      if (result.status) {
        ElMessage.success('发布成功')
        loadNoticeList()
      } else {
        ElMessage.error(result.msg || '发布失败')
      }
    } catch (error) {
      console.error('发布公告失败:', error)
      ElMessage.error('发布失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

// 撤回公告
const withdrawNotice = (row) => {
  ElMessageBox.confirm(
    `确定要撤回公告"${row.title}"吗？`,
    '撤回确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const result = await withdrawNoticeApi(row.id)
      if (result.status) {
        ElMessage.success('撤回成功')
        loadNoticeList()
      } else {
        ElMessage.error(result.msg || '撤回失败')
      }
    } catch (error) {
      console.error('撤回公告失败:', error)
      ElMessage.error('撤回失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

// 置顶切换
const toggleTop = async (row) => {
  try {
    const result = await toggleNoticeTop(row.id, !row.isTop)
    if (result.status) {
      ElMessage.success(row.isTop ? '取消置顶成功' : '置顶成功')
      loadNoticeList()
    } else {
      ElMessage.error(result.msg || '操作失败')
    }
  } catch (error) {
    console.error('置顶操作失败:', error)
    ElMessage.error('操作失败')
  }
}
```

### 3. 工具函数
```javascript
// 获取类型标签类型
const getTypeTagType = (type) => {
  const typeMap = {
    1: 'primary',
    2: 'warning',
    3: 'success',
    4: 'danger'
  }
  return typeMap[type] || 'default'
}

// 获取类型标签
const getTypeLabel = (type) => {
  const typeMap = {
    1: '系统公告',
    2: '维护通知',
    3: '功能更新',
    4: '重要通知'
  }
  return typeMap[type] || '未知'
}

// 获取状态标签类型
const getStatusTagType = (status) => {
  const statusMap = {
    0: 'info',
    1: 'success',
    2: 'warning'
  }
  return statusMap[status] || 'default'
}

// 获取状态标签
const getStatusLabel = (status) => {
  const statusMap = {
    0: '草稿',
    1: '已发布',
    2: '已撤回'
  }
  return statusMap[status] || '未知'
}

// 检查是否过期
const isExpired = (expireTime) => {
  if (!expireTime) return false
  return new Date(expireTime) < new Date()
}
```

### 4. 文件上传
```javascript
// 上传成功处理
const handleUploadSuccess = (response, file) => {
  if (response.status) {
    ElMessage.success('上传成功')
    formData.attachments.push({
      id: response.data.id,
      name: file.name,
      url: response.data.url,
      size: file.size
    })
  } else {
    ElMessage.error(response.msg || '上传失败')
  }
}

// 上传错误处理
const handleUploadError = (error) => {
  console.error('上传失败:', error)
  ElMessage.error('上传失败')
}

// 上传前检查
const beforeUpload = (file) => {
  const isLt10M = file.size / 1024 / 1024 < 10
  if (!isLt10M) {
    ElMessage.error('文件大小不能超过10MB')
  }
  return isLt10M
}

// 下载文件
const downloadFile = (file) => {
  const link = document.createElement('a')
  link.href = file.url
  link.download = file.name
  link.click()
}
```

### 5. 阅读统计
```javascript
// 查看阅读统计
const viewReadStats = async (notice) => {
  currentNotice.value = notice
  
  try {
    const result = await getNoticeReadStats(notice.id)
    if (result.status) {
      readStats.value = result.data
      statsDialogVisible.value = true
      
      // 等待对话框渲染完成后绘制图表
      await nextTick()
      renderReadChart()
    }
  } catch (error) {
    console.error('加载阅读统计失败:', error)
    ElMessage.error('加载统计数据失败')
  }
}

// 渲染阅读统计图表
const renderReadChart = () => {
  if (!readChartRef.value || !readStats.value) return
  
  const chart = echarts.init(readChartRef.value)
  
  const option = {
    title: {
      text: '阅读趋势'
    },
    tooltip: {
      trigger: 'axis'
    },
    xAxis: {
      type: 'category',
      data: readStats.value.chartData.map(item => item.date)
    },
    yAxis: {
      type: 'value'
    },
    series: [{
      name: '阅读量',
      type: 'line',
      data: readStats.value.chartData.map(item => item.count),
      smooth: true,
      areaStyle: {}
    }]
  }
  
  chart.setOption(option)
}
```

## 样式定义

### 1. 页面布局样式
```css
.notice-container {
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

### 2. 表格样式
```css
.table-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.notice-title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.top-icon {
  color: var(--el-color-danger);
}

.author-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.expired {
  color: var(--el-color-danger);
}
```

### 3. 详情对话框样式
```css
.notice-detail {
  .detail-header {
    margin-bottom: 20px;
    padding-bottom: 16px;
    border-bottom: 1px solid var(--el-border-color);
    
    h3 {
      margin: 0 0 12px 0;
      color: var(--el-text-color-primary);
    }
    
    .detail-meta {
      display: flex;
      align-items: center;
      gap: 16px;
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }
  }
  
  .detail-content {
    line-height: 1.6;
    margin-bottom: 20px;
  }
  
  .detail-attachments {
    h4 {
      margin: 0 0 12px 0;
      color: var(--el-text-color-primary);
    }
    
    .attachment-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .attachment-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: var(--el-fill-color-lighter);
      border-radius: 6px;
      cursor: pointer;
      transition: background-color 0.2s ease;
      
      &:hover {
        background: var(--el-fill-color-light);
      }
      
      .file-icon {
        color: var(--el-color-primary);
      }
      
      .file-name {
        flex: 1;
        font-weight: 500;
      }
      
      .file-size {
        font-size: 12px;
        color: var(--el-text-color-secondary);
      }
    }
  }
}
```

### 4. 统计样式
```css
.read-stats {
  .stats-summary {
    margin-bottom: 20px;
    
    .stat-item {
      text-align: center;
      padding: 20px;
      background: var(--el-fill-color-lighter);
      border-radius: 8px;
      
      .stat-value {
        font-size: 24px;
        font-weight: bold;
        color: var(--el-color-primary);
        margin-bottom: 8px;
      }
      
      .stat-label {
        font-size: 14px;
        color: var(--el-text-color-secondary);
      }
    }
  }
  
  .stats-chart {
    margin-bottom: 20px;
  }
  
  .stats-table {
    h4 {
      margin: 0 0 12px 0;
      color: var(--el-text-color-primary);
    }
  }
}
```

### 5. 编辑器样式
```css
.editor-container {
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  overflow: hidden;
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  loadNoticeList()
})
```

## 使用示例

### 1. 路由配置
```javascript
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
}
```

### 2. API接口调用
```javascript
// 获取公告列表
const result = await getNoticeList({
  page: 1,
  size: 20,
  title: '系统维护',
  type: 2,
  status: 1
})

// 发布公告
const publishResult = await publishNoticeApi(noticeId)
```

## 注意事项

1. **权限控制**: 根据用户权限显示不同的操作按钮
2. **内容安全**: 富文本内容需要进行XSS过滤
3. **文件管理**: 及时清理无用的上传文件
4. **过期处理**: 自动处理过期公告的显示
5. **通知推送**: 重要公告可以推送通知给用户

## 相关文档

- [公告管理API文档](../../api/notice.md)
- [富文本编辑器组件文档](../../components/common/WangEditor.md)
- [文件上传组件文档](../../components/common/Upload.md)

---

*最后更新时间：2025-09-19*
