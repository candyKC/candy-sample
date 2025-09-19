# role/index.vue 角色管理页面文档

## 概述

role/index.vue是角色管理页面组件，提供系统角色的增删改查、权限分配、用户关联等功能。

**文件位置**: `src/views/role/index.vue`

## 页面功能

### 1. 角色管理功能
- 角色列表展示
- 新增角色
- 编辑角色信息
- 删除角色
- 角色搜索和筛选
- 权限分配
- 用户关联管理
- 角色复制

### 2. 页面结构
```vue
<template>
  <div class="role-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-title">
        <h2>角色管理</h2>
        <p>管理系统角色和权限配置</p>
      </div>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新增角色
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
        <el-form-item label="角色名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入角色名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="角色编码">
          <el-input
            v-model="searchForm.code"
            placeholder="请输入角色编码"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="角色状态">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            clearable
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
    
    <!-- 角色表格 -->
    <div class="table-container">
      <el-table
        :data="roleList"
        v-loading="loading"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        
        <el-table-column prop="name" label="角色名称" width="150">
          <template #default="{ row }">
            <div class="role-name">
              <el-icon class="role-icon">
                <UserFilled />
              </el-icon>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column prop="code" label="角色编码" width="120">
          <template #default="{ row }">
            <el-tag type="info">{{ row.code }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="description" label="角色描述" min-width="200" />
        
        <el-table-column prop="userCount" label="关联用户" width="100" align="center">
          <template #default="{ row }">
            <el-link type="primary" @click="viewUsers(row)">
              {{ row.userCount || 0 }}
            </el-link>
          </template>
        </el-table-column>
        
        <el-table-column prop="permissionCount" label="权限数量" width="100" align="center">
          <template #default="{ row }">
            <el-link type="success" @click="viewPermissions(row)">
              {{ row.permissionCount || 0 }}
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
              :disabled="row.isSystem"
            />
          </template>
        </el-table-column>
        
        <el-table-column prop="sort" label="排序" width="80" align="center" />
        
        <el-table-column prop="createTime" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createTime) }}
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              @click="assignPermissions(row)"
            >
              分配权限
            </el-button>
            <el-button
              type="success"
              size="small"
              @click="assignUsers(row)"
            >
              分配用户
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
              type="info"
              size="small"
              link
              @click="handleCopy(row)"
            >
              复制
            </el-button>
            <el-button
              type="danger"
              size="small"
              link
              @click="handleDelete(row)"
              :disabled="row.isSystem || row.userCount > 0"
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
    
    <!-- 角色表单对话框 -->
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
        <el-form-item label="角色名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入角色名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>
        
        <el-form-item label="角色编码" prop="code">
          <el-input
            v-model="formData.code"
            placeholder="请输入角色编码"
            maxlength="50"
            :disabled="formData.id && formData.isSystem"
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
        
        <el-form-item label="角色描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入角色描述"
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
    
    <!-- 权限分配对话框 -->
    <el-dialog
      v-model="permissionDialogVisible"
      title="分配权限"
      width="800px"
      :close-on-click-modal="false"
    >
      <div class="permission-assignment">
        <div class="assignment-header">
          <span>为角色"{{ currentRole?.name }}"分配权限</span>
          <div class="header-actions">
            <el-button size="small" @click="expandAllPermissions">展开全部</el-button>
            <el-button size="small" @click="collapseAllPermissions">折叠全部</el-button>
            <el-button size="small" @click="checkAllPermissions">全选</el-button>
            <el-button size="small" @click="uncheckAllPermissions">取消全选</el-button>
          </div>
        </div>
        
        <el-tree
          ref="permissionTreeRef"
          :data="permissionTree"
          :props="{ label: 'title', children: 'children' }"
          node-key="id"
          show-checkbox
          :default-expand-all="false"
          :check-strictly="false"
          @check="handlePermissionCheck"
        >
          <template #default="{ node, data }">
            <div class="permission-node">
              <el-icon class="permission-icon">
                <component :is="data.icon || 'Document'" />
              </el-icon>
              <span class="permission-title">{{ data.title }}</span>
              <el-tag v-if="data.permission" type="success" size="small">
                {{ data.permission }}
              </el-tag>
            </div>
          </template>
        </el-tree>
      </div>
      
      <template #footer>
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePermissions" :loading="permissionLoading">
          保存
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 用户分配对话框 -->
    <el-dialog
      v-model="userDialogVisible"
      title="分配用户"
      width="800px"
    >
      <div class="user-assignment">
        <div class="assignment-header">
          <span>为角色"{{ currentRole?.name }}"分配用户</span>
          <el-button type="primary" size="small" @click="addUsers">
            <el-icon><Plus /></el-icon>
            添加用户
          </el-button>
        </div>
        
        <el-table :data="roleUsers" v-loading="userLoading">
          <el-table-column prop="username" label="用户名" />
          <el-table-column prop="realName" label="真实姓名" />
          <el-table-column prop="email" label="邮箱" />
          <el-table-column prop="department" label="部门" />
          <el-table-column prop="assignTime" label="分配时间" width="160">
            <template #default="{ row }">
              {{ formatDate(row.assignTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="100">
            <template #default="{ row }">
              <el-button
                type="danger"
                size="small"
                link
                @click="removeUser(row)"
              >
                移除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-dialog>
    
    <!-- 用户选择对话框 -->
    <el-dialog
      v-model="userSelectDialogVisible"
      title="选择用户"
      width="800px"
    >
      <div class="user-selector">
        <el-input
          v-model="userSearchKeyword"
          placeholder="搜索用户"
          clearable
          style="margin-bottom: 20px;"
          @input="searchUsers"
        />
        
        <el-table
          :data="availableUsers"
          v-loading="userSearchLoading"
          @selection-change="handleUserSelection"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column prop="username" label="用户名" />
          <el-table-column prop="realName" label="真实姓名" />
          <el-table-column prop="email" label="邮箱" />
          <el-table-column prop="department" label="部门" />
        </el-table>
      </div>
      
      <template #footer>
        <el-button @click="userSelectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAddUsers">
          确定添加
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
  getRoleList,
  createRole,
  updateRole,
  deleteRole,
  getRolePermissions,
  assignRolePermissions,
  getRoleUsers,
  assignRoleUsers,
  removeRoleUser,
  getAvailableUsers
} from '@/api/role'
import { getPermissionTree } from '@/api/menu'
import { formatDate } from '@/utils/tools'
import {
  Plus,
  Search,
  Refresh,
  UserFilled
} from '@element-plus/icons-vue'

// 响应式数据
const formRef = ref(null)
const permissionTreeRef = ref(null)
const loading = ref(false)
const submitLoading = ref(false)
const permissionLoading = ref(false)
const userLoading = ref(false)
const userSearchLoading = ref(false)
const dialogVisible = ref(false)
const permissionDialogVisible = ref(false)
const userDialogVisible = ref(false)
const userSelectDialogVisible = ref(false)

// 数据
const roleList = ref([])
const permissionTree = ref([])
const roleUsers = ref([])
const availableUsers = ref([])
const selectedUsers = ref([])
const currentRole = ref(null)
const userSearchKeyword = ref('')

// 搜索表单
const searchForm = reactive({
  name: '',
  code: '',
  status: null
})

// 表单数据
const formData = reactive({
  id: null,
  name: '',
  code: '',
  sort: 0,
  description: '',
  status: 1
})

// 分页数据
const pagination = reactive({
  page: 1,
  size: 20,
  total: 0
})

// 对话框标题
const dialogTitle = computed(() => {
  return formData.id ? '编辑角色' : '新增角色'
})
</script>
```

