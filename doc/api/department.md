# 部门管理API文档

## 概述

部门管理API模块负责处理部门的增删改查、部门层级管理、部门员工统计等功能。

**文件位置**: `src/api/department.js`

## API接口

### 1. 获取部门列表 - getDepartmentList

**功能**: 获取部门列表数据，支持分页和搜索

**请求方式**: GET

**接口地址**: `/department/list`

**参数**:
```javascript
{
  page: number,        // 页码，默认1
  pageSize: number,    // 每页数量，默认20
  keyword: string,     // 搜索关键词（可选）
  parentId: number,    // 父部门ID（可选）
  status: number       // 状态筛选（可选）
}
```

**返回数据**:
```javascript
{
  status: boolean,     // 请求状态
  msg: string,         // 返回消息
  data: {
    list: [
      {
        id: number,           // 部门ID
        name: string,         // 部门名称
        code: string,         // 部门编码
        parentId: number,     // 父部门ID
        parentName: string,   // 父部门名称
        level: number,        // 部门层级
        sort: number,         // 排序
        status: number,       // 状态 1-启用 0-禁用
        description: string,  // 部门描述
        manager: string,      // 部门负责人
        phone: string,        // 联系电话
        email: string,        // 邮箱
        address: string,      // 办公地址
        employeeCount: number,// 员工数量
        createTime: string,   // 创建时间
        updateTime: string,   // 更新时间
        children: Array       // 子部门列表
      }
    ],
    total: number,       // 总数量
    page: number,        // 当前页码
    pageSize: number     // 每页数量
  }
}
```

**使用示例**:
```javascript
import { getDepartmentList } from '@/api/department'

const loadDepartments = async () => {
  try {
    const params = {
      page: 1,
      pageSize: 20,
      keyword: '技术'
    }
    const result = await getDepartmentList(params)
    if (result.status) {
      console.log('部门列表:', result.data.list)
    }
  } catch (error) {
    console.error('获取部门列表失败:', error)
  }
}
```

### 2. 获取部门详情 - getDepartmentDetail

**功能**: 根据部门ID获取部门详细信息

**请求方式**: GET

**接口地址**: `/department/detail/{id}`

**参数**:
```javascript
{
  id: number  // 部门ID
}
```

**返回数据**:
```javascript
{
  status: boolean,
  data: {
    id: number,
    name: string,
    code: string,
    parentId: number,
    parentName: string,
    level: number,
    sort: number,
    status: number,
    description: string,
    manager: string,
    phone: string,
    email: string,
    address: string,
    employeeCount: number,
    createTime: string,
    updateTime: string
  }
}
```

### 3. 创建部门 - createDepartment

**功能**: 创建新部门

**请求方式**: POST

**接口地址**: `/department/create`

**参数**:
```javascript
{
  name: string,         // 部门名称（必填）
  code: string,         // 部门编码（必填）
  parentId: number,     // 父部门ID（可选）
  sort: number,         // 排序（可选）
  status: number,       // 状态（可选，默认1）
  description: string,  // 部门描述（可选）
  manager: string,      // 部门负责人（可选）
  phone: string,        // 联系电话（可选）
  email: string,        // 邮箱（可选）
  address: string       // 办公地址（可选）
}
```

**返回数据**:
```javascript
{
  status: boolean,
  msg: string,
  data: {
    id: number  // 新创建的部门ID
  }
}
```

### 4. 更新部门 - updateDepartment

**功能**: 更新部门信息

**请求方式**: PUT

**接口地址**: `/department/update/{id}`

**参数**:
```javascript
{
  id: number,           // 部门ID（必填）
  name: string,         // 部门名称
  code: string,         // 部门编码
  parentId: number,     // 父部门ID
  sort: number,         // 排序
  status: number,       // 状态
  description: string,  // 部门描述
  manager: string,      // 部门负责人
  phone: string,        // 联系电话
  email: string,        // 邮箱
  address: string       // 办公地址
}
```

### 5. 删除部门 - deleteDepartment

**功能**: 删除部门（软删除）

**请求方式**: DELETE

**接口地址**: `/department/delete/{id}`

**参数**:
```javascript
{
  id: number  // 部门ID
}
```

