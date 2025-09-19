# StaffDialog.vue 员工对话框组件文档

## 概述

StaffDialog.vue是员工信息管理对话框组件，提供员工信息的新增、编辑、查看功能，支持表单验证、文件上传、部门选择等功能。

**文件位置**: `src/components/employee/StaffDialog.vue`

## 组件功能

### 1. 主要功能
- 员工信息新增
- 员工信息编辑
- 员工信息查看
- 头像上传
- 部门选择
- 表单验证
- 数据提交

### 2. 组件结构

```vue
<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    :width="dialogWidth"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      label-position="right"
    >
      <!-- 基础信息 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="员工姓名" prop="name" required>
            <el-input
              v-model="formData.name"
              placeholder="请输入员工姓名"
              :disabled="isView"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="员工工号" prop="employeeId" required>
            <el-input
              v-model="formData.employeeId"
              placeholder="请输入员工工号"
              :disabled="isView || isEdit"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="性别" prop="gender">
            <el-radio-group v-model="formData.gender" :disabled="isView">
              <el-radio :label="1">男</el-radio>
              <el-radio :label="2">女</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="出生日期" prop="birthday">
            <el-date-picker
              v-model="formData.birthday"
              type="date"
              placeholder="请选择出生日期"
              :disabled="isView"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 联系信息 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="手机号码" prop="phone" required>
            <el-input
              v-model="formData.phone"
              placeholder="请输入手机号码"
              :disabled="isView"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="邮箱地址" prop="email">
            <el-input
              v-model="formData.email"
              placeholder="请输入邮箱地址"
              :disabled="isView"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 工作信息 -->
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属部门" prop="departmentId" required>
            <el-tree-select
              v-model="formData.departmentId"
              :data="departmentTree"
              :props="departmentProps"
              placeholder="请选择所属部门"
              :disabled="isView"
              check-strictly
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="职位" prop="position">
            <el-input
              v-model="formData.position"
              placeholder="请输入职位"
              :disabled="isView"
              clearable
            />
          </el-form-item>
        </el-col>
      </el-row>

      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="入职日期" prop="hireDate" required>
            <el-date-picker
              v-model="formData.hireDate"
              type="date"
              placeholder="请选择入职日期"
              :disabled="isView"
              style="width: 100%"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="员工状态" prop="status">
            <el-select
              v-model="formData.status"
              placeholder="请选择员工状态"
              :disabled="isView"
              style="width: 100%"
            >
              <el-option label="在职" :value="1" />
              <el-option label="离职" :value="0" />
              <el-option label="休假" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>

      <!-- 头像上传 -->
      <el-form-item label="员工头像" prop="avatar">
        <el-upload
          ref="uploadRef"
          :action="uploadAction"
          :headers="uploadHeaders"
          :data="uploadData"
          :file-list="fileList"
          :on-success="handleUploadSuccess"
          :on-error="handleUploadError"
          :on-remove="handleRemove"
          :before-upload="beforeUpload"
          :disabled="isView"
          list-type="picture-card"
          :limit="1"
        >
          <el-icon v-if="!formData.avatar"><Plus /></el-icon>
          <template #file="{ file }">
            <div>
              <img
                class="el-upload-list__item-thumbnail"
                :src="file.url"
                alt=""
              />
              <span class="el-upload-list__item-actions">
                <span
                  class="el-upload-list__item-preview"
                  @click="handlePictureCardPreview(file)"
                >
                  <el-icon><zoom-in /></el-icon>
                </span>
                <span
                  v-if="!isView"
                  class="el-upload-list__item-delete"
                  @click="handleRemove(file)"
                >
                  <el-icon><Delete /></el-icon>
                </span>
              </span>
            </div>
          </template>
        </el-upload>
      </el-form-item>

      <!-- 备注信息 -->
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="formData.remark"
          type="textarea"
          :rows="3"
          placeholder="请输入备注信息"
          :disabled="isView"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <!-- 对话框底部按钮 -->
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">
          {{ isView ? '关闭' : '取消' }}
        </el-button>
        <el-button
          v-if="!isView"
          type="primary"
          :loading="submitLoading"
          @click="handleSubmit"
        >
          {{ isEdit ? '更新' : '创建' }}
        </el-button>
      </div>
    </template>

    <!-- 图片预览对话框 -->
    <el-dialog
      v-model="previewVisible"
      title="图片预览"
      width="800px"
      append-to-body
    >
      <img
        :src="previewImageUrl"
        alt="预览图片"
        style="width: 100%; height: auto;"
      />
    </el-dialog>
  </el-dialog>
</template>
```