## 核心功能实现

### 1. 数据加载
```javascript
// 加载角色列表
const loadRoleList = async () => {
  try {
    loading.value = true
    
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...searchForm
    }
    
    const result = await getRoleList(params)
    if (result.status) {
      roleList.value = result.data.list
      pagination.total = result.data.total
    }
  } catch (error) {
    console.error('加载角色列表失败:', error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 加载权限树
const loadPermissionTree = async () => {
  try {
    const result = await getPermissionTree()
    if (result.status) {
      permissionTree.value = result.data
    }
  } catch (error) {
    console.error('加载权限树失败:', error)
  }
}
```

### 2. 角色操作
```javascript
// 新增角色
const handleAdd = () => {
  resetForm()
  dialogVisible.value = true
}

// 编辑角色
const handleEdit = (row) => {
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    sort: row.sort,
    description: row.description,
    status: row.status,
    isSystem: row.isSystem
  })
  
  dialogVisible.value = true
}

// 复制角色
const handleCopy = (row) => {
  Object.assign(formData, {
    id: null,
    name: `${row.name}_副本`,
    code: `${row.code}_COPY`,
    sort: row.sort,
    description: row.description,
    status: row.status
  })
  
  dialogVisible.value = true
}

// 删除角色
const handleDelete = (row) => {
  ElMessageBox.confirm(
    `确定要删除角色"${row.name}"吗？`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const result = await deleteRole(row.id)
      if (result.status) {
        ElMessage.success('删除成功')
        loadRoleList()
      } else {
        ElMessage.error(result.msg || '删除失败')
      }
    } catch (error) {
      console.error('删除角色失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {
    // 用户取消删除
  })
}

// 状态切换
const handleStatusChange = async (row) => {
  try {
    const result = await updateRole(row.id, { status: row.status })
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

### 3. 权限分配
```javascript
// 分配权限
const assignPermissions = async (role) => {
  currentRole.value = role
  
  // 加载权限树
  await loadPermissionTree()
  
  // 加载角色已有权限
  try {
    const result = await getRolePermissions(role.id)
    if (result.status) {
      const checkedKeys = result.data.map(p => p.id)
      
      // 等待树组件渲染完成
      await nextTick()
      
      // 设置选中的权限
      if (permissionTreeRef.value) {
        permissionTreeRef.value.setCheckedKeys(checkedKeys)
      }
    }
  } catch (error) {
    console.error('加载角色权限失败:', error)
  }
  
  permissionDialogVisible.value = true
}