**返回数据**:
```javascript
{
  status: boolean,
  msg: string
}
```

### 6. 获取部门树形结构 - getDepartmentTree

**功能**: 获取部门的树形结构数据

**请求方式**: GET

**接口地址**: `/department/tree`

**参数**: 无

**返回数据**:
```javascript
{
  status: boolean,
  data: [
    {
      id: number,
      name: string,
      code: string,
      level: number,
      children: [
        // 子部门数据
      ]
    }
  ]
}
```

### 7. 移动部门 - moveDepartment

**功能**: 移动部门到新的父部门下

**请求方式**: PUT

**接口地址**: `/department/move`

**参数**:
```javascript
{
  id: number,        // 要移动的部门ID
  targetParentId: number  // 目标父部门ID
}
```

### 8. 获取部门员工 - getDepartmentEmployees

**功能**: 获取指定部门的员工列表

**请求方式**: GET

**接口地址**: `/department/{id}/employees`

**参数**:
```javascript
{
  id: number,          // 部门ID
  page: number,        // 页码
  pageSize: number,    // 每页数量
  includeChildren: boolean  // 是否包含子部门员工
}
```

## 数据结构

### Department - 部门信息
```javascript
{
  id: number,           // 部门ID
  name: string,         // 部门名称
  code: string,         // 部门编码
  parentId: number,     // 父部门ID
  parentName: string,   // 父部门名称
  level: number,        // 部门层级（1为顶级）
  sort: number,         // 排序权重
  status: number,       // 状态 1-启用 0-禁用
  description: string,  // 部门描述
  manager: string,      // 部门负责人
  phone: string,        // 联系电话
  email: string,        // 邮箱
  address: string,      // 办公地址
  employeeCount: number,// 员工数量
  createTime: string,   // 创建时间
  updateTime: string,   // 更新时间
  children: Array       // 子部门列表
}
```

## 业务规则

### 部门层级
- 支持多级部门结构
- 最大层级深度建议不超过5级
- 删除父部门时需要先处理子部门

### 部门编码
- 部门编码必须唯一
- 建议使用有意义的编码规则
- 编码格式：字母+数字组合

### 权限控制
- 只有管理员可以创建顶级部门
- 部门负责人可以管理本部门及子部门
- 普通用户只能查看有权限的部门

## 错误处理

### 常见错误码
- `40001`: 部门名称已存在
- `40002`: 部门编码已存在
- `40003`: 父部门不存在
- `40004`: 不能将部门移动到自己的子部门下
- `40005`: 部门下还有员工，不能删除

### 错误处理示例
```javascript
try {
  const result = await createDepartment(departmentData)
  if (!result.status) {
    switch (result.code) {
      case 40001:
        ElMessage.error('部门名称已存在')
        break
      case 40002:
        ElMessage.error('部门编码已存在')
        break
      default:
        ElMessage.error(result.msg || '操作失败')
    }
    return
  }
  // 处理成功逻辑
} catch (error) {
  console.error('创建部门失败:', error)
  ElMessage.error('网络请求失败')
}
```

## Mock数据

开发环境Mock数据配置：

```javascript
// src/mock/api.js
export const mockDepartmentList = {
  url: '/department/list',
  method: 'get',
  response: {
    status: true,
    data: {
      list: [
        {
          id: 1,
          name: '技术部',
          code: 'TECH',
          parentId: 0,
          level: 1,
          sort: 1,
          status: 1,
          description: '负责技术研发工作',
          manager: '张三',
          phone: '010-12345678',
          email: 'tech@company.com',
          employeeCount: 25,
          children: [
            {
              id: 2,
              name: '前端组',
              code: 'TECH_FE',
              parentId: 1,
              level: 2,
              employeeCount: 8
            }
          ]
        }
      ],
      total: 10,
      page: 1,
      pageSize: 20
    }
  }
}
```

## 注意事项

1. **数据一致性**: 部门删除时需要检查关联数据
2. **性能优化**: 大量部门时考虑懒加载树形结构
3. **权限验证**: 每个操作都需要验证用户权限
4. **缓存策略**: 部门树形结构可以适当缓存
5. **日志记录**: 重要操作需要记录操作日志

---

*最后更新时间：2025-09-19*