### 3. 脚本逻辑

```vue
<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, ZoomIn, Delete } from '@element-plus/icons-vue'
import { createStaff, updateStaff, getDepartmentTree } from '@/api/staff'

// Props定义
const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  mode: {
    type: String,
    default: 'create', // create, edit, view
    validator: (value) => ['create', 'edit', 'view'].includes(value)
  },
  staffData: {
    type: Object,
    default: () => ({})
  }
})

// Emits定义
const emit = defineEmits(['update:visible', 'success', 'close'])

// 响应式数据
const formRef = ref(null)
const uploadRef = ref(null)
const dialogVisible = ref(false)
const submitLoading = ref(false)
const previewVisible = ref(false)
const previewImageUrl = ref('')
const fileList = ref([])
const departmentTree = ref([])

// 表单数据
const formData = ref({
  id: null,
  name: '',
  employeeId: '',
  gender: 1,
  birthday: '',
  phone: '',
  email: '',
  departmentId: null,
  position: '',
  hireDate: '',
  status: 1,
  avatar: '',
  remark: ''
})

// 计算属性
const dialogTitle = computed(() => {
  switch (props.mode) {
    case 'create':
      return '新增员工'
    case 'edit':
      return '编辑员工'
    case 'view':
      return '查看员工'
    default:
      return '员工信息'
  }
})

const dialogWidth = computed(() => {
  return window.innerWidth < 768 ? '95%' : '800px'
})

const isEdit = computed(() => props.mode === 'edit')
const isView = computed(() => props.mode === 'view')

const uploadAction = computed(() => {
  return `${import.meta.env.VITE_API_BASE_URL}/upload/avatar`
})

const uploadHeaders = computed(() => {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
})

const uploadData = computed(() => ({
  type: 'avatar'
}))

// 部门树配置
const departmentProps = {
  value: 'id',
  label: 'name',
  children: 'children'
}

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入员工姓名', trigger: 'blur' },
    { min: 2, max: 20, message: '姓名长度在2到20个字符', trigger: 'blur' }
  ],
  employeeId: [
    { required: true, message: '请输入员工工号', trigger: 'blur' },
    { pattern: /^[A-Z0-9]{6,20}$/, message: '工号格式不正确', trigger: 'blur' }
  ],
  phone: [
    { required: true, message: '请输入手机号码', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '手机号码格式不正确', trigger: 'blur' }
  ],
  email: [
    { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
  ],
  departmentId: [
    { required: true, message: '请选择所属部门', trigger: 'change' }
  ],
  hireDate: [
    { required: true, message: '请选择入职日期', trigger: 'change' }
  ]
}

// 监听visible变化
watch(() => props.visible, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
    initDialog()
  }
})

watch(dialogVisible, (newVal) => {
  emit('update:visible', newVal)
})

// 监听员工数据变化
watch(() => props.staffData, (newVal) => {
  if (newVal && Object.keys(newVal).length > 0) {
    Object.assign(formData.value, newVal)
    
    // 处理头像文件列表
    if (newVal.avatar) {
      fileList.value = [{
        name: 'avatar.jpg',
        url: newVal.avatar
      }]
    }
  }
}, { deep: true, immediate: true })

// 方法定义
const initDialog = async () => {
  // 重置表单
  resetForm()
  
  // 加载部门树
  await loadDepartmentTree()
  
  // 如果是编辑或查看模式，填充数据
  if ((isEdit.value || isView.value) && props.staffData) {
    Object.assign(formData.value, props.staffData)
    
    if (props.staffData.avatar) {
      fileList.value = [{
        name: 'avatar.jpg',
        url: props.staffData.avatar
      }]
    }
  }
}

const resetForm = () => {
  formData.value = {
    id: null,
    name: '',
    employeeId: '',
    gender: 1,
    birthday: '',
    phone: '',
    email: '',
    departmentId: null,
    position: '',
    hireDate: '',
    status: 1,
    avatar: '',
    remark: ''
  }
  fileList.value = []
  
  nextTick(() => {
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  })
}

const loadDepartmentTree = async () => {
  try {
    const response = await getDepartmentTree()
    if (response.status) {
      departmentTree.value = response.data
    }
  } catch (error) {
    console.error('加载部门树失败:', error)
    ElMessage.error('加载部门信息失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    const valid = await formRef.value.validate()
    if (!valid) return
    
    submitLoading.value = true
    
    const submitData = { ...formData.value }
    
    let response
    if (isEdit.value) {
      response = await updateStaff(submitData.id, submitData)
    } else {
      response = await createStaff(submitData)
    }
    
    if (response.status) {
      ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
      emit('success', response.data)
      handleClose()
    } else {
      ElMessage.error(response.msg || '操作失败')
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error('操作失败，请重试')
  } finally {
    submitLoading.value = false
  }
}

const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

// 文件上传相关方法
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  
  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB!')
    return false
  }
  
  return true
}

const handleUploadSuccess = (response, file) => {
  if (response.status) {
    formData.value.avatar = response.data.url
    ElMessage.success('头像上传成功')
  } else {
    ElMessage.error(response.msg || '上传失败')
    fileList.value = []
  }
}

const handleUploadError = (error) => {
  console.error('上传失败:', error)
  ElMessage.error('头像上传失败')
  fileList.value = []
}

const handleRemove = (file) => {
  formData.value.avatar = ''
  fileList.value = []
}

const handlePictureCardPreview = (file) => {
  previewImageUrl.value = file.url
  previewVisible.value = true
}

// 暴露方法
defineExpose({
  resetForm,
  loadDepartmentTree
})
</script>
```