// 保存权限
const savePermissions = async () => {
  if (!currentRole.value || !permissionTreeRef.value) return
  
  try {
    permissionLoading.value = true
    
    // 获取选中的权限ID
    const checkedKeys = permissionTreeRef.value.getCheckedKeys()
    const halfCheckedKeys = permissionTreeRef.value.getHalfCheckedKeys()
    const permissionIds = [...checkedKeys, ...halfCheckedKeys]
    
    const result = await assignRolePermissions(currentRole.value.id, permissionIds)
    if (result.status) {
      ElMessage.success('权限分配成功')
      permissionDialogVisible.value = false
      loadRoleList()
    } else {
      ElMessage.error(result.msg || '权限分配失败')
    }
  } catch (error) {
    console.error('保存权限失败:', error)
    ElMessage.error('保存失败')
  } finally {
    permissionLoading.value = false
  }
}

// 权限树操作
const expandAllPermissions = () => {
  if (permissionTreeRef.value) {
    const allKeys = []
    const traverse = (nodes) => {
      nodes.forEach(node => {
        allKeys.push(node.id)
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(permissionTree.value)
    
    allKeys.forEach(key => {
      permissionTreeRef.value.store.nodesMap[key]?.expand()
    })
  }
}

const collapseAllPermissions = () => {
  if (permissionTreeRef.value) {
    const allKeys = []
    const traverse = (nodes) => {
      nodes.forEach(node => {
        allKeys.push(node.id)
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(permissionTree.value)
    
    allKeys.forEach(key => {
      permissionTreeRef.value.store.nodesMap[key]?.collapse()
    })
  }
}

const checkAllPermissions = () => {
  if (permissionTreeRef.value) {
    const allKeys = []
    const traverse = (nodes) => {
      nodes.forEach(node => {
        allKeys.push(node.id)
        if (node.children) {
          traverse(node.children)
        }
      })
    }
    traverse(permissionTree.value)
    
    permissionTreeRef.value.setCheckedKeys(allKeys)
  }
}

const uncheckAllPermissions = () => {
  if (permissionTreeRef.value) {
    permissionTreeRef.value.setCheckedKeys([])
  }
}

// 权限选择处理
const handlePermissionCheck = (data, checked) => {
  // 可以在这里添加权限选择的业务逻辑
  console.log('权限选择变化:', data, checked)
}
```

### 4. 用户分配
```javascript
// 分配用户
const assignUsers = async (role) => {
  currentRole.value = role
  
  // 加载角色用户
  await loadRoleUsers(role.id)
  
  userDialogVisible.value = true
}

// 加载角色用户
const loadRoleUsers = async (roleId) => {
  try {
    userLoading.value = true
    const result = await getRoleUsers(roleId)
    if (result.status) {
      roleUsers.value = result.data
    }
  } catch (error) {
    console.error('加载角色用户失败:', error)
  } finally {
    userLoading.value = false
  }
}

// 添加用户
const addUsers = async () => {
  // 加载可用用户
  await searchUsers('')
  userSelectDialogVisible.value = true
}

// 搜索用户
const searchUsers = async (keyword) => {
  try {
    userSearchLoading.value = true
    const result = await getAvailableUsers({
      keyword,
      excludeRoleId: currentRole.value?.id
    })
    if (result.status) {
      availableUsers.value = result.data
    }
  } catch (error) {
    console.error('搜索用户失败:', error)
  } finally {
    userSearchLoading.value = false
  }
}

// 用户选择处理
const handleUserSelection = (selection) => {
  selectedUsers.value = selection
}

// 确认添加用户
const confirmAddUsers = async () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请选择要添加的用户')
    return
  }
  
  try {
    const userIds = selectedUsers.value.map(user => user.id)
    const result = await assignRoleUsers(currentRole.value.id, userIds)
    if (result.status) {
      ElMessage.success('用户添加成功')
      userSelectDialogVisible.value = false
      loadRoleUsers(currentRole.value.id)
    } else {
      ElMessage.error(result.msg || '用户添加失败')
    }
  } catch (error) {
    console.error('添加用户失败:', error)
    ElMessage.error('添加失败')
  }
}

// 移除用户
const removeUser = (user) => {
  ElMessageBox.confirm(
    `确定要将用户"${user.realName}"从角色中移除吗？`,
    '移除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const result = await removeRoleUser(currentRole.value.id, user.id)
      if (result.status) {
        ElMessage.success('用户移除成功')
        loadRoleUsers(currentRole.value.id)
      } else {
        ElMessage.error(result.msg || '用户移除失败')
      }
    } catch (error) {
      console.error('移除用户失败:', error)
      ElMessage.error('移除失败')
    }
  }).catch(() => {
    // 用户取消
  })
}
```

### 5. 表单提交
```javascript
// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
    { min: 2, max: 50, message: '角色名称长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[A-Z0-9_]+$/, message: '角色编码只能包含大写字母、数字和下划线', trigger: 'blur' }
  ]
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    
    submitLoading.value = true
    
    const apiMethod = formData.id ? updateRole : createRole
    const params = formData.id ? [formData.id, formData] : [formData]
    
    const result = await apiMethod(...params)
    
    if (result.status) {
      ElMessage.success(formData.id ? '更新成功' : '创建成功')
      dialogVisible.value = false
      loadRoleList()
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
    name: '',
    code: '',
    sort: 0,
    description: '',
    status: 1
  })
  
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}
```

### 6. 搜索和分页
```javascript
// 处理搜索
const handleSearch = () => {
  pagination.page = 1
  loadRoleList()
}

