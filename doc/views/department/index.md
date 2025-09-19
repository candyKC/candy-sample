# department/index.vue 部门管理页面文档

## 概述

department/index.vue是部门管理页面组件，提供部门的增删改查、层级管理、权限配置等功能。

**文件位置**: `src/views/department/index.vue`

## 页面功能

### 1. 部门管理功能
- 部门列表展示（树形结构）
- 新增部门
- 编辑部门信息
- 删除部门
- 部门搜索和筛选
- 部门层级管理
- 批量操作

### 2. 页面结构
```vue
<template>
  <div class="department-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>部门管理</h2>
        <p>管理组织架构和部门信息</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增部门
        </el-button>
        <el-button @click="expandAll">
          <el-icon><Expand /></el-icon>
          展开全部
        </el-button>
        <el-button @click="collapseAll">
          <el-icon><Fold /></el-icon>
          折叠全部
        </el-button>
      </div>
    </div>
    
    <!-- 搜索筛选 -->
    <div class="search-container">
      <el-form :model="searchForm" inline>
        <el-form-item label="部门名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入部门名称"
            clearable
            @input="handleSearch"
          />
        </el-form-item>
        <el-form-item label="部门状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
            @change="handleSearch"
          >
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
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
    
    <!-- 部门树表格 -->
    <div class="table-container">
      <el-table
        ref="tableRef"
        :data="departmentTree"
        row-key="id"
        :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
        :default-expand-all="false"
        v-loading="loading"
      >
        <el-table-column prop="name" label="部门名称" min-width="200">
          <template #default="{ row }">
            <div class="department-name">
              <el-icon v-if="row.icon" class="department-icon">
                <component :is="row.icon" />
              </el-icon>
              <span>{{ row.name }}</span>
              <el-tag v-if="row.level === 1" type="primary" size="small">
                顶级部门
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="code" label="部门编码" width="120" />
        
        <el-table-column prop="manager" label="部门负责人" width="120">
          <template #default="{ row }">
            <span v-if="row.manager">{{ row.manager.name }}</span>
            <span v-else class="text-placeholder">未设置</span>
          </template>
        </el-table-column>
        
        <el-table-column prop="employeeCount" label="员工数量" width="100" align="center">
          <template #default="{ row }">
            <el-link type="primary" @click="viewEmployees(row)">
              {{ row.employeeCount || 0 }}
            </el-link>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        
        <el-table-column prop="createTime" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="handleAdd(row)"
            >
              新增下级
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
              type="danger"
              size="small"
              link
              @click="handleDelete(row)"
              :disabled="row.children && row.children.length > 0"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 部门表单对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="上级部门" prop="parentId">
          <el-tree-select
            v-model="formData.parentId"
            :data="departmentTreeOptions"
            :props="{ label: 'name', value: 'id' }"
            placeholder="请选择上级部门"
            clearable
            check-strictly
          />
        </el-form-item>
        
        <el-form-item label="部门名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入部门名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="部门编码" prop="code">
          <el-input
            v-model="formData.code"
            placeholder="请输入部门编码"
            maxlength="20"
          />
        </el-form-item>
        
        <el-form-item label="部门图标" prop="icon">
          <el-select
            v-model="formData.icon"
            placeholder="请选择图标"
            clearable
            filterable
          >
            <el-option
              v-for="icon in iconOptions"
              :key="icon.value"
              :label="icon.label"
              :value="icon.value"
            >
              <div class="icon-option">
                <el-icon>
                  <component :is="icon.value" />
                </el-icon>
                <span>{{ icon.label }}</span>
              </div>
            </el-option>
          </el-select>
        </el-form-item>
        
        <el-form-item label="部门负责人" prop="managerId">
          <el-select
            v-model="formData.managerId"
            placeholder="请选择负责人"
            clearable
            filterable
            remote
            :remote-method="searchEmployees"
            :loading="employeeLoading"
          >
            <el-option
              v-for="employee in employeeOptions"
              :key="employee.id"
              :label="employee.name"
              :value="employee.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="联系电话" prop="phone">
          <el-input
            v-model="formData.phone"
            placeholder="请输入联系电话"
            maxlength="20"
          />
        </el-form-item>
        
        <el-form-item label="部门邮箱" prop="email">
          <el-input
            v-model="formData.email"
            placeholder="请输入部门邮箱"
            maxlength="50"
          />
        </el-form-item>
        
        <el-form-item label="排序" prop="sort">
          <el-input-number
            v-model="formData.sort"
            :min="0"
            :max="999"
            placeholder="排序值"
          />
        </el-form-item>
        
        <el-form-item label="部门描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入部门描述"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 员工列表对话框 -->
    <el-dialog
      v-model="employeeDialogVisible"
      title="部门员工"
      width="800px"
    >
      <el-table :data="departmentEmployees" v-loading="employeeListLoading">
        <el-table-column prop="name" label="姓名" />
        <el-table-column prop="position" label="职位" />
        <el-table-column prop="phone" label="电话" />
        <el-table-column prop="email" label="邮箱" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'">
              {{ row.status === 1 ? '在职' : '离职' }}
            </el-tag>
          </template>
        </el-table-column>
      </el-table>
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
  getDepartmentTree,
  createDepartment,
  updateDepartment,
  deleteDepartment,
  getDepartmentEmployees,
  searchEmployees as searchEmployeesApi
} from '@/api/department'
import { formatDate } from '@/utils/tools'
import {
  Plus,
  Search,
  Refresh,
  Expand,
  Fold
} from '@element-plus/icons-vue'

// 响应式数据
const tableRef = ref(null)
const formRef = ref(null)
const loading = ref(false)
const submitLoading = ref(false)
const employeeLoading = ref(false)
const employeeListLoading = ref(false)
const dialogVisible = ref(false)
const employeeDialogVisible = ref(false)

// 部门数据
const departmentTree = ref([])
const departmentTreeOptions = ref([])

// 搜索表单
const searchForm = reactive({
  name: '',
  status: null
})

// 表单数据
const formData = reactive({
  id: null,
  parentId: null,
  name: '',
  code: '',
  icon: '',
  managerId: null,
  phone: '',
  email: '',
  sort: 0,
  description: '',
  status: 1
})

// 员工相关数据
const employeeOptions = ref([])
const departmentEmployees = ref([])
const currentDepartment = ref(null)

// 对话框标题
const dialogTitle = computed(() => {
  return formData.id ? '编辑部门' : '新增部门'
})
</script>
```

