# Mock Data 数据模型文档

## 概述

Mock Data定义了开发环境下使用的模拟数据结构和初始数据，包括用户、角色、菜单、部门等核心业务数据。

**文件位置**: `src/mock/data.js`

## 数据结构定义

### 1. 用户数据 (users)

```javascript
export const users = [
  {
    id: 1,
    username: 'admin',
    password: 'YWRtaW4xMjNzYWx0', // admin123 的base64编码
    realName: '系统管理员',
    email: 'admin@example.com',
    phone: '13800138000',
    avatar: '/avatars/admin.jpg',
    gender: 1, // 1-男 2-女 0-未知
    birthday: '1990-01-01',
    departmentId: 1,
    department: {
      id: 1,
      name: '技术部',
      code: 'TECH'
    },
    position: '系统架构师',
    roles: ['admin'],
    permissions: ['*'],
    status: 1, // 1-启用 0-禁用
    isSystem: true,
    lastLoginTime: '2025-01-15T10:30:00Z',
    lastLoginIp: '192.168.1.100',
    loginCount: 156,
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-15T10:30:00Z',
    createBy: 'system',
    updateBy: 'admin',
    remark: '系统默认管理员账户'
  },
  {
    id: 2,
    username: 'editor',
    password: 'ZWRpdG9yMTIzc2FsdA==', // editor123 的base64编码
    realName: '编辑员',
    email: 'editor@example.com',
    phone: '13800138001',
    avatar: '/avatars/editor.jpg',
    gender: 2,
    birthday: '1992-05-15',
    departmentId: 2,
    department: {
      id: 2,
      name: '内容部',
      code: 'CONTENT'
    },
    position: '内容编辑',
    roles: ['editor'],
    permissions: [
      'dashboard:view',
      'content:view',
      'content:create',
      'content:edit'
    ],
    status: 1,
    isSystem: false,
    lastLoginTime: '2025-01-14T16:20:00Z',
    lastLoginIp: '192.168.1.101',
    loginCount: 89,
    createTime: '2025-01-02T00:00:00Z',
    updateTime: '2025-01-14T16:20:00Z',
    createBy: 'admin',
    updateBy: 'editor',
    remark: '内容编辑人员'
  },
  {
    id: 3,
    username: 'viewer',
    password: 'dmlld2VyMTIzc2FsdA==', // viewer123 的base64编码
    realName: '访客',
    email: 'viewer@example.com',
    phone: '13800138002',
    avatar: '/avatars/viewer.jpg',
    gender: 1,
    birthday: '1995-08-20',
    departmentId: 3,
    department: {
      id: 3,
      name: '市场部',
      code: 'MARKET'
    },
    position: '市场专员',
    roles: ['viewer'],
    permissions: [
      'dashboard:view',
      'content:view'
    ],
    status: 1,
    isSystem: false,
    lastLoginTime: '2025-01-13T09:15:00Z',
    lastLoginIp: '192.168.1.102',
    loginCount: 23,
    createTime: '2025-01-03T00:00:00Z',
    updateTime: '2025-01-13T09:15:00Z',
    createBy: 'admin',
    updateBy: 'viewer',
    remark: '只读访问权限'
  }
]
```

### 2. 角色数据 (roles)

```javascript
export const roles = [
  {
    id: 1,
    name: '超级管理员',
    code: 'SUPER_ADMIN',
    description: '拥有系统所有权限的超级管理员',
    permissions: ['*'],
    userCount: 1,
    sort: 1,
    status: 1,
    isSystem: true,
    icon: 'Crown',
    color: '#ff4d4f',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z',
    createBy: 'system',
    updateBy: 'system',
    remark: '系统内置角色，不可删除'
  },
  {
    id: 2,
    name: '管理员',
    code: 'ADMIN',
    description: '系统管理员，拥有大部分管理权限',
    permissions: [
      'dashboard:view',
      'user:view', 'user:create', 'user:edit', 'user:delete',
      'role:view', 'role:create', 'role:edit', 'role:delete',
      'menu:view', 'menu:create', 'menu:edit', 'menu:delete',
      'dept:view', 'dept:create', 'dept:edit', 'dept:delete',
      'system:view', 'system:edit',
      'log:view'
    ],
    userCount: 2,
    sort: 2,
    status: 1,
    isSystem: false,
    icon: 'UserFilled',
    color: '#1890ff',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-10T00:00:00Z',
    createBy: 'system',
    updateBy: 'admin',
    remark: '普通管理员角色'
  },
  {
    id: 3,
    name: '编辑员',
    code: 'EDITOR',
    description: '内容编辑员，负责内容的创建和编辑',
    permissions: [
      'dashboard:view',
      'content:view', 'content:create', 'content:edit',
      'media:view', 'media:upload',
      'profile:view', 'profile:edit'
    ],
    userCount: 5,
    sort: 3,
    status: 1,
    isSystem: false,
    icon: 'Edit',
    color: '#52c41a',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-08T00:00:00Z',
    createBy: 'admin',
    updateBy: 'admin',
    remark: '内容编辑人员'
  },
  {
    id: 4,
    name: '访客',
    code: 'VIEWER',
    description: '只读访客，只能查看内容',
    permissions: [
      'dashboard:view',
      'content:view',
      'profile:view'
    ],
    userCount: 10,
    sort: 4,
    status: 1,
    isSystem: false,
    icon: 'View',
    color: '#faad14',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-05T00:00:00Z',
    createBy: 'admin',
    updateBy: 'admin',
    remark: '只读权限用户'
  }
]
```