// 重置搜索
const resetSearch = () => {
  Object.assign(searchForm, {
    name: '',
    code: '',
    status: null
  })
  pagination.page = 1
  loadRoleList()
}

// 分页处理
const handleSizeChange = (size) => {
  pagination.size = size
  pagination.page = 1
  loadRoleList()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  loadRoleList()
}

// 选择变化处理
const handleSelectionChange = (selection) => {
  // 处理批量选择
  console.log('选择的角色:', selection)
}

// 刷新数据
const refreshData = () => {
  loadRoleList()
}

// 查看用户
const viewUsers = (role) => {
  assignUsers(role)
}

// 查看权限
const viewPermissions = (role) => {
  assignPermissions(role)
}
```

## 样式定义

### 1. 页面布局样式
```css
.role-container {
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

.role-name {
  display: flex;
  align-items: center;
  gap: 8px;
}

.role-icon {
  color: var(--el-color-primary);
}
```

### 3. 权限分配样式
```css
.permission-assignment {
  .assignment-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--el-border-color);
    
    .header-actions {
      display: flex;
      gap: 8px;
    }
  }
}

.permission-node {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
}

.permission-icon {
  color: var(--el-color-primary);
  font-size: 16px;
}

.permission-title {
  flex: 1;
}
```

### 4. 用户分配样式
```css
.user-assignment {
  .assignment-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--el-border-color);
  }
}

.user-selector {
  .el-table {
    margin-top: 0;
  }
}
```

## 生命周期

### 1. 组件挂载
```javascript
onMounted(() => {
  loadRoleList()
})
```

## 使用示例

### 1. 路由配置
```javascript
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
}
```

### 2. API接口调用
```javascript
// 获取角色列表
const result = await getRoleList({
  page: 1,
  size: 20,
  name: '管理员',
  status: 1
})

// 分配权限
const assignResult = await assignRolePermissions(roleId, permissionIds)
```

## 注意事项

1. **权限控制**: 根据用户权限显示不同的操作按钮
2. **系统角色**: 系统内置角色不允许删除和修改编码
3. **用户关联**: 有关联用户的角色不允许删除
4. **权限继承**: 考虑权限的层级关系和继承
5. **数据一致性**: 角色权限变更后及时更新用户权限缓存

## 相关文档

- [角色管理API文档](../../api/role.md)
- [菜单管理API文档](../../api/menu.md)
- [用户状态管理文档](../../stores/user.md)

---

*最后更新时间：2025-09-19*