## 核心功能实现

### 1. 数据加载
```javascript
// 加载部门树
const loadDepartmentTree = async () => {
  try {
    loading.value = true
    const result = await getDepartmentTree(searchForm)
    if (result.status) {
      departmentTree.value = result.data
      // 生成树选择器选项
      generateTreeOptions()
    }
  } catch (error) {
    console.error('加载部门树失败:', error)
    ElMessage.error('加载部门数据失败')
  } finally {
    loading.value = false
  }
}

// 生成树选择器选项
const generateTreeOptions = () => {
  const options = []
  
  const traverse = (nodes, level = 0) => {
    nodes.forEach(node => {
      options.push({
        id: node.id,
        name: node.name,
        level,
        disabled: node.id === formData.id // 不能选择自己作为父级
      })
      
      if (node.children && node.children.length > 0) {
        traverse(node.children, level + 1)
      }
    })
  }
  
  // 添加根节点选项
  options.push({ id: null, name: '顶级部门', level: 0 })
  traverse(departmentTree.value)
  
  departmentTreeOptions.value = options
}
```

### 2. 搜索和筛选
```javascript
// 处理搜索
const handleSearch = debounce(() => {
  loadDepartmentTree()
}, 300)

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    name: '',
    status: null
  })
  loadDepartmentTree()
}

// 防抖函数
const debounce = (func, delay) => {
  let timeoutId
  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func.apply(this, args), delay)
  }
}
```

### 3. 部门操作
```javascript
// 新增部门
const handleAdd = (parent = null) => {
  resetForm()
  if (parent) {
    formData.parentId = parent.id
  }
  dialogVisible.value = true
}

// 编辑部门
const handleEdit = (row) => {
  Object.assign(formData, {
    id: row.id,
    parentId: row.parentId,
    name: row.name,
    code: row.code,
    icon: row.icon,
    managerId: row.managerId,
    phone: row.phone,
    email: row.email,
    sort: row.sort,
    description: row.description,
    status: row.status
  })
  
  // 加载负责人信息
  if (row.manager) {
    employeeOptions.value = [row.manager]
  }
  
  dialogVisible.value = true
}

// 删除部门
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除部门"${row.name}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const result = await deleteDepartment(row.id)
      if (result.status) {
        ElMessage.success('删除成功')
        loadDepartmentTree()
      } else {
        ElMessage.error(result.msg || '删除失败')
      }
    } catch (error) {
      console.error('删除部门失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 状态切换
const handleStatusChange = async (row) => {
  try {
    const result = await updateDepartment(row.id, { status: row.status })
    if (result.status) {
      ElMessage.success('状态更新成功')
    } else {
      // 恢复原状态
      row.status = row.status === 1 ? 0 : 1
      ElMessage.error(result.msg || '状态更新失败')
    }
  } catch (error) {
    console.error('更新状态失败:', error)
    // 恢复原状态
    row.status = row.status === 1 ? 0 : 1
    ElMessage.error('状态更新失败')
  }
}
```