### 3. 菜单数据 (menus)

```javascript
export const menus = [
  {
    id: 1,
    parentId: 0,
    name: 'Dashboard',
    title: '仪表盘',
    path: '/dashboard',
    component: 'Dashboard',
    icon: 'Odometer',
    type: 1, // 1-菜单 2-按钮
    permissions: ['dashboard:view'],
    sort: 1,
    hidden: false,
    keepAlive: true,
    breadcrumb: true,
    affix: true,
    status: 1,
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 2,
    parentId: 0,
    name: 'System',
    title: '系统管理',
    path: '/system',
    component: 'Layout',
    icon: 'Setting',
    type: 1,
    permissions: ['system:view'],
    sort: 2,
    hidden: false,
    keepAlive: false,
    breadcrumb: true,
    affix: false,
    status: 1,
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 3,
    parentId: 2,
    name: 'User',
    title: '用户管理',
    path: '/system/user',
    component: 'system/user/index',
    icon: 'User',
    type: 1,
    permissions: ['user:view'],
    sort: 1,
    hidden: false,
    keepAlive: true,
    breadcrumb: true,
    affix: false,
    status: 1,
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 4,
    parentId: 2,
    name: 'Role',
    title: '角色管理',
    path: '/system/role',
    component: 'system/role/index',
    icon: 'UserFilled',
    type: 1,
    permissions: ['role:view'],
    sort: 2,
    hidden: false,
    keepAlive: true,
    breadcrumb: true,
    affix: false,
    status: 1,
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 5,
    parentId: 2,
    name: 'Menu',
    title: '菜单管理',
    path: '/system/menu',
    component: 'system/menu/index',
    icon: 'Menu',
    type: 1,
    permissions: ['menu:view'],
    sort: 3,
    hidden: false,
    keepAlive: true,
    breadcrumb: true,
    affix: false,
    status: 1,
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  }
]
```

### 4. 部门数据 (departments)

```javascript
export const departments = [
  {
    id: 1,
    parentId: 0,
    name: '总公司',
    code: 'ROOT',
    type: 1, // 1-公司 2-部门 3-小组
    leader: '张三',
    leaderPhone: '13800138000',
    email: 'root@company.com',
    sort: 1,
    status: 1,
    description: '公司总部',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 2,
    parentId: 1,
    name: '技术部',
    code: 'TECH',
    type: 2,
    leader: '李四',
    leaderPhone: '13800138001',
    email: 'tech@company.com',
    sort: 1,
    status: 1,
    description: '负责技术开发和维护',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 3,
    parentId: 1,
    name: '市场部',
    code: 'MARKET',
    type: 2,
    leader: '王五',
    leaderPhone: '13800138002',
    email: 'market@company.com',
    sort: 2,
    status: 1,
    description: '负责市场推广和销售',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 4,
    parentId: 2,
    name: '前端组',
    code: 'FRONTEND',
    type: 3,
    leader: '赵六',
    leaderPhone: '13800138003',
    email: 'frontend@company.com',
    sort: 1,
    status: 1,
    description: '前端开发小组',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  },
  {
    id: 5,
    parentId: 2,
    name: '后端组',
    code: 'BACKEND',
    type: 3,
    leader: '孙七',
    leaderPhone: '13800138004',
    email: 'backend@company.com',
    sort: 2,
    status: 1,
    description: '后端开发小组',
    createTime: '2025-01-01T00:00:00Z',
    updateTime: '2025-01-01T00:00:00Z'
  }
]
```

### 5. 权限数据 (permissions)