### 4. 样式定义

```vue
<style scoped>
.dialog-footer {
  text-align: right;
}

.el-upload-list__item-thumbnail {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.el-upload-list__item-actions {
  position: absolute;
  width: 100%;
  height: 100%;
  left: 0;
  top: 0;
  cursor: default;
  text-align: center;
  color: #fff;
  opacity: 0;
  font-size: 20px;
  background-color: rgba(0, 0, 0, 0.5);
  transition: opacity 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.el-upload-list__item:hover .el-upload-list__item-actions {
  opacity: 1;
}

.el-upload-list__item-preview,
.el-upload-list__item-delete {
  cursor: pointer;
  padding: 5px;
  border-radius: 4px;
  transition: background-color 0.3s;
}

.el-upload-list__item-preview:hover,
.el-upload-list__item-delete:hover {
  background-color: rgba(255, 255, 255, 0.2);
}

/* 响应式样式 */
@media (max-width: 768px) {
  :deep(.el-dialog) {
    margin: 5vh auto;
  }
  
  :deep(.el-form-item__label) {
    width: 80px !important;
  }
  
  .el-col {
    margin-bottom: 10px;
  }
}

/* 表单项间距调整 */
:deep(.el-form-item) {
  margin-bottom: 18px;
}

/* 上传组件样式调整 */
:deep(.el-upload--picture-card) {
  width: 100px;
  height: 100px;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 100px;
  height: 100px;
}
</style>
```

## 使用示例

### 1. 基础使用