### 4. 表单提交
```javascript
// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 2, max: 50, message: '部门名称长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入部门编码', trigger: 'blur' },
    { pattern: /^[A-Z0-9_]+$/, message: '部门编码只能包含大写字母、数字和下划线', trigger: 'blur' }
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' }
  ]
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    submitLoading.value = true
    
    const apiMethod = formData.id ? updateDepartment : createDepartment
    const params = formData.id ? [formData.id, formData] : [formData]
    
    const result = await apiMethod(...params)
    
    if (result.status) {
      ElMessage.success(formData.id ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadDepartmentTree()
    } else {
      ElMessage.error(result.msg || '操作失败')
    }
  } catch (error) {
    if (error.fields) {
      // 表单验证错误
      console.log('表单验证失败:', error.fields)
    } else {
      console.error('提交失败:', error)
      ElMessage.error('操作失败')
    }
  } finally {
    submitLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    id: null,
    parentId: null,
    name: '',
    code: '',
    icon: '',
    managerId: null,
    phone: '',
    email: '',
    sort: 0,
    description: '',
    status: 1
  })
  
  employeeOptions.value = []
  
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}
```

### 5. 员工管理
```javascript
// 搜索员工
const searchEmployees = async (query) => {
  if (!query) {
    employeeOptions.value = []
    return
  }
  
  try {
    employeeLoading.value = true
    const result = await searchEmployeesApi({ keyword: query })
    if (result.status) {
      employeeOptions.value = result.data
    }
  } catch (error) {
    console.error('搜索员工失败:', error)
  } finally {
    employeeLoading.value = false
  }
}

// 查看部门员工
const viewEmployees = async (department) => {
  currentDepartment.value = department
  
  try {
    employeeListLoading.value = true
    const result = await getDepartmentEmployees(department.id)
    if (result.status) {
      departmentEmployees.value = result.data
      employeeDialogVisible.value = true
    }
  } catch (error) {
    console.error('加载部门员工失败:', error)
    ElMessage.error('加载员工数据失败')
  } finally {
    employeeListLoading.value = false
  }
}
```

### 6. 树操作
```javascript
// 展开全部
const expandAll = () => {
  const expandKeys = []
  
  const traverse = (nodes) => {
    nodes.forEach(node => {
      expandKeys.push(node.id)
      if (node.children && node.children.length > 0) {
        traverse(node.children)
      }
    })
  }
  
  traverse(departmentTree.value)
  
  // 设置展开的节点
  if (tableRef.value) {
    expandKeys.forEach(key => {
      tableRef.value.toggleRowExpansion({ id: key }, true)
    })
  }
}

// 折叠全部
const collapseAll = () => {
  const collapseKeys = []
  
  const traverse = (nodes) => {
    nodes.forEach(node => {
      collapseKeys.push(node.id)
      if (node.children && node.children.length > 0) {
        traverse(node.children)
      }
    })
  }
  
  traverse(departmentTree.value)
  
  // 设置折叠的节点
  if (tableRef.value) {
    collapseKeys.forEach(key => {
      tableRef.value.toggleRowExpansion({ id: key }, false)
    })
  }
}
```

## 图标配置

### 1. 部门图标选项
```javascript
// 图标选项
const iconOptions = ref([
  { label: '办公楼', value: 'OfficeBuilding' },
  { label: '用户组', value: 'UserFilled' },
  { label: '设置', value: 'Setting' },
  { label: '文档', value: 'Document' },
  { label: '工具', value: 'Tools' },
  { label: '数据', value: 'DataBoard' },
  { label: '营销', value: 'Promotion' },
  { label: '客服', value: 'Service' },
  { label: '财务', value: 'Money' },
  { label: '人事', value: 'Avatar' }
])
```

## 样式定义

### 1. 页面布局样式
```css
.department-container {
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

### 2. 搜索区域样式
```css
.search-container {
  background: var(--el-bg-color-page);
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
}
```

### 3. 表格样式
```css
.table-container {
  background: white;
  border-radius: 8px;
  padding: 20px;
}

.department-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.department-icon {
  color: var(--el-color-primary);
}

.text-placeholder {
  color: var(--el-text-color-placeholder);
  font-style: italic;
}
```

### 4. 表单样式
```css
.icon-option {
  display: flex;
  align-items: center;
  gap: 8px;
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  loadDepartmentTree()
})
```

## 使用示例

### 1. 路由配置
```javascript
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
}
```

### 2. API接口调用
```javascript
// 获取部门树
const result = await getDepartmentTree({
  name: '技术部',
  status: 1
})

// 创建部门
const createResult = await createDepartment({
  name: '前端组',
  parentId: 1,
  code: 'FRONTEND',
  managerId: 10
})
```

## 注意事项

1. **权限控制**: 根据用户权限显示不同的操作按钮
2. **数据验证**: 确保部门编码的唯一性
3. **级联删除**: 删除部门前检查是否有子部门或员工
4. **性能优化**: 大量数据时考虑分页或虚拟滚动
5. **用户体验**: 提供清晰的操作反馈和错误提示

## 相关文档

- [部门管理API文档](../../api/department.md)
- [用户状态管理文档](../../stores/user.md)
- [通用工具函数文档](../../utils/tools.md)

---

*最后更新时间：2025-09-19*