```javascript
export const permissions = [
  // 仪表盘权限
  {
    id: 1,
    name: 'dashboard:view',
    title: '查看仪表盘',
    category: 'dashboard',
    description: '允许查看系统仪表盘'
  },
  
  // 用户管理权限
  {
    id: 2,
    name: 'user:view',
    title: '查看用户',
    category: 'user',
    description: '允许查看用户列表和详情'
  },
  {
    id: 3,
    name: 'user:create',
    title: '创建用户',
    category: 'user',
    description: '允许创建新用户'
  },
  {
    id: 4,
    name: 'user:edit',
    title: '编辑用户',
    category: 'user',
    description: '允许编辑用户信息'
  },
  {
    id: 5,
    name: 'user:delete',
    title: '删除用户',
    category: 'user',
    description: '允许删除用户'
  },
  
  // 角色管理权限
  {
    id: 6,
    name: 'role:view',
    title: '查看角色',
    category: 'role',
    description: '允许查看角色列表和详情'
  },
  {
    id: 7,
    name: 'role:create',
    title: '创建角色',
    category: 'role',
    description: '允许创建新角色'
  },
  {
    id: 8,
    name: 'role:edit',
    title: '编辑角色',
    category: 'role',
    description: '允许编辑角色信息'
  },
  {
    id: 9,
    name: 'role:delete',
    title: '删除角色',
    category: 'role',
    description: '允许删除角色'
  },
  
  // 菜单管理权限
  {
    id: 10,
    name: 'menu:view',
    title: '查看菜单',
    category: 'menu',
    description: '允许查看菜单列表和详情'
  },
  {
    id: 11,
    name: 'menu:create',
    title: '创建菜单',
    category: 'menu',
    description: '允许创建新菜单'
  },
  {
    id: 12,
    name: 'menu:edit',
    title: '编辑菜单',
    category: 'menu',
    description: '允许编辑菜单信息'
  },
  {
    id: 13,
    name: 'menu:delete',
    title: '删除菜单',
    category: 'menu',
    description: '允许删除菜单'
  }
]
```

### 6. 系统设置数据 (settings)

```javascript
export const settings = {
  // 基础设置
  basic: {
    siteName: 'Candy Sample',
    siteTitle: 'Candy Sample - 管理系统',
    siteDescription: '基于Vue3的现代化管理系统',
    siteKeywords: 'Vue3,Element Plus,管理系统',
    siteLogo: '/logo.png',
    siteFavicon: '/favicon.ico',
    contactPhone: '400-123-4567',
    contactEmail: 'contact@example.com',
    contactAddress: '北京市朝阳区xxx街道xxx号',
    copyright: '© 2025 Candy Sample. All rights reserved.'
  },
  
  // 系统设置
  system: {
    version: '1.0.0',
    timezone: 'Asia/Shanghai',
    defaultLanguage: 'zh-CN',
    pageSize: 20,
    sessionTimeout: 120,
    debugMode: false,
    cacheEnabled: true
  },
  
  // 安全设置
  security: {
    passwordMinLength: 8,
    passwordComplexity: ['lowercase', 'number'],
    passwordExpireDays: 90,
    passwordHistoryCount: 3,
    maxLoginAttempts: 5,
    lockoutDuration: 15,
    captchaEnabled: true,
    twoFactorEnabled: false,
    ipWhitelist: ''
  },
  
  // 邮件设置
  email: {
    smtpHost: 'smtp.example.com',
    smtpPort: 587,
    smtpSecurity: 'tls',
    smtpUsername: 'noreply@example.com',
    smtpPassword: '',
    fromName: 'Candy Sample',
    fromEmail: 'noreply@example.com'
  },
  
  // 文件设置
  file: {
    maxFileSize: 10,
    allowedFileTypes: ['jpg', 'png', 'pdf', 'doc', 'docx'],
    uploadPath: '/uploads',
    urlPrefix: '/files',
    thumbnailEnabled: true,
    thumbnailSize: 200
  }
}
```

### 7. 日志数据 (logs)

```javascript
export const logs = [
  {
    id: 1,
    type: 'login',
    level: 'info',
    title: '用户登录',
    content: '用户admin登录系统',
    userId: 1,
    username: 'admin',
    ip: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    location: '北京市',
    status: 1, // 1-成功 0-失败
    createTime: '2025-01-15T10:30:00Z'
  },
  {
    id: 2,
    type: 'operation',
    level: 'info',
    title: '创建用户',
    content: '管理员创建了新用户: editor',
    userId: 1,
    username: 'admin',
    ip: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    location: '北京市',
    status: 1,
    createTime: '2025-01-15T11:00:00Z'
  },
  {
    id: 3,
    type: 'error',
    level: 'error',
    title: '登录失败',
    content: '用户test登录失败，密码错误',
    userId: null,
    username: 'test',
    ip: '192.168.1.200',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    location: '上海市',
    status: 0,
    createTime: '2025-01-15T12:00:00Z'
  }
]
```

## 数据生成工具