```vue
<template>
  <div>
    <!-- 操作按钮 -->
    <el-button type="primary" @click="handleCreate">新增员工</el-button>
    <el-button @click="handleEdit">编辑员工</el-button>
    <el-button @click="handleView">查看员工</el-button>
    
    <!-- 员工对话框 -->
    <StaffDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :staff-data="currentStaff"
      @success="handleSuccess"
      @close="handleDialogClose"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import StaffDialog from '@/components/employee/StaffDialog.vue'

const dialogVisible = ref(false)
const dialogMode = ref('create')
const currentStaff = ref({})

const handleCreate = () => {
  dialogMode.value = 'create'
  currentStaff.value = {}
  dialogVisible.value = true
}

const handleEdit = () => {
  dialogMode.value = 'edit'
  currentStaff.value = {
    id: 1,
    name: '张三',
    employeeId: 'EMP001',
    phone: '13800138000',
    // ... 其他员工信息
  }
  dialogVisible.value = true
}

const handleView = () => {
  dialogMode.value = 'view'
  currentStaff.value = {
    id: 1,
    name: '张三',
    employeeId: 'EMP001',
    // ... 其他员工信息
  }
  dialogVisible.value = true
}

const handleSuccess = (data) => {
  console.log('操作成功:', data)
  // 刷新列表或其他操作
}

const handleDialogClose = () => {
  console.log('对话框关闭')
}
</script>
```

### 2. 在表格中使用

```vue
<template>
  <div>
    <el-table :data="staffList" style="width: 100%">
      <el-table-column prop="name" label="姓名" />
      <el-table-column prop="employeeId" label="工号" />
      <el-table-column prop="phone" label="手机号" />
      <el-table-column prop="departmentName" label="部门" />
      <el-table-column label="操作" width="200">
        <template #default="{ row }">
          <el-button size="small" @click="handleView(row)">查看</el-button>
          <el-button size="small" type="primary" @click="handleEdit(row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <StaffDialog
      v-model:visible="dialogVisible"
      :mode="dialogMode"
      :staff-data="currentStaff"
      @success="refreshList"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import StaffDialog from '@/components/employee/StaffDialog.vue'
import { getStaffList, deleteStaff } from '@/api/staff'

const staffList = ref([])
const dialogVisible = ref(false)
const dialogMode = ref('create')
const currentStaff = ref({})

const loadStaffList = async () => {
  try {
    const response = await getStaffList()
    if (response.status) {
      staffList.value = response.data.list
    }
  } catch (error) {
    ElMessage.error('加载员工列表失败')
  }
}

const handleView = (row) => {
  dialogMode.value = 'view'
  currentStaff.value = { ...row }
  dialogVisible.value = true
}

const handleEdit = (row) => {
  dialogMode.value = 'edit'
  currentStaff.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该员工吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    const response = await deleteStaff(row.id)
    if (response.status) {
      ElMessage.success('删除成功')
      refreshList()
    } else {
      ElMessage.error(response.msg || '删除失败')
    }
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const refreshList = () => {
  loadStaffList()
}

onMounted(() => {
  loadStaffList()
})
</script>
```

## API接口

### 1. 员工相关接口

```javascript
// 创建员工
export function createStaff(data) {
  return request.post('/api/staff/create', data)
}

// 更新员工
export function updateStaff(id, data) {
  return request.put(`/api/staff/update/${id}`, data)
}

// 获取员工详情
export function getStaffDetail(id) {
  return request.get(`/api/staff/detail/${id}`)
}

// 获取部门树
export function getDepartmentTree() {
  return request.get('/api/department/tree')
}
```

### 2. 文件上传接口

```javascript
// 上传头像
export function uploadAvatar(file) {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', 'avatar')
  
  return request.post('/api/upload/avatar', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}
```

## 注意事项

1. **表单验证**: 确保所有必填字段都有适当的验证规则
2. **文件上传**: 限制文件类型和大小，处理上传失败情况
3. **权限控制**: 根据用户权限控制操作按钮的显示
4. **数据格式**: 确保日期格式正确，手机号、邮箱格式验证
5. **响应式设计**: 在移动端设备上保持良好的用户体验

## 相关文档

- [员工管理API文档](../../api/staff.md)
- [部门管理API文档](../../api/department.md)
- [文件上传工具文档](../../utils/upload.md)

---

*最后更新时间：2025-09-19*