### 1. 批量生成用户数据
```javascript
/**
 * 生成批量用户数据
 * @param {Number} count - 生成数量
 * @returns {Array} 用户数组
 */
export function generateUsers(count = 50) {
  const users = []
  const firstNames = ['张', '李', '王', '刘', '陈', '杨', '赵', '黄', '周', '吴']
  const lastNames = ['伟', '芳', '娜', '秀英', '敏', '静', '丽', '强', '磊', '军']
  
  for (let i = 1; i <= count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)]
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)]
    const realName = firstName + lastName
    
    users.push({
      id: 1000 + i,
      username: `user${i.toString().padStart(3, '0')}`,
      password: hashPassword('123456'),
      realName,
      email: `user${i}@example.com`,
      phone: `138${Math.floor(Math.random() * 100000000).toString().padStart(8, '0')}`,
      avatar: `/avatars/user${(i % 10) + 1}.jpg`,
      gender: Math.floor(Math.random() * 2) + 1,
      departmentId: Math.floor(Math.random() * 5) + 1,
      roles: ['viewer'],
      permissions: ['dashboard:view', 'content:view'],
      status: Math.random() > 0.1 ? 1 : 0,
      isSystem: false,
      createTime: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString(),
      updateTime: new Date().toISOString()
    })
  }
  
  return users
}
```

### 2. 生成统计数据
```javascript
/**
 * 生成仪表盘统计数据
 * @returns {Object} 统计数据
 */
export function generateDashboardStats() {
  return {
    userCount: users.length,
    activeUserCount: users.filter(u => u.status === 1).length,
    roleCount: roles.length,
    menuCount: menus.length,
    todayLoginCount: Math.floor(Math.random() * 100) + 50,
    todayRegisterCount: Math.floor(Math.random() * 20) + 5,
    systemLoad: Math.random() * 100,
    memoryUsage: Math.random() * 100,
    diskUsage: Math.random() * 100
  }
}
```

### 3. 生成图表数据
```javascript
/**
 * 生成用户增长趋势数据
 * @param {Number} days - 天数
 * @returns {Object} 图表数据
 */
export function generateUserGrowthData(days = 30) {
  const data = []
  const labels = []
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    
    labels.push(date.toLocaleDateString())
    data.push(Math.floor(Math.random() * 50) + 10)
  }
  
  return {
    labels,
    datasets: [
      {
        name: '新增用户',
        data
      }
    ]
  }
}
```

## 数据持久化

### 1. 本地存储
```javascript
/**
 * 保存数据到localStorage
 * @param {String} key - 存储键
 * @param {Any} data - 数据
 */
export function saveToStorage(key, data) {
  try {
    localStorage.setItem(`mock_${key}`, JSON.stringify(data))
  } catch (error) {
    console.error('保存数据失败:', error)
  }
}

/**
 * 从localStorage读取数据
 * @param {String} key - 存储键
 * @param {Any} defaultValue - 默认值
 * @returns {Any} 读取的数据
 */
export function loadFromStorage(key, defaultValue = null) {
  try {
    const data = localStorage.getItem(`mock_${key}`)
    return data ? JSON.parse(data) : defaultValue
  } catch (error) {
    console.error('读取数据失败:', error)
    return defaultValue
  }
}
```

### 2. 数据重置
```javascript
/**
 * 重置所有Mock数据
 */
export function resetMockData() {
  const keys = ['users', 'roles', 'menus', 'departments', 'settings', 'logs']
  
  keys.forEach(key => {
    localStorage.removeItem(`mock_${key}`)
  })
  
  console.log('Mock数据已重置')
}
```

## 使用示例

### 1. 导入数据
```javascript
import { users, roles, menus, departments } from '@/mock/data'

// 使用用户数据
console.log('用户总数:', users.length)

// 查找管理员用户
const admin = users.find(u => u.username === 'admin')
```

### 2. 生成测试数据
```javascript
import { generateUsers, generateDashboardStats } from '@/mock/data'

// 生成100个测试用户
const testUsers = generateUsers(100)

// 生成仪表盘统计数据
const stats = generateDashboardStats()
```

### 3. 数据持久化
```javascript
import { saveToStorage, loadFromStorage } from '@/mock/data'

// 保存用户数据
saveToStorage('users', users)

// 读取用户数据
const savedUsers = loadFromStorage('users', [])
```

## 注意事项

1. **数据一致性**: 确保关联数据的ID引用正确
2. **权限设计**: 权限名称应与实际功能模块对应
3. **数据量控制**: 避免生成过多测试数据影响性能
4. **密码安全**: 即使是Mock数据也应对密码进行编码
5. **时间格式**: 统一使用ISO 8601格式的时间字符串

## 相关文档

- [Mock API文档](./api.md)
- [权限验证文档](../common/isAuth.md)
- [用户管理API文档](../api/user.md)

---

*最后更新时间：2025-09-19*
